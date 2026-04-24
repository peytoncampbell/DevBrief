export type DevBriefSettings = {
  id?: string;
  name?: string;
  organization: string;
  project: string;
  personalAccessToken?: string;
  userIdentity: string;
};

export type AttentionSource = "Azure DevOps" | "Mock";

export type AttentionItemType = "Bug" | "Task" | "User Story" | "Feature" | "Pull Request" | "Work Item";

export type AttentionSection =
  | "assignedWorkItems"
  | "prsCreatedByMe"
  | "prsWaitingForReview"
  | "recentlyUpdated";

export type AttentionItem = {
  id: string;
  numericId?: number;
  title: string;
  type: AttentionItemType;
  status: string;
  source: AttentionSource;
  lastUpdatedAt: string;
  url: string;
  section: AttentionSection;
  assignedToUser?: boolean;
  waitingForUserReview?: boolean;
  priority?: number;
  createdByUser?: boolean;
  repositoryName?: string;
};

export type ScoredAttentionItem = AttentionItem & {
  score: number;
  reason: string;
};

export type DashboardData = {
  summary: string;
  todayFocus: ScoredAttentionItem[];
  assignedWorkItems: ScoredAttentionItem[];
  prsCreatedByMe: ScoredAttentionItem[];
  prsWaitingForReview: ScoredAttentionItem[];
  recentlyUpdated: ScoredAttentionItem[];
  isMock: boolean;
  error?: string;
  settingsConfigured: boolean;
  activeProject?: ProjectResponse;
  lastSync?: SyncRun;
  generatedAt: string;
};

export type SettingsPayload = DevBriefSettings & {
  personalAccessToken: string;
};

export type SettingsResponse = Omit<DevBriefSettings, "personalAccessToken"> & {
  hasPersonalAccessToken: boolean;
};

export type Project = Required<Pick<DevBriefSettings, "id" | "name">> &
  DevBriefSettings & {
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };

export type ProjectResponse = Omit<Project, "personalAccessToken"> & {
  hasPersonalAccessToken: boolean;
};

export type ProjectPayload = {
  id?: string;
  name: string;
  organization: string;
  project: string;
  userIdentity: string;
  personalAccessToken?: string;
  setActive?: boolean;
};

export type SyncRun = {
  id: string;
  projectId: string;
  status: "success" | "error";
  startedAt: string;
  completedAt: string;
  itemCount: number;
  message?: string;
};

export type CreateWorkItemPayload = {
  title: string;
  type: "Bug" | "Task" | "User Story" | "Feature";
  description?: string;
  priority?: number;
  assignedTo?: string;
};

export type CreateWorkItemResponse = {
  id: number;
  url: string;
  title: string;
};
