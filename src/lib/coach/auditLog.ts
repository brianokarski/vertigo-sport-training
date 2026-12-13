import type { CoachDropbox } from "./dropbox";

export type AuditEntry = {
  ts: string;
  tool: string;
  args: Record<string, unknown>;
  result: "ok" | "error";
  error?: string;
  conversation_excerpt?: string;
};

export function auditLogPath(coachRoot: string, when: Date): string {
  const yyyy = when.getUTCFullYear();
  const mm = String(when.getUTCMonth() + 1).padStart(2, "0");
  return `${coachRoot}/data/coach-changes-${yyyy}-${mm}.jsonl`;
}

export async function writeAuditEntry(
  dbx: CoachDropbox | null,
  entry: AuditEntry,
  when: Date = new Date()
): Promise<void> {
  if (!dbx) return; // guest connections have no Dropbox audit log
  const path = auditLogPath(dbx.coachRoot, when);
  const line = JSON.stringify(entry) + "\n";
  await dbx.append(path, line);
}
