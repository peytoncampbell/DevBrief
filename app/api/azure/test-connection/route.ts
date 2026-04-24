import { NextResponse } from "next/server";
import { AzureDevOpsError, testAzureDevOpsConnection } from "@/lib/azureDevOps/client";
import { getActiveProject, hasCompleteProject } from "@/lib/storage/projects";

export const runtime = "nodejs";

export async function POST() {
  const project = getActiveProject();

  if (!project || !hasCompleteProject(project)) {
    return NextResponse.json({ error: "Create an active project with a PAT before testing the connection." }, { status: 400 });
  }

  try {
    const result = await testAzureDevOpsConnection(project);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof AzureDevOpsError) {
      const message =
        error.status === 401 || error.status === 403
          ? "Azure DevOps rejected the credentials or the PAT is missing required scopes."
          : error.message;
      return NextResponse.json({ error: message }, { status: error.status ?? 502 });
    }

    return NextResponse.json({ error: "Unable to test Azure DevOps connection." }, { status: 502 });
  }
}
