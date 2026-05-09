import { describe, it, expect, vi } from "vitest";
import { makeNotesWriteTools } from "./notes";
import type { CoachDropbox } from "../dropbox";

const fakeDbx = () =>
  ({
    coachRoot: "/Coach",
    append: vi.fn().mockResolvedValue(undefined),
  }) as unknown as CoachDropbox;

describe("notes write tools", () => {
  it("append_session_note writes timestamped entry to per-day file", async () => {
    const dbx = fakeDbx();
    const tools = makeNotesWriteTools({ dbx, now: () => new Date("2026-05-09T18:23:11Z") });
    await tools.append_session_note({ date: "2026-05-09", text: "Felt strong on tempo." });
    expect(dbx.append).toHaveBeenCalledWith(
      "/Coach/data/session-notes/2026-05-09.md",
      expect.stringContaining("Felt strong on tempo.")
    );
    const written = (dbx.append as unknown as { mock: { calls: [string, string][] } }).mock.calls[0][1];
    expect(written).toContain("18:23");
  });

  it("includes tags when provided", async () => {
    const dbx = fakeDbx();
    const tools = makeNotesWriteTools({ dbx, now: () => new Date("2026-05-09T18:23:11Z") });
    await tools.append_session_note({ date: "2026-05-09", text: "Note", tags: ["tempo", "milestone"] });
    const written = (dbx.append as unknown as { mock: { calls: [string, string][] } }).mock.calls[0][1];
    expect(written).toContain("#tempo #milestone");
  });
});
