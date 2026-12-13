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

  it("getAthleteZones returns running zones (snake_case API) with readable tables", async () => {
    const client = fakeClient({
      getAthlete: vi.fn().mockResolvedValue({
        id: "i1",
        icu_resting_hr: 51,
        sportSettings: [
          {
            types: ["Ride"],
            ftp: 250,
            lthr: 172,
            max_hr: 190,
            hr_zones: [138, 153, 160, 171, 176, 181, 190],
            power_zones: [55, 75, 90, 105, 120, 150, 999],
          },
          {
            types: ["Run", "TrailRun"],
            lthr: 172,
            max_hr: 185,
            threshold_pace: 4.0846195,
            pace_units: "MINS_MILE",
            hr_zones: [130, 150, 172, 173, 176, 181, 185],
            hr_zone_names: ["Recovery", "Aerobic / LT1", "Tempo", "SubThreshold", "SuperThreshold", "Aerobic Capacity", "Anaerobic"],
            pace_zones: [77.5, 87.7, 94.3, 100.0, 103.4, 111.5, 999.0],
          },
        ],
      }),
    });
    const tools = makeIntervalsTools({ client, athleteId: "i1" });
    const result = await tools.getAthleteZones();
    expect(result.lthr).toBe(172);
    expect(result.max_hr).toBe(185);
    expect(result.resting_hr).toBe(51);
    expect(result.hr_zones).toHaveLength(7);
    expect(result.pace_zones).toHaveLength(7);
    expect(result.threshold_pace_per_mi).toBe("6:34");
    expect(result.running?.hr_zones[1]).toEqual({ zone: 2, name: "Aerobic / LT1", min_bpm: 131, max_bpm: 150 });
    expect(result.running?.pace_zones[3].pace_fastest).toBe("6:34");
    expect(result.running?.pace_zones[6].pace_fastest).toBeNull();
    expect(result.sports).toHaveLength(2);
    expect(result.sports[0].power_zones[1]).toMatchObject({ min_w: 138, max_w: 188 });
  });

  it("getRecentActivities derives pace from `pace`/average_speed (no icu_pace in API)", async () => {
    const client = fakeClient({
      getActivities: vi.fn().mockResolvedValue([
        { id: "i1", start_date_local: "2026-12-13T08:00:00", type: "Run", distance: 16093.4, pace: 3.0051994, gap: 2.98, hr_load: 93, trimp: 179.8 },
      ]),
    });
    const tools = makeIntervalsTools({ client, athleteId: "i1" });
    const [a] = await tools.getRecentActivities({ days: 7 });
    expect(a.pace_per_mi).toBe("8:56");
    expect(a.pace_avg_min_per_km).not.toBeNull();
    expect(a.distance_mi).toBe(10);
    expect(a.hr_load).toBe(93);
    expect(a.trimp).toBe(180);
  });

  it("getWellness passes through extra non-null fields snake_cased", async () => {
    const client = fakeClient({
      getWellness: vi.fn().mockResolvedValue([
        { id: "2026-12-13", sleepSecs: 27000, avgSleepingHR: 49, readiness: 72, steps: null, locked: false },
      ]),
    });
    const tools = makeIntervalsTools({ client, athleteId: "i1" });
    const [w] = await tools.getWellness({ days: 1 });
    expect(w.sleep_h).toBe(7.5);
    expect(w.avg_sleeping_hr).toBe(49);
    expect(w.readiness).toBe(72);
    expect("steps" in w).toBe(false);
    expect("locked" in w).toBe(false);
  });

  it("listActivities separates Strava-only stubs and honors date range", async () => {
    const getActivities = vi.fn().mockResolvedValue([
      { id: "i1", start_date_local: "2025-06-01T08:00:00", type: "Run", distance: 5000 },
      { id: "999", start_date_local: "2025-06-02T08:00:00", source: "STRAVA", _note: "STRAVA activities are not available via the API" },
    ]);
    const tools = makeIntervalsTools({ client: fakeClient({ getActivities }), athleteId: "i1" });
    const res = await tools.listActivities({ start_date: "2025-01-01", end_date: "2025-12-31" });
    expect(getActivities).toHaveBeenCalledWith({ athleteId: "i1", oldest: "2025-01-01", newest: "2025-12-31" });
    expect(res.count).toBe(1);
    expect(res.activities[0].id).toBe("i1");
    expect(res.strava_only?.count).toBe(1);
    expect(res.strava_only?.dates).toEqual(["2025-06-02"]);
  });

  it("getFitnessForm returns weekly points for long ranges", async () => {
    const recs = Array.from({ length: 365 }, (_, i) => ({
      id: new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10),
      ctl: 40,
      atl: 45,
    }));
    const tools = makeIntervalsTools({ client: fakeClient({ getWellness: vi.fn().mockResolvedValue(recs) }), athleteId: "i1" });
    const res = await tools.getFitnessForm({ days: 365 });
    expect(res.resolution).toBe("weekly");
    expect(res.series.length).toBe(53);
    expect(res.series[res.series.length - 1].date).toBe(recs[364].id);
    expect(res.series_90d).toBeUndefined();
  });
});
