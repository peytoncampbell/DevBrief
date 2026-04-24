import { NextResponse } from "next/server";
import { listProjects, sanitizeProject, upsertProject } from "@/lib/storage/projects";
import type { ProjectPayload } from "@/types/devbrief";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    projects: listProjects().map(sanitizeProject)
  });
}

export async function POST(request: Request) {
  const payload = (await request.json()) as ProjectPayload;

  if (!payload.name || !payload.organization || !payload.project || !payload.userIdentity) {
    return NextResponse.json({ error: "Name, organization, project, and user identity are required." }, { status: 400 });
  }

  if (!payload.id && !payload.personalAccessToken) {
    return NextResponse.json({ error: "Personal Access Token is required for a new project." }, { status: 400 });
  }

  const project = upsertProject(payload);
  return NextResponse.json({ project: sanitizeProject(project) });
}
