import { describe, it, expect, vi } from "vitest";
import { makeCalendarWriteTools } from "./calendar";
import type { IntervalsClient } from "../../intervals/client";
import type { CoachDropbox } from "../dropbox";

function fakeClient(overrides: Partial<IntervalsClient> = {}): IntervalsClient {
  return overrides as unknown as IntervalsClient;
}
function fakeDbx() {
  return { append: vi.fn().mockResolvedValue(undefined), coachRoot: "/Coach" } as unknown as CoachDropbox;
}

describe("calendar write tools", () => {
  it("propose_create_workout creates event and writes audit entry", async () => {
    const createEvent = vi.fn().mockResolvedValue({ id: 9001, start_date_local: "2026-05-10T08:00:00", name: "GA 8mi" });
    const client = fakeClient({ createEvent });
    const dbx = fakeDbx();
    const tools = makeCalendarWriteTools({
      client,
      dbx,
      athleteId: "i1",
      now: () => new Date("2026-05-09T12:00:00Z"),
    });
    const result = await tools.propose_create_workout({
      date: "2026-05-10",
      name: "GA 8mi",
      type: "Run",
      description: "Run\n- 8mi 70-81% HR",
    });
    expect(result.created.id).toBe(9001);
    expect(createEvent).toHaveBeenCalledWith({
      athleteId: "i1",
      startDateLocal: "2026-05-10T08:00:00",
      name: "GA 8mi",
      description: "Run\n- 8mi 70-81% HR",
      type: "Run",
    });
    expect(dbx.append).toHaveBeenCalledTimes(1);
  });

  it("propose_update_workout updates event and writes audit entry", async () => {
    const updateEvent = vi.fn().mockResolvedValue({ id: 9001, name: "Easy 5mi" });
    const client = fakeClient({ updateEvent });
    const dbx = fakeDbx();
    const tools = makeCalendarWriteTools({ client, dbx, athleteId: "i1" });
    await tools.propose_update_workout({
      event_id: 9001,
      fields_to_change: { name: "Easy 5mi", description: "Run\n- 5mi 70-81% HR" },
    });
    expect(updateEvent).toHaveBeenCalledWith({
      athleteId: "i1",
      eventId: 9001,
      name: "Easy 5mi",
      description: "Run\n- 5mi 70-81% HR",
    });
    expect(dbx.append).toHaveBeenCalledTimes(1);
  });

  it("propose_update_activity updates activity and writes audit entry", async () => {
    const updateActivity = vi.fn().mockResolvedValue({
      id: "2001",
      start_date_local: "2026-05-08T08:00:00",
      name: "Sunday Long 12mi",
      type: "Run",
      rpe: null,
    });
    const client = fakeClient({ updateActivity });
    const dbx = fakeDbx();
    const tools = makeCalendarWriteTools({ client, dbx, athleteId: "i1" });
    const result = await tools.propose_update_activity({
      activity_id: "2001",
      fields_to_change: { name: "Sunday Long 12mi", description: "12 miles easy" },
    });
    expect(result.updated.id).toBe("2001");
    expect(updateActivity).toHaveBeenCalledWith({
      activityId: "2001",
      name: "Sunday Long 12mi",
      description: "12 miles easy",
    });
    expect(dbx.append).toHaveBeenCalledTimes(1);
  });

  it("propose_delete_workout deletes event and writes audit entry", async () => {
    const deleteEvent = vi.fn().mockResolvedValue(undefined);
    const client = fakeClient({ deleteEvent });
    const dbx = fakeDbx();
    const tools = makeCalendarWriteTools({ client, dbx, athleteId: "i1" });
    const result = await tools.propose_delete_workout({ event_id: 9001 });
    expect(result.deleted_event_id).toBe(9001);
    expect(deleteEvent).toHaveBeenCalledWith({ athleteId: "i1", eventId: 9001 });
    expect(dbx.append).toHaveBeenCalledTimes(1);
  });

  it("propose_replace_week deletes existing then creates new (single audit)", async () => {
    const getEvents = vi.fn().mockResolvedValue([
      { id: 1, start_date_local: "2026-05-12T08:00:00", name: "Old A" },
      { id: 2, start_date_local: "2026-05-14T08:00:00", name: "Old B" },
    ]);
    const deleteEvent = vi.fn().mockResolvedValue(undefined);
    const createEvent = vi.fn().mockResolvedValue({ id: 99, start_date_local: "2026-05-12T08:00:00", name: "New A" });
    const client = fakeClient({ getEvents, deleteEvent, createEvent });
    const dbx = fakeDbx();
    const tools = makeCalendarWriteTools({ client, dbx, athleteId: "i1" });
    const result = await tools.propose_replace_week({
      week_start_date: "2026-05-12",
      workouts: [
        { date: "2026-05-12", name: "New A", type: "Run", description: "Run\n- 5mi 70-81% HR" },
        { date: "2026-05-14", name: "New B", type: "Run", description: "Run\n- 8mi 70-81% HR" },
      ],
    });
    expect(deleteEvent).toHaveBeenCalledTimes(2);
    expect(createEvent).toHaveBeenCalledTimes(2);
    expect(result.deleted).toBe(2);
    expect(result.created).toBe(2);
    expect(dbx.append).toHaveBeenCalledTimes(1); // single audit entry for whole week
  });

  it("propose_replace_week keeps notes and tags new workouts", async () => {
    const getEvents = vi.fn().mockResolvedValue([
      { id: 1, start_date_local: "2026-05-12T08:00:00", name: "Old run", category: "WORKOUT" },
      { id: 2, start_date_local: "2026-05-12T00:00:00", name: "📋 Nutrition", category: "NOTE" },
      { id: 3, start_date_local: "2026-05-17T00:00:00", name: "Race", category: "RACE_A" },
    ]);
    const deleteEvent = vi.fn().mockResolvedValue(undefined);
    const createEvent = vi.fn().mockResolvedValue({ id: 99, start_date_local: "2026-05-12T08:00:00", name: "New" });
    const updateEvent = vi.fn().mockResolvedValue({ id: 99, start_date_local: "2026-05-12T08:00:00" });
    const client = fakeClient({ getEvents, deleteEvent, createEvent, updateEvent });
    const tools = makeCalendarWriteTools({ client, dbx: fakeDbx(), athleteId: "i1" });
    const result = await tools.propose_replace_week({
      week_start_date: "2026-05-12",
      workouts: [{ date: "2026-05-12", name: "GA 6mi", description: "Run\n- 6mi 70-81% HR", tags: ["ga"] }],
    });
    expect(deleteEvent).toHaveBeenCalledTimes(1);
    expect(deleteEvent).toHaveBeenCalledWith({ athleteId: "i1", eventId: 1 });
    expect(updateEvent).toHaveBeenCalledWith({ athleteId: "i1", eventId: 99, tags: ["ga"] });
    expect(result).toMatchObject({ deleted: 1, kept_other_events: 2, created: 1 });
  });
});
