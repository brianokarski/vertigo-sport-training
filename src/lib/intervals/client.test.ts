import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { IntervalsClient } from "./client";

const fetchMock = vi.fn();

describe("IntervalsClient", () => {
  beforeEach(() => {
    global.fetch = fetchMock;
    fetchMock.mockReset();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function okJson(body: unknown) {
    return { ok: true, status: 200, json: async () => body, text: async () => "" } as Response;
  }

  it("getActivities returns parsed activities", async () => {
    fetchMock.mockResolvedValue(
      okJson([
        {
          id: 1001,
          start_date_local: "2026-05-08T08:00:00",
          name: "Easy 6mi",
          type: "Run",
          moving_time: 2700,
          distance: 9656.06,
          total_elevation_gain: 80,
          icu_average_watts: null,
          average_heartrate: 142,
          max_heartrate: 158,
          icu_pace: 4.66,
          gap: 4.50,
          icu_training_load: 60,
          icu_intensity: 70,
          icu_rpe: 4,
          description: "felt fine",
        },
      ])
    );
    const client = new IntervalsClient("k");
    const result = await client.getActivities({ athleteId: "i1", oldest: "2026-05-01", newest: "2026-05-10" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("1001");
    expect(result[0].name).toBe("Easy 6mi");
    expect(result[0].rpe).toBe(4);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.toString()).toContain("/athlete/i1/activities");
    expect(url.searchParams.get("oldest")).toBe("2026-05-01");
    expect(url.searchParams.get("newest")).toBe("2026-05-10");
  });

  it("getActivity returns single activity detail", async () => {
    fetchMock.mockResolvedValue(
      okJson({
        id: 1001,
        start_date_local: "2026-05-08T08:00:00",
        type: "Run",
        moving_time: 2700,
        distance: 9656.06,
        icu_hr_zone_times: [600, 1500, 600, 0, 0, 0, 0],
      })
    );
    const client = new IntervalsClient("k");
    const result = await client.getActivity({ activityId: "1001" });
    expect(result.id).toBe("1001");
    expect(result.icu_hr_zone_times).toEqual([600, 1500, 600, 0, 0, 0, 0]);
  });

  it("getWellness returns wellness records", async () => {
    fetchMock.mockResolvedValue(
      okJson([
        {
          id: "2026-05-08",
          ctl: 65.2,
          atl: 70.1,
          rampRate: 4.2,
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
      ])
    );
    const client = new IntervalsClient("k");
    const result = await client.getWellness({ athleteId: "i1", oldest: "2026-05-01", newest: "2026-05-10" });
    expect(result).toHaveLength(1);
    expect(result[0].ctl).toBe(65.2);
    expect(result[0].sleepSecs).toBe(21600);
    expect(result[0].vo2max).toBe(55);
  });

  it("getAthlete returns zones and thresholds", async () => {
    fetchMock.mockResolvedValue(
      okJson({
        id: "i1",
        name: "Brian",
        sportSettings: [
          {
            types: ["Run"],
            ftp: null,
            lthr: 175,
            max_hr: 185,
            threshold_pace: 4.05,
            hr_zones: [147, 156, 165, 174, 179, 184, 200],
            pace_zones: [77.5, 87.7, 94.3, 100, 103.4, 111.5, 999],
          },
        ],
      })
    );
    const client = new IntervalsClient("k");
    const result = await client.getAthlete({ athleteId: "i1" });
    expect(result.id).toBe("i1");
    expect(result.sportSettings[0].lthr).toBe(175);
    expect(result.sportSettings[0].max_hr).toBe(185);
    expect(result.sportSettings[0].hr_zones).toHaveLength(7);
  });

  it("getActivities throws with status on failure", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401, text: async () => "Unauthorized" } as Response);
    const client = new IntervalsClient("k");
    await expect(client.getActivities({ athleteId: "i1", oldest: "2026-05-01", newest: "2026-05-10" })).rejects.toThrow(/401/);
  });

  it("updateActivity sends PUT to /activity/{id} with only provided fields", async () => {
    fetchMock.mockResolvedValue(
      okJson({
        id: "2001",
        start_date_local: "2026-05-08T08:00:00",
        name: "Sunday Long 12mi",
        type: "Run",
        moving_time: 5400,
        distance: 19312,
        icu_rpe: null,
      })
    );
    const client = new IntervalsClient("k");
    const result = await client.updateActivity({ activityId: "2001", name: "Sunday Long 12mi" });

    expect(result.id).toBe("2001");
    expect(result.name).toBe("Sunday Long 12mi");
    expect(result.rpe).toBeNull();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, opts] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/activity\/2001$/);
    expect(url).not.toContain("/athlete/");
    expect(opts.method).toBe("PUT");
    const body = JSON.parse(opts.body as string);
    expect(body).toEqual({ name: "Sunday Long 12mi" });
    expect(body).not.toHaveProperty("description");
    expect(body).not.toHaveProperty("type");
    expect(body).not.toHaveProperty("color");
  });

  it("updateActivity sends all provided fields", async () => {
    fetchMock.mockResolvedValue(
      okJson({
        id: "2002",
        start_date_local: "2026-05-09T07:00:00",
        name: "Renamed",
        type: "VirtualRun",
        description: "Updated desc",
        icu_rpe: 5,
      })
    );
    const client = new IntervalsClient("k");
    await client.updateActivity({
      activityId: "2002",
      name: "Renamed",
      description: "Updated desc",
      type: "VirtualRun",
      color: "#FFA500",
    });

    const [, opts] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(opts.body as string);
    expect(body).toEqual({ name: "Renamed", description: "Updated desc", type: "VirtualRun", color: "#FFA500" });
  });

  it("updateActivity throws on HTTP error", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 403, text: async () => "Forbidden" } as Response);
    const client = new IntervalsClient("k");
    await expect(client.updateActivity({ activityId: "9999", name: "fail" })).rejects.toThrow(/updateActivity failed \(403\)/);
  });
});
