import { randomUUID } from "crypto";
import { getDb } from "./database";
import type { DevBriefSettings, Project, ProjectPayload, ProjectResponse } from "@/types/devbrief";

type ProjectRow = {
  id: string;
  name: string;
  organization: string;
  project: string;
  user_identity: string;
  personal_access_token: string | null;
  is_active: 0 | 1;
  created_at: string;
  updated_at: string;
};

function mapProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    organization: row.organization,
    project: row.project,
    userIdentity: row.user_identity,
    personalAccessToken: row.personal_access_token ?? undefined,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function sanitizeProject(project: Project): ProjectResponse {
  const { personalAccessToken, ...safeProject } = project;
  return {
    ...safeProject,
    hasPersonalAccessToken: Boolean(personalAccessToken)
  };
}

export function listProjects(): Project[] {
  return getDb()
    .prepare("SELECT * FROM projects ORDER BY is_active DESC, updated_at DESC")
    .all()
    .map((row) => mapProject(row as ProjectRow));
}

export function getActiveProject(): Project | null {
  const row = getDb().prepare("SELECT * FROM projects WHERE is_active = 1 ORDER BY updated_at DESC LIMIT 1").get();
  return row ? mapProject(row as ProjectRow) : null;
}

export function getProjectById(id: string): Project | null {
  const row = getDb().prepare("SELECT * FROM projects WHERE id = ?").get(id);
  return row ? mapProject(row as ProjectRow) : null;
}

export function hasCompleteProject(project: DevBriefSettings | null) {
  return Boolean(
    project?.organization?.trim() &&
      project.project?.trim() &&
      project.personalAccessToken?.trim() &&
      project.userIdentity?.trim()
  );
}

export function upsertProject(payload: ProjectPayload): Project {
  const now = new Date().toISOString();
  const existing = payload.id ? getProjectById(payload.id) : null;
  const id = existing?.id ?? randomUUID();
  const token = payload.personalAccessToken?.trim() || existing?.personalAccessToken || "";

  if (payload.setActive ?? true) {
    getDb().prepare("UPDATE projects SET is_active = 0").run();
  }

  getDb()
    .prepare(
      `
      INSERT INTO projects (
        id, name, organization, project, user_identity, personal_access_token, is_active, created_at, updated_at
      ) VALUES (
        @id, @name, @organization, @project, @userIdentity, @personalAccessToken, @isActive, @createdAt, @updatedAt
      )
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        organization = excluded.organization,
        project = excluded.project,
        user_identity = excluded.user_identity,
        personal_access_token = excluded.personal_access_token,
        is_active = excluded.is_active,
        updated_at = excluded.updated_at
    `
    )
    .run({
      id,
      name: payload.name.trim(),
      organization: payload.organization.trim(),
      project: payload.project.trim(),
      userIdentity: payload.userIdentity.trim(),
      personalAccessToken: token,
      isActive: payload.setActive ?? true ? 1 : existing?.isActive ? 1 : 0,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now
    });

  const saved = getProjectById(id);
  if (!saved) throw new Error("Project was not saved.");
  return saved;
}

export function setActiveProject(id: string) {
  const project = getProjectById(id);
  if (!project) throw new Error("Project not found.");
  const database = getDb();
  const activate = database.transaction(() => {
    database.prepare("UPDATE projects SET is_active = 0").run();
    database.prepare("UPDATE projects SET is_active = 1, updated_at = ? WHERE id = ?").run(new Date().toISOString(), id);
  });
  activate();
  return getProjectById(id);
}
