import { NextResponse } from "next/server";
import { mockItems } from "@/lib/mockData";
import { buildDailySummary, prioritizeItems } from "@/lib/prioritization/scoring";
import { getItemsForProject, getLastSyncRun } from "@/lib/storage/items";
import { getActiveProject, hasCompleteProject, sanitizeProject } from "@/lib/storage/projects";
import type { DashboardData, ScoredAttentionItem } from "@/types/devbrief";

export const runtime = "nodejs";

function bySection(items: ScoredAttentionItem[], section: ScoredAttentionItem["section"]) {
  return items.filter((item) => item.section === section);
}

export async function GET() {
  const project = getActiveProject();
  const settingsConfigured = hasCompleteProject(project);
  let items = mockItems;
  let isMock = true;
  let error: string | undefined;
  const lastSync = project?.id ? getLastSyncRun(project.id) : null;

  if (project?.id) {
    const storedItems = getItemsForProject(project.id);
    if (storedItems.length > 0) {
      items = storedItems;
      isMock = false;
    } else if (settingsConfigured) {
      error = "No synced data found yet. Run Sync to fetch Azure DevOps data; mock data is shown for now.";
    }
  }

  const prioritized = prioritizeItems(items);
  const recentlyUpdated = prioritizeItems(items.filter((item) => {
    const ageMs = Date.now() - new Date(item.lastUpdatedAt).getTime();
    return Number.isFinite(ageMs) && ageMs <= 2 * 24 * 60 * 60 * 1000;
  })).slice(0, 6);

  const data: DashboardData = {
    summary: buildDailySummary(prioritized),
    todayFocus: prioritized.slice(0, 4),
    assignedWorkItems: bySection(prioritized, "assignedWorkItems"),
    prsCreatedByMe: bySection(prioritized, "prsCreatedByMe"),
    prsWaitingForReview: bySection(prioritized, "prsWaitingForReview"),
    recentlyUpdated,
    isMock,
    error,
    settingsConfigured,
    activeProject: project ? sanitizeProject(project) : undefined,
    lastSync: lastSync ?? undefined,
    generatedAt: new Date().toISOString()
  };

  return NextResponse.json(data);
}
