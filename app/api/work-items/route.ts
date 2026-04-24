import { NextResponse } from "next/server";
import { createAzureWorkItem } from "@/lib/azureDevOps/client";
import { getActiveProject, hasCompleteProject } from "@/lib/storage/projects";
import type { CreateWorkItemPayload } from "@/types/devbrief";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const project = getActiveProject();
  const payload = (await request.json()) as CreateWorkItemPayload;

  if (!project || !hasCompleteProject(project)) {
    return NextResponse.json({ error: "Create an active project with Azure DevOps credentials first." }, { status: 400 });
  }

  if (!payload.title?.trim() || !payload.type) {
    return NextResponse.json({ error: "Title and work item type are required." }, { status: 400 });
  }

  try {
    const item = await createAzureWorkItem(project, {
      title: payload.title.trim(),
      type: payload.type,
      description: payload.description?.trim(),
      priority: payload.priority,
      assignedTo: payload.assignedTo?.trim()
    });
    return NextResponse.json({ item });
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "Unable to create work item.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
