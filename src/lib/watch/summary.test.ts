import { describe, it, expect } from "vitest";
import type { IntervalsActivity, IntervalsEvent, IntervalsWellness } from "@/lib/intervals/client";
import { addDays, buildWatchSummary, hrvStatus, mondayOf, tomorrowLabel, weeklyLabel } from "./summary";

const ev = (date: string, name: string, type: string, distance = 0): IntervalsEvent =>
  ({ id: Math.random(), start_date_local: `${date}T08:00:00`, name, type, category: "WORKOUT", distance }) as IntervalsEvent;
const act = (date: string, type: string | undefined, distance?: number): IntervalsActivity =>
  ({ id: date + type, start_date_local: `${date}T07:00:00`, type, distance }) as IntervalsActivity;
const well = (id: string, hrv: number | null, extra: Partial<IntervalsWellness> = {}): IntervalsWellness =>
  ({ id, hrv, ...extra }) as IntervalsWellness;

describe("dates", () => {
  it("finds Monday", () => {
    expect(mondayOf("2026-12-15")).toBe("2026-12-14"); // Tue
    expect(mondayOf("2026-12-14")).toBe("2026-12-14"); // Mon
    expect(mondayOf("2026-12-20")).toBe("2026-12-14"); // Sun
  });
});

describe("tomorrowLabel", () => {
  it("prefers the run and abbreviates it", () => {
    expect(tomorrowLabel([ev("2026-12-16", "☀️ Sperti Vit D (5min)", "Workout"), ev("2026-12-16", "GA Run (6mi)", "Run", 9656.04)])).toBe("6mi GA");
    expect(tomorrowLabel([ev("2026-12-20", "Long Run (10mi)", "Run", 16093.4)])).toBe("10mi LONG");
    expect(tomorrowLabel([ev("2026-12-17", "Endurance Run (6mi)", "Run", 9656.04)])).toBe("6mi END");
    expect(tomorrowLabel([ev("2026-12-17", "Easy Run (5mi)", "Run")])).toBe("5mi EZ");
  });
  it("falls back to other workouts, then REST", () => {
    expect(tomorrowLabel([ev("2026-12-18", "Climb (easy)", "Workout"), ev("2026-12-18", "Single-Leg Accessory (B)", "WeightTraining")])).toBe("CLIMB");
    expect(tomorrowLabel([ev("2026-12-18", "Single-Leg Accessory (B)", "WeightTraining")])).toBe("LIFT");
    expect(tomorrowLabel([ev("2026-12-16", "☀️ Sperti Vit D (5min)", "Workout")])).toBe("REST");
    expect(tomorrowLabel([])).toBe("REST");
  });
});

describe("weeklyLabel", () => {
  it("counts runs only, against planned run miles", () => {
    const acts = [act("2026-12-15", "Run", 4866.9), act("2026-12-15", undefined), act("2026-12-14", "Ride", 30000)];
    const plan = [ev("2026-12-15", "GA Run (3mi)", "Run", 4828.02), ev("2026-12-16", "GA Run (6mi)", "Run", 9656.04), ev("2026-12-15", "Climb", "Workout")];
    expect(weeklyLabel(acts, plan)).toBe("3.0/9");
  });
});

describe("hrvStatus", () => {
  const series = (values: number[], end = "2026-12-15") => values.map((v, i) => well(addDays(end, i - values.length + 1), v));
  it("needs history", () => expect(hrvStatus(series([60, 61, 62]))).toBe("--"));
  it("balanced / low / high", () => {
    const base = Array.from({ length: 40 }, (_, i) => 64 + (i % 5) - 2); // 62..66
    expect(hrvStatus(series([...base, 64, 65, 63, 64, 66, 63, 64]))).toBe("BAL");
    expect(hrvStatus(series([...base, 55, 54, 56, 55, 53, 56, 54]))).toBe("LOW");
    expect(hrvStatus(series([...base, 74, 75, 73, 76, 74, 75, 74]))).toBe("HIGH");
  });
});

describe("today", () => {
  it("is not done until a run is recorded", () => {
    const s = buildWatchSummary({
      today: "2026-12-16",
      weekActivities: [act("2026-12-15", "Run", 4866.9), act("2026-12-16", "Ride", 20000)],
      weekEvents: [ev("2026-12-16", "Endurance Run (6mi)", "Run", 9656.04)],
      wellness: [],
    });
    expect([s.ty, s.td]).toEqual(["6mi END", 0]);
  });
});

describe("buildWatchSummary", () => {
  it("assembles the payload", () => {
    const s = buildWatchSummary({
      today: "2026-12-15",
      weekActivities: [act("2026-12-15", "Run", 4866.9)],
      weekEvents: [ev("2026-12-15", "GA Run (3mi)", "Run", 4828.02), ev("2026-12-16", "GA Run (6mi)", "Run", 9656.04), ev("2026-12-21", "GA Run (5mi)", "Run", 8046.7)],
      wellness: [well("2026-12-14", 66, { restingHR: 51, atl: 30 }), well("2026-12-15", 58.4, { restingHR: 50, atl: 29.04 })],
    });
    expect(s).toEqual({ d: "2026-12-15", wk: "3.0/9", ty: "3mi GA", td: 1, tm: "6mi GA", rhr: 50, hrv: 58, hs: "--", atl: 29 });
  });
});
