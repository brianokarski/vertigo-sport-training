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

  it("propose_replace_week only replaces runs by default; climbs, strength and supplements stay", async () => {
    const getEvents = vi.fn().mockResolvedValue([
      { id: 1, start_date_local: "2026-12-29T08:00:00", name: "GA Run (6mi)", category: "WORKOUT", type: "Run" },
      { id: 2, start_date_local: "2026-12-29T18:00:00", name: "Climb (easy)", category: "WORKOUT", type: "Workout" },
      { id: 3, start_date_local: "2026-12-29T19:00:00", name: "Single-Leg Accessory (A)", category: "WORKOUT", type: "WeightTraining" },
      { id: 4, start_date_local: "2026-12-30T07:00:00", name: "☀️ Sperti Vit D (5min)", category: "WORKOUT", type: "Workout" },
      { id: 5, start_date_local: "2026-12-31T08:00:00", name: "Trail long", category: "WORKOUT", type: "TrailRun" },
    ]);
    const deleteEvent = vi.fn().mockResolvedValue(undefined);
    const createEvent = vi.fn().mockResolvedValue({ id: 99, start_date_local: "2026-12-29T08:00:00", name: "NS" });
    const client = fakeClient({ getEvents, deleteEvent, createEvent });
    const tools = makeCalendarWriteTools({ client, dbx: fakeDbx(), athleteId: "i1" });
    const res = await tools.propose_replace_week({
      week_start_date: "2026-12-28",
      workouts: [{ date: "2026-12-29", name: "NS · Long reps 2×10m", type: "Run", description: "Run\n- 50m 60-70% HR" }],
    });
    expect(deleteEvent.mock.calls.map((c) => c[0].eventId)).toEqual([1, 5]);
    expect(res).toMatchObject({ deleted: 2, kept_other_events: 3, created: 1 });
    expect(res.kept_names).toEqual(["Climb (easy)", "Single-Leg Accessory (A)", "☀️ Sperti Vit D (5min)"]);
  });

  it("propose_replace_week removes other types only when explicitly asked", async () => {
    const events = [
      { id: 1, start_date_local: "2026-12-29T08:00:00", name: "GA Run", category: "WORKOUT", type: "Run" },
      { id: 2, start_date_local: "2026-12-29T18:00:00", name: "Climb", category: "WORKOUT", type: "Workout" },
      { id: 3, start_date_local: "2026-12-29T19:00:00", name: "Strength", category: "WORKOUT", type: "WeightTraining" },
      { id: 4, start_date_local: "2026-12-29T00:00:00", name: "Note", category: "NOTE" },
    ];
    const run = async (extra: { replace_types?: string[]; replace_all?: boolean }) => {
      const deleteEvent = vi.fn().mockResolvedValue(undefined);
      const client = fakeClient({
        getEvents: vi.fn().mockResolvedValue(events),
        deleteEvent,
        createEvent: vi.fn().mockResolvedValue({ id: 9, start_date_local: "x" }),
      });
      const tools = makeCalendarWriteTools({ client, dbx: fakeDbx(), athleteId: "i1" });
      await tools.propose_replace_week({ week_start_date: "2026-12-28", workouts: [{ date: "2026-12-29", name: "x", description: "Run\n- 5m Z1 HR" }], ...extra });
      return deleteEvent.mock.calls.map((c) => c[0].eventId);
    };
    expect(await run({ replace_types: ["Run", "WeightTraining"] })).toEqual([1, 3]);
    expect(await run({ replace_all: true })).toEqual([1, 2, 3]);
  });

  it("propose_match_activity auto-picks the day's unmatched run workout", async () => {
    const getActivity = vi.fn().mockResolvedValue({ id: "i9", start_date_local: "2026-12-13T09:33:48", type: "Run", name: "swag back" });
    const getEvents = vi.fn().mockResolvedValue([
      { id: 5, start_date_local: "2026-12-13T00:00:00", name: "📋 Nutrition", category: "NOTE" },
      { id: 7, start_date_local: "2026-12-13T08:00:00", name: "Long Run (10mi)", category: "WORKOUT", type: "Run" },
      { id: 8, start_date_local: "2026-12-13T18:00:00", name: "Strength", category: "WORKOUT", type: "WeightTraining" },
    ]);
    const updateActivity = vi.fn().mockResolvedValue({ id: "i9", start_date_local: "x" });
    const client = fakeClient({ getActivity, getEvents, updateActivity });
    const tools = makeCalendarWriteTools({ client, dbx: fakeDbx(), athleteId: "i1" });
    const res = await tools.propose_match_activity({ activity_id: "i9" });
    expect(updateActivity).toHaveBeenCalledWith({ activityId: "i9", pairedEventId: 7 });
    expect(res).toMatchObject({ matched: true, event_id: 7, event: "Long Run (10mi)" });
  });

  it("propose_match_activity returns candidates when ambiguous and errors when none", async () => {
    const getActivity = vi.fn().mockResolvedValue({ id: "i9", start_date_local: "2026-12-13T09:33:48", type: "Run" });
    const two = vi.fn().mockResolvedValue([
      { id: 7, start_date_local: "2026-12-13T08:00:00", name: "AM", category: "WORKOUT", type: "Run" },
      { id: 8, start_date_local: "2026-12-13T18:00:00", name: "PM", category: "WORKOUT", type: "Run" },
    ]);
    const updateActivity = vi.fn();
    const tools = makeCalendarWriteTools({ client: fakeClient({ getActivity, getEvents: two, updateActivity }), dbx: fakeDbx(), athleteId: "i1" });
    const res = await tools.propose_match_activity({ activity_id: "i9" });
    expect(res).toMatchObject({ matched: false, reason: "multiple_candidates" });
    expect(updateActivity).not.toHaveBeenCalled();

    const none = makeCalendarWriteTools({ client: fakeClient({ getActivity, getEvents: vi.fn().mockResolvedValue([]) }), dbx: fakeDbx(), athleteId: "i1" });
    await expect(none.propose_match_activity({ activity_id: "i9" })).rejects.toThrow(/No unmatched planned workout/);
  });
});
