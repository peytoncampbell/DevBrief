import type { DevBriefSettings, SettingsPayload, SettingsResponse } from "@/types/devbrief";
import { getActiveProject, hasCompleteProject, sanitizeProject, upsertProject } from "./projects";

export async function getSettings(): Promise<DevBriefSettings | null> {
  return getActiveProject();
}

export async function saveSettings(settings: SettingsPayload) {
  upsertProject({
    name: `${settings.organization}/${settings.project}`,
    organization: settings.organization,
    project: settings.project,
    userIdentity: settings.userIdentity,
    personalAccessToken: settings.personalAccessToken,
    setActive: true
  });
}

export function sanitizeSettings(settings: DevBriefSettings | null): SettingsResponse {
  if (settings?.id && settings.name && "isActive" in settings) {
    return sanitizeProject(settings as Parameters<typeof sanitizeProject>[0]);
  }

  return {
    id: settings?.id,
    name: settings?.name,
    organization: settings?.organization ?? "",
    project: settings?.project ?? "",
    userIdentity: settings?.userIdentity ?? "",
    hasPersonalAccessToken: Boolean(settings?.personalAccessToken)
  };
}

export function hasCompleteAzureSettings(settings: DevBriefSettings | null) {
  return hasCompleteProject(settings);
}
