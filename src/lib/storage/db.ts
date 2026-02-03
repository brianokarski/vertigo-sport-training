import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { decryptString, encryptString } from "./crypto";

export interface OAuthToken {
  access_token: string;
  token_type?: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  obtained_at: number; // epoch ms
}

let _db: Database.Database | null = null;

function dbPath(): string {
  const root = process.cwd();
  const dataDir = path.join(root, "data");
  fs.mkdirSync(dataDir, { recursive: true });
  return path.join(dataDir, "app.db");
}

export function db(): Database.Database {
  if (_db) return _db;
  _db = new Database(dbPath());
  _db.pragma("journal_mode = WAL");
  _db.exec(`
    CREATE TABLE IF NOT EXISTS oauth_tokens (
      session_id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      encrypted_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
  return _db;
}

export function saveIntervalsToken(sessionId: string, token: OAuthToken): void {
  const payload = encryptString(JSON.stringify(token));
  db().prepare(
    `INSERT INTO oauth_tokens(session_id, provider, encrypted_json, updated_at)
     VALUES(?, 'intervals', ?, ?)
     ON CONFLICT(session_id) DO UPDATE SET encrypted_json=excluded.encrypted_json, updated_at=excluded.updated_at`
  ).run(sessionId, payload, Date.now());
}

export function getIntervalsToken(sessionId: string): OAuthToken | null {
  const row = db()
    .prepare("SELECT encrypted_json FROM oauth_tokens WHERE session_id=? AND provider='intervals'")
    .get(sessionId) as { encrypted_json: string } | undefined;
  if (!row) return null;
  try {
    const json = decryptString(row.encrypted_json);
    return JSON.parse(json) as OAuthToken;
  } catch {
    return null;
  }
}

