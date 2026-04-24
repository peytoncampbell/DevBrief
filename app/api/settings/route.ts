import { NextResponse } from "next/server";
import { getSettings, sanitizeSettings, saveSettings } from "@/lib/storage/settings";
import type { SettingsPayload } from "@/types/devbrief";

export const runtime = "nodejs";

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json(sanitizeSettings(settings));
}

export async function POST(request: Request) {
  const payload = (await request.json()) as SettingsPayload;

  if (!payload.organization || !payload.project || !payload.userIdentity || !payload.personalAccessToken) {
    return NextResponse.json({ error: "Organization, project, user identity, and PAT are required." }, { status: 400 });
  }

  await saveSettings({
    organization: payload.organization.trim(),
    project: payload.project.trim(),
    userIdentity: payload.userIdentity.trim(),
    personalAccessToken: payload.personalAccessToken.trim()
  });

  return NextResponse.json({ ok: true });
}
