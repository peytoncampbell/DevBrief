import { NextResponse } from "next/server";
import { fetchAzureDevOpsItems } from "@/lib/azureDevOps/client";
import { recordSyncRun, replaceItemsForProject } from "@/lib/storage/items";
import { getActiveProject, hasCompleteProject } from "@/lib/storage/projects";

export const runtime = "nodejs";

export async function POST() {
  const project = getActiveProject();
  const startedAt = new Date().toISOString();

  if (!project?.id || !hasCompleteProject(project)) {
    return NextResponse.json({ error: "Create an active project with Azure DevOps credentials before syncing." }, { status: 400 });
  }

  try {
    const items = await fetchAzureDevOpsItems(project);
    replaceItemsForProject(project.id, items);
    const syncRun = recordSyncRun({
      projectId: project.id,
      status: "success",
      startedAt,
      completedAt: new Date().toISOString(),
      itemCount: items.length,
      message: `Synced ${items.length} item${items.length === 1 ? "" : "s"}.`
    });
    return NextResponse.json({ ok: true, syncRun, itemCount: items.length });
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "Sync failed.";
    const syncRun = recordSyncRun({
      projectId: project.id,
      status: "error",
      startedAt,
      completedAt: new Date().toISOString(),
      itemCount: 0,
      message
    });
    return NextResponse.json({ error: message, syncRun }, { status: 502 });
  }
}
