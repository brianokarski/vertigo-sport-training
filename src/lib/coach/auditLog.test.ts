import { describe, it, expect, vi } from "vitest";
import { writeAuditEntry, auditLogPath, type AuditEntry } from "./auditLog";

describe("auditLog", () => {
  it("auditLogPath returns monthly-rotated filename", () => {
    const date = new Date("2026-05-09T18:23:11Z");
    expect(auditLogPath("/Coach", date)).toBe("/Coach/data/coach-changes-2026-05.jsonl");
  });

  it("writeAuditEntry appends one JSON line via Dropbox", async () => {
    const append = vi.fn().mockResolvedValue(undefined);
    const dbx = { append, coachRoot: "/Coach" } as never;
    const entry: AuditEntry = {
      ts: "2026-05-09T18:23:11Z",
      tool: "propose_update_workout",
      args: { event_id: 12345 },
      result: "ok",
      conversation_excerpt: "swap LT for GA",
    };

    await writeAuditEntry(dbx, entry, new Date("2026-05-09T18:23:11Z"));
    expect(append).toHaveBeenCalledTimes(1);
    const [path, line] = append.mock.calls[0];
    expect(path).toBe("/Coach/data/coach-changes-2026-05.jsonl");
    expect(line.endsWith("\n")).toBe(true);
    const parsed = JSON.parse(line.trim());
    expect(parsed).toEqual(entry);
  });
});
