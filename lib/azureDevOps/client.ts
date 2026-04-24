import type { AttentionItem, AttentionSection, DevBriefSettings } from "@/types/devbrief";

type AzureIdentity = {
  displayName?: string;
  uniqueName?: string;
  id?: string;
};

type AzureWorkItem = {
  id: number;
  fields: Record<string, unknown>;
  url?: string;
};

type AzurePullRequest = {
  pullRequestId: number;
  title: string;
  status: string;
  creationDate?: string;
  closedDate?: string;
  repository?: {
    name?: string;
    webUrl?: string;
    project?: {
      name?: string;
    };
  };
  createdBy?: AzureIdentity;
  reviewers?: Array<AzureIdentity & { vote?: number; isRequired?: boolean }>;
  url?: string;
};

const API_VERSION = "7.1";

class AzureDevOpsError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "AzureDevOpsError";
    this.status = status;
  }
}

function authHeader(token: string) {
  return `Basic ${Buffer.from(`:${token}`).toString("base64")}`;
}

function baseUrl(settings: DevBriefSettings) {
  return `https://dev.azure.com/${encodeURIComponent(settings.organization)}/${encodeURIComponent(settings.project)}`;
}

async function azureFetch<T>(settings: DevBriefSettings, url: string, init: RequestInit = {}): Promise<T> {
  if (!settings.personalAccessToken) {
    throw new AzureDevOpsError("Azure DevOps Personal Access Token is missing.");
  }

  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: authHeader(settings.personalAccessToken),
      Accept: "application/json",
      "Content-Type": "application/json",
      ...init.headers
    },
    cache: "no-store"
  });

  if (!response.ok) {
    const body = await response.text();
    throw new AzureDevOpsError(`Azure DevOps returned ${response.status}: ${body || response.statusText}`, response.status);
  }

  return response.json() as Promise<T>;
}

function identityMatches(identity: AzureIdentity | undefined, configuredUser: string) {
  const normalized = configuredUser.trim().toLowerCase();
  return [identity?.uniqueName, identity?.displayName, identity?.id]
    .filter(Boolean)
    .some((value) => value?.trim().toLowerCase() === normalized);
}

function stringField(fields: Record<string, unknown>, key: string, fallback = "") {
  const value = fields[key];
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "displayName" in value) {
    return String((value as { displayName?: string }).displayName ?? fallback);
  }
  return fallback;
}

function numberField(fields: Record<string, unknown>, key: string) {
  const value = fields[key];
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function workItemUrl(settings: DevBriefSettings, id: number) {
  return `${baseUrl(settings)}/_workitems/edit/${id}`;
}

function pullRequestUrl(settings: DevBriefSettings, pr: AzurePullRequest) {
  const repoName = pr.repository?.name ?? "repository";
  return `${baseUrl(settings)}/_git/${encodeURIComponent(repoName)}/pullrequest/${pr.pullRequestId}`;
}

async function fetchAssignedWorkItems(settings: DevBriefSettings): Promise<AttentionItem[]> {
  const wiqlUrl = `${baseUrl(settings)}/_apis/wit/wiql?api-version=${API_VERSION}`;
  const query = {
    query: `
      SELECT [System.Id]
      FROM WorkItems
      WHERE [System.TeamProject] = @project
        AND [System.AssignedTo] = '${settings.userIdentity.replace(/'/g, "''")}'
        AND [System.State] NOT IN ('Closed', 'Done', 'Removed')
      ORDER BY [System.ChangedDate] DESC
    `
  };

  const wiql = await azureFetch<{ workItems: Array<{ id: number }> }>(settings, wiqlUrl, {
    method: "POST",
    body: JSON.stringify(query)
  });

  const ids = wiql.workItems.slice(0, 50).map((item) => item.id);
  if (ids.length === 0) return [];

  const fields = [
    "System.Id",
    "System.Title",
    "System.WorkItemType",
    "System.State",
    "System.ChangedDate",
    "System.AssignedTo",
    "Microsoft.VSTS.Common.Priority"
  ];
  const batchUrl = `${baseUrl(settings)}/_apis/wit/workitemsbatch?api-version=${API_VERSION}`;
  const batch = await azureFetch<{ value: AzureWorkItem[] }>(settings, batchUrl, {
    method: "POST",
    body: JSON.stringify({ ids, fields })
  });

  return batch.value.map((item) => {
    const fields = item.fields;
    return {
      id: `work-item-${item.id}`,
      numericId: item.id,
      title: stringField(fields, "System.Title", `Work item ${item.id}`),
      type: stringField(fields, "System.WorkItemType", "Work Item") as AttentionItem["type"],
      status: stringField(fields, "System.State", "Unknown"),
      source: "Azure DevOps",
      lastUpdatedAt: stringField(fields, "System.ChangedDate", new Date().toISOString()),
      url: workItemUrl(settings, item.id),
      section: "assignedWorkItems",
      assignedToUser: true,
      priority: numberField(fields, "Microsoft.VSTS.Common.Priority")
    };
  });
}

async function fetchPullRequests(settings: DevBriefSettings) {
  const url = `${baseUrl(settings)}/_apis/git/pullrequests?searchCriteria.status=active&api-version=${API_VERSION}`;
  const data = await azureFetch<{ value: AzurePullRequest[] }>(settings, url);
  return data.value;
}

function mapPullRequest(settings: DevBriefSettings, pr: AzurePullRequest, section: AttentionSection): AttentionItem {
  return {
    id: `pr-${pr.pullRequestId}-${section}`,
    numericId: pr.pullRequestId,
    title: `PR #${pr.pullRequestId}: ${pr.title}`,
    type: "Pull Request",
    status: pr.status,
    source: "Azure DevOps",
    // Azure PR list does not always include the last update timestamp. Creation date is the safest baseline.
    lastUpdatedAt: pr.creationDate ?? new Date().toISOString(),
    url: pullRequestUrl(settings, pr),
    section,
    waitingForUserReview: section === "prsWaitingForReview",
    createdByUser: section === "prsCreatedByMe",
    repositoryName: pr.repository?.name
  };
}

export async function fetchAzureDevOpsItems(settings: DevBriefSettings): Promise<AttentionItem[]> {
  const [workItems, pullRequests] = await Promise.all([fetchAssignedWorkItems(settings), fetchPullRequests(settings)]);

  const prsCreatedByMe = pullRequests
    .filter((pr) => identityMatches(pr.createdBy, settings.userIdentity))
    .map((pr) => mapPullRequest(settings, pr, "prsCreatedByMe"));

  const prsWaitingForReview = pullRequests
    .filter((pr) => pr.reviewers?.some((reviewer) => identityMatches(reviewer, settings.userIdentity) && reviewer.vote === 0))
    .map((pr) => mapPullRequest(settings, pr, "prsWaitingForReview"));

  return [...workItems, ...prsCreatedByMe, ...prsWaitingForReview];
}

export async function testAzureDevOpsConnection(settings: DevBriefSettings) {
  const url = `${baseUrl(settings)}/_apis/projects/${encodeURIComponent(settings.project)}?api-version=${API_VERSION}`;
  await azureFetch(settings, url);
  return {
    ok: true,
    organization: settings.organization,
    project: settings.project,
    userIdentity: settings.userIdentity
  };
}

export async function createAzureWorkItem(
  settings: DevBriefSettings,
  input: {
    title: string;
    type: "Bug" | "Task" | "User Story" | "Feature";
    description?: string;
    priority?: number;
    assignedTo?: string;
  }
) {
  const url = `${baseUrl(settings)}/_apis/wit/workitems/$${encodeURIComponent(input.type)}?api-version=${API_VERSION}`;
  const operations: Array<{ op: "add"; path: string; value: string | number }> = [
    { op: "add", path: "/fields/System.Title", value: input.title }
  ];

  if (input.description) {
    operations.push({ op: "add", path: "/fields/System.Description", value: input.description });
  }

  if (input.priority) {
    operations.push({ op: "add", path: "/fields/Microsoft.VSTS.Common.Priority", value: input.priority });
  }

  if (input.assignedTo) {
    operations.push({ op: "add", path: "/fields/System.AssignedTo", value: input.assignedTo });
  }

  const item = await azureFetch<AzureWorkItem>(settings, url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json-patch+json"
    },
    body: JSON.stringify(operations)
  });

  return {
    id: item.id,
    title: stringField(item.fields, "System.Title", input.title),
    url: workItemUrl(settings, item.id)
  };
}

export { AzureDevOpsError };
