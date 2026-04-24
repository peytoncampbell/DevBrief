import { NextResponse } from "next/server";
import { sanitizeProject, setActiveProject } from "@/lib/storage/projects";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { id } = (await request.json()) as { id?: string };
  if (!id) return NextResponse.json({ error: "Project id is required." }, { status: 400 });

  const project = setActiveProject(id);
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });
  return NextResponse.json({ project: sanitizeProject(project) });
}
