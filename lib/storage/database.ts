import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), ".devbrief");
const DB_PATH = path.join(DATA_DIR, "devbrief.sqlite");

let db: Database.Database | null = null;

export function getDb() {
  if (db) return db;

  mkdirSync(DATA_DIR, { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  return db;
}

function migrate(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      organization TEXT NOT NULL,
      project TEXT NOT NULL,
      user_identity TEXT NOT NULL,
      personal_access_token TEXT,
      is_active INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS attention_items (
      id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      numeric_id INTEGER,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT NOT NULL,
      source TEXT NOT NULL,
      last_updated_at TEXT NOT NULL,
      url TEXT NOT NULL,
      section TEXT NOT NULL,
      assigned_to_user INTEGER NOT NULL DEFAULT 0,
      waiting_for_user_review INTEGER NOT NULL DEFAULT 0,
      priority INTEGER,
      created_by_user INTEGER NOT NULL DEFAULT 0,
      repository_name TEXT,
      raw_json TEXT,
      synced_at TEXT NOT NULL,
      PRIMARY KEY (id, project_id),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS sync_runs (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      status TEXT NOT NULL,
      started_at TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      item_count INTEGER NOT NULL,
      message TEXT,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
  `);
}
