import { randomUUID } from "crypto";
import { getDb } from "./database";
import type { AttentionItem, SyncRun } from "@/types/devbrief";

type ItemRow = {
  id: string;
  numeric_id: number | null;
  title: string;
  type: AttentionItem["type"];
  status: string;
  source: AttentionItem["source"];
  last_updated_at: string;
  url: string;
  section: AttentionItem["section"];
  assigned_to_user: 0 | 1;
  waiting_for_user_review: 0 | 1;
  priority: number | null;
  created_by_user: 0 | 1;
  repository_name: string | null;
};

type SyncRunRow = {
  id: string;
  project_id: string;
  status: SyncRun["status"];
  started_at: string;
  completed_at: string;
  item_count: number;
  message: string | null;
};

function mapItem(row: ItemRow): AttentionItem {
  return {
    id: row.id,
    numericId: row.numeric_id ?? undefined,
    title: row.title,
    type: row.type,
    status: row.status,
    source: row.source,
    lastUpdatedAt: row.last_updated_at,
    url: row.url,
    section: row.section,
    assignedToUser: row.assigned_to_user === 1,
    waitingForUserReview: row.waiting_for_user_review === 1,
    priority: row.priority ?? undefined,
    createdByUser: row.created_by_user === 1,
    repositoryName: row.repository_name ?? undefined
  };
}

function mapSyncRun(row: SyncRunRow): SyncRun {
  return {
    id: row.id,
    projectId: row.project_id,
    status: row.status,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    itemCount: row.item_count,
    message: row.message ?? undefined
  };
}

export function getItemsForProject(projectId: string): AttentionItem[] {
  return getDb()
    .prepare("SELECT * FROM attention_items WHERE project_id = ? ORDER BY last_updated_at DESC")
    .all(projectId)
    .map((row) => mapItem(row as ItemRow));
}

export function replaceItemsForProject(projectId: string, items: AttentionItem[]) {
  const database = getDb();
  const syncedAt = new Date().toISOString();
  const replace = database.transaction(() => {
    database.prepare("DELETE FROM attention_items WHERE project_id = ?").run(projectId);
    const insert = database.prepare(`
      INSERT INTO attention_items (
        id, project_id, numeric_id, title, type, status, source, last_updated_at, url, section,
        assigned_to_user, waiting_for_user_review, priority, created_by_user, repository_name, raw_json, synced_at
      ) VALUES (
        @id, @projectId, @numericId, @title, @type, @status, @source, @lastUpdatedAt, @url, @section,
        @assignedToUser, @waitingForUserReview, @priority, @createdByUser, @repositoryName, @rawJson, @syncedAt
      )
    `);

    for (const item of items) {
      insert.run({
        id: item.id,
        projectId,
        numericId: item.numericId ?? null,
        title: item.title,
        type: item.type,
        status: item.status,
        source: item.source,
        lastUpdatedAt: item.lastUpdatedAt,
        url: item.url,
        section: item.section,
        assignedToUser: item.assignedToUser ? 1 : 0,
        waitingForUserReview: item.waitingForUserReview ? 1 : 0,
        priority: item.priority ?? null,
        createdByUser: item.createdByUser ? 1 : 0,
        repositoryName: item.repositoryName ?? null,
        rawJson: JSON.stringify(item),
        syncedAt
      });
    }
  });

  replace();
}

export function recordSyncRun(input: Omit<SyncRun, "id">) {
  const id = randomUUID();
  getDb()
    .prepare(
      "INSERT INTO sync_runs (id, project_id, status, started_at, completed_at, item_count, message) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(id, input.projectId, input.status, input.startedAt, input.completedAt, input.itemCount, input.message ?? null);
  return { id, ...input };
}

export function getLastSyncRun(projectId: string): SyncRun | null {
  const row = getDb()
    .prepare("SELECT * FROM sync_runs WHERE project_id = ? ORDER BY completed_at DESC LIMIT 1")
    .get(projectId);
  return row ? mapSyncRun(row as SyncRunRow) : null;
}
