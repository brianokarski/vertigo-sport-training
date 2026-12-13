import { describe, it, expect, vi } from "vitest";
import { makePlanTools, buildPlanParams } from "./plans";
import type { IntervalsClient } from "../../intervals/client";

function fakeClient() {
  let id = 1;
  return {
    getAthlete: vi.fn().mockResolvedValue({ id: "i1", sportSettings: [{ types: ["Run"], max_hr: 185 }] }),
    getEvents: vi.fn().mockResolvedValue([]),
    createEvent: vi.fn().mockImplementation(async () => ({ id: id++, start_date_local: "x" })),
    deleteEvent: vi.fn(),
  } as unknown as IntervalsClient & { createEvent: ReturnType<typeof vi.fn> };
}

describe("coach plan tools", () => {
  it("generates a Higdon Int 1 half ending on race day, using the athlete's max HR", async () => {
    const client = fakeClient();
    const tools = makePlanTools({ client, athleteId: "i1" });
    const plan = await tools.generateTrainingPlan({
      methodology: "higdon", race_type: "half_marathon", race_date: "2027-04-25", level: "intermediate_1", goal_time: "1:59:00",
    });
    expect(plan.weeks).toBe(12);
    expect(plan.level).toBe("intermediate_1");
    const last = plan.schedule.at(-1)!.workouts.at(-1)!;
    expect(last).toMatchObject({ date: "2027-04-25", type: "race" });
    expect(client.getAthlete).toHaveBeenCalled();
    expect("description" in plan.schedule[0].workouts[0]).toBe(false);
  });

  it("syncs with stable external ids, cross-training as Workout", async () => {
    const client = fakeClient();
    const tools = makePlanTools({ client, athleteId: "i1", now: () => new Date("2027-01-01T12:00:00Z") });
    const res = await tools.proposeSyncPlan({ methodology: "higdon", race_type: "marathon", race_date: "2027-10-10", level: "novice_1", max_hr: 180 });
    expect(res.created).toBeGreaterThan(80);
    const calls = client.createEvent.mock.calls.map((c) => c[0]);
    expect(calls.every((c) => c.externalId.startsWith(`iplan:${res.plan_id}:`))).toBe(true);
    expect(calls.find((c) => c.name.startsWith("Cross Train"))!.type).toBe("Workout");
    expect(calls.at(-1)).toMatchObject({ name: "Marathon — Race Day", type: "Run" });
  });

  it("skips workouts before today when starting mid-plan", async () => {
    const client = fakeClient();
    const tools = makePlanTools({ client, athleteId: "i1", now: () => new Date("2027-04-01T12:00:00Z") });
    const res = await tools.proposeSyncPlan({ methodology: "higdon", race_type: "half_marathon", race_date: "2027-04-25", level: "novice_1" });
    expect(res.skipped_past).toBeGreaterThan(30);
    expect(client.createEvent.mock.calls.every((c) => c[0].startDateLocal >= "2027-04-01")).toBe(true);
  });

  it("validates methodology / race type combos", () => {
    expect(() => buildPlanParams({ methodology: "higdon", race_type: "10k", race_date: "2027-01-01" }, 185)).toThrow(/half_marathon or marathon/);
    expect(() => buildPlanParams({ methodology: "pfitz_race", race_type: "10k" }, 185)).toThrow(/race_date/);
    const base = buildPlanParams({ methodology: "pfitz_base", race_type: "marathon", start_date: "2027-01-04" }, 185);
    expect(base.weeks).toBe(10);
    expect(base.raceDate).toBe("2027-03-14");
  });
});
