import { describe, it, expect, vi } from "vitest";
import { makeIntervalsTools } from "./intervals";
import type { IntervalsClient } from "../../intervals/client";

function fakeClient(overrides: Partial<IntervalsClient> = {}): IntervalsClient {
  return overrides as unknown as IntervalsClient;
}

describe("intervals tools", () => {
  it("getRecentActivities formats activities into coach shape", async () => {
    const client = fakeClient({
      getActivities: vi.fn().mockResolvedValue([
        {
          id: "1001",
          start_date_local: "2026-05-08T08:00:00",
          name: "Easy 6mi",
          type: "Run",
          moving_time: 2700,
          distance: 9656.06,
          total_elevation_gain: 80,
          average_heartrate: 142,
          max_heartrate: 158,
          icu_pace: 3.58, // m/s
          gap: 3.7,
          icu_average_watts: null,
          icu_training_load: 60,
          icu_intensity: 70,
          icu_rpe: 4,
          rpe: 4,
          description: "felt fine",
        },
      ]),
    });
    const tools = makeIntervalsTools({ client, athleteId: "i1" });
    const result = await tools.getRecentActivities({ days: 14 });
    expect(result).toHaveLength(1);
    const act = result[0];
    expect(act.id).toBe("1001");
    expect(act.title).toBe("Easy 6mi");
    expect(act.duration_min).toBeCloseTo(45, 0);
    expect(act.distance_km).toBeCloseTo(9.66, 1);
    expect(act.elevation_gain_m).toBe(80);
    expect(act.hr_avg).toBe(142);
    expect(act.rpe).toBe(4);
    expect(act.notes).toBe("felt fine");
  });

  it("getRecentActivities passes correct date range to client", async () => {
    const getActivities = vi.fn().mockResolvedValue([]);
    const client = fakeClient({ getActivities });
    const tools = makeIntervalsTools({ client, athleteId: "i1", now: () => new Date("2026-05-09T12:00:00Z") });
    await tools.getRecentActivities({ days: 7 });
    expect(getActivities).toHaveBeenCalledWith({
      athleteId: "i1",
      oldest: "2026-05-02",
      newest: "2026-05-09",
    });
  });

  it("getWellness shapes wellness records (sleep_h derived)", async () => {
    const client = fakeClient({
      getWellness: vi.fn().mockResolvedValue([
        {
          id: "2026-05-08",
          ctl: 65,
          atl: 70,
          sleepSecs: 21600,
          sleepScore: 72,
          hrv: 48,
          restingHR: 52,
          weight: 72.5,
          mood: 3,
          fatigue: 4,
          soreness: 2,
          vo2max: 55,
        },
      ]),
    });
    const tools = makeIntervalsTools({ client, athleteId: "i1" });
    const result = await tools.getWellness({ days: 30 });
    expect(result[0].date).toBe("2026-05-08");
    expect(result[0].sleep_h).toBe(6);
    expect(result[0].sleep_score).toBe(72);
    expect(result[0].hrv).toBe(48);
    expect(result[0].vo2max).toBe(55);
  });

  it("getFitnessForm summarizes most recent + 90-day series", async () => {
    const client = fakeClient({
      getWellness: vi.fn().mockResolvedValue([
        { id: "2026-02-09", ctl: 50, atl: 55, rampRate: 2 },
        { id: "2026-05-08", ctl: 65, atl: 70, rampRate: 4.2 },
      ]),
    });
    const tools = makeIntervalsTools({ client, athleteId: "i1", now: () => new Date("2026-05-09T12:00:00Z") });
    const result = await tools.getFitnessForm();
    expect(result.ctl).toBe(65);
    expect(result.atl).toBe(70);
    expect(result.tsb).toBe(-5);
    expect(result.ramp_rate).toBe(4.2);
    expect(result.last_updated).toBe("2026-05-08");
    expect(result.series_90d).toHaveLength(2);
  });

  it("getPlannedWorkouts returns events in date window from today forward", async () => {
    const client = fakeClient({
      getEvents: vi.fn().mockResolvedValue([
        { id: 9001, start_date_local: "2026-05-10T08:00:00", name: "GA 8mi", type: "Run" },
      ]),
    });
    const tools = makeIntervalsTools({ client, athleteId: "i1", now: () => new Date("2026-05-09T12:00:00Z") });
    const result = await tools.getPlannedWorkouts({ days_ahead: 14 });
    expect(result).toHaveLength(1);
    expect(result[0].date).toBe("2026-05-10");
    expect(result[0].name).toBe("GA 8mi");
  });

  it("getAthleteZones returns running zones", async () => {
    const client = fakeClient({
      getAthlete: vi.fn().mockResolvedValue({
        id: "i1",
        sportSettings: [
          {
            types: ["Run"],
            lthr: 175,
            maxHr: 185,
            thresholdPace: 4.05,
            hrZones: [147, 156, 165, 174, 179, 184, 200],
            paceZones: [3.21, 3.99, 4.36, 4.66, 4.84, 5.06, 6.0],
          },
        ],
      }),
    });
    const tools = makeIntervalsTools({ client, athleteId: "i1" });
    const result = await tools.getAthleteZones();
    expect(result.lthr).toBe(175);
    expect(result.max_hr).toBe(185);
    expect(result.hr_zones).toHaveLength(7);
    expect(result.pace_zones).toHaveLength(7);
  });
});
