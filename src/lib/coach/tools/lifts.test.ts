import { describe, it, expect, vi } from "vitest";
import { makeLiftsTools } from "./lifts";

const SAMPLE_CSV = `Date,Workout,Exercise,Set Order,Weight,Reps,Distance,Time,Notes
2026-05-01,Workout A,Squat,1,225,5,,,
2026-05-01,Workout A,Squat,2,225,5,,,felt heavy
2026-05-01,Workout A,Squat,3,225,5,,,
2026-05-01,Workout A,Bench Press,1,185,5,,,
2026-05-01,Workout A,Bench Press,2,185,5,,,
2026-05-08,Workout B,Squat,1,230,5,,,
2026-05-08,Workout B,Squat,2,230,5,,,
2026-05-08,Workout B,Squat,3,230,3,,,failed last 2
`;

function fakeDropbox(csvFiles: Record<string, string> = {}, files: string[] = []) {
  return {
    coachRoot: "/Coach",
    listFolder: vi.fn().mockResolvedValue(files),
    download: vi.fn().mockImplementation(async (path: string) => {
      const name = path.split("/").pop()!;
      if (csvFiles[name]) return csvFiles[name];
      throw new Error(`not found ${path}`);
    }),
  } as never;
}

describe("lifts tools", () => {
  it("getRecentLifts returns sessions grouped by date+exercise", async () => {
    const dbx = fakeDropbox({ "stronglifts-2026-05-08.csv": SAMPLE_CSV }, ["stronglifts-2026-05-08.csv"]);
    const tools = makeLiftsTools({ dbx, now: () => new Date("2026-05-09T12:00:00Z") });
    const result = await tools.getRecentLifts({ days: 30 });
    expect(result.length).toBeGreaterThan(0);
    const squatMay8 = result.find((s) => s.date === "2026-05-08" && s.exercise === "Squat");
    expect(squatMay8).toBeDefined();
    expect(squatMay8!.sets).toEqual([
      { reps: 5, weight_lbs: 230 },
      { reps: 5, weight_lbs: 230 },
      { reps: 3, weight_lbs: 230, note: "failed last 2" },
    ]);
  });

  it("getRecentLifts filters by days window", async () => {
    const dbx = fakeDropbox({ "sl.csv": SAMPLE_CSV }, ["sl.csv"]);
    const tools = makeLiftsTools({ dbx, now: () => new Date("2026-05-09T12:00:00Z") });
    const result = await tools.getRecentLifts({ days: 7 });
    expect(result.every((s) => s.date >= "2026-05-02")).toBe(true);
    expect(result.find((s) => s.date === "2026-05-01")).toBeUndefined();
  });

  it("getPrHistory returns max weight + estimated 1RM", async () => {
    const dbx = fakeDropbox({ "sl.csv": SAMPLE_CSV }, ["sl.csv"]);
    const tools = makeLiftsTools({ dbx, now: () => new Date("2026-05-09T12:00:00Z") });
    const result = await tools.getPrHistory({ exercise: "Squat" });
    expect(result.all_time_max_lbs).toBe(230);
    expect(result.current_working_weight_lbs).toBe(230);
    expect(result.estimated_1rm_lbs).toBeGreaterThan(230);
    expect(result.history.length).toBe(2);
  });

  it("getProgramSummary computes last session and missed sessions", async () => {
    const dbx = fakeDropbox({ "sl.csv": SAMPLE_CSV }, ["sl.csv"]);
    const tools = makeLiftsTools({ dbx, now: () => new Date("2026-05-09T12:00:00Z") });
    const result = await tools.getProgramSummary();
    expect(result.last_session_date).toBe("2026-05-08");
    expect(result.session_count_30d).toBe(2);
  });

  it("returns empty results when no CSV files present", async () => {
    const dbx = fakeDropbox({}, []);
    const tools = makeLiftsTools({ dbx, now: () => new Date("2026-05-09T12:00:00Z") });
    const result = await tools.getRecentLifts({ days: 30 });
    expect(result).toEqual([]);
  });
});
