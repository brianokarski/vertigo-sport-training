import { describe, it, expect, vi } from "vitest";
import { makeNotesWriteTools } from "./notes";
import type { CoachDropbox } from "../dropbox";
import type { IntervalsClient } from "../../intervals/client";

const fakeDbx = () =>
  ({
    coachRoot: "/Coach",
    append: vi.fn().mockResolvedValue(undefined),
  }) as unknown as CoachDropbox;

const fakeClient = () =>
  ({
    createEvent: vi.fn().mockResolvedValue({ id: 42, start_date_local: "2026-05-09T00:00:00", name: "Test Note" }),
    deleteEvent: vi.fn().mockResolvedValue(undefined),
  }) as unknown as IntervalsClient;

describe("notes write tools", () => {
  it("append_session_note writes timestamped entry to per-day file", async () => {
    const dbx = fakeDbx();
    const tools = makeNotesWriteTools({ dbx, client: fakeClient(), athleteId: "i1234", now: () => new Date("2026-05-09T18:23:11Z") });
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
    const tools = makeNotesWriteTools({ dbx, client: fakeClient(), athleteId: "i1234", now: () => new Date("2026-05-09T18:23:11Z") });
    await tools.append_session_note({ date: "2026-05-09", text: "Note", tags: ["tempo", "milestone"] });
    const written = (dbx.append as unknown as { mock: { calls: [string, string][] } }).mock.calls[0][1];
    expect(written).toContain("#tempo #milestone");
  });

  it("create_note posts a NOTE-category event to intervals.icu", async () => {
    const dbx = fakeDbx();
    const client = fakeClient();
    const tools = makeNotesWriteTools({ dbx, client, athleteId: "i1234" });
    const result = await tools.create_note({ date: "2026-05-18", name: "LT1 Test", description: "Passed at 152bpm" });
    expect(client.createEvent).toHaveBeenCalledWith(expect.objectContaining({
      category: "NOTE",
      startDateLocal: "2026-05-18T00:00:00",
      name: "LT1 Test",
      description: "Passed at 152bpm",
      showOnCtlLine: false,
    }));
    expect(result).toEqual({ id: 42, date: "2026-05-18", name: "LT1 Test" });
  });

  it("delete_note calls deleteEvent on the intervals client", async () => {
    const dbx = fakeDbx();
    const client = fakeClient();
    const tools = makeNotesWriteTools({ dbx, client, athleteId: "i1234" });
    const result = await tools.delete_note({ event_id: 42 });
    expect(client.deleteEvent).toHaveBeenCalledWith({ athleteId: "i1234", eventId: 42 });
    expect(result).toEqual({ event_id: 42, deleted: true });
  });
});
