import { describe, expect, it } from "vitest";
import { generatePlan } from "./generate";
import type { PlanParams } from "./types";

describe("planEngine.generatePlan", () => {
  it("generates deterministic ids for same params", () => {
    const params: PlanParams = {
      raceType: "ultra_50mi",
      raceDate: "2026-10-03",
      startDate: "2026-02-17",
      weeks: 3,
      distanceUnit: "mi",
      peakWeeklyDistance: 60,
      aggressiveness: "moderate",
      style: "pfitz_base",
      longRunDay: 5,
      restDays: [6],
      preferTrailsOnWeekend: true,
      intensity: {
        mode: "hr",
        easy: "Z1 HR",
        aerobic: "Z2 HR",
        endurance: "Z1-Z2 HR",
        tempo: "Z3-Z4 HR",
        fast: "Z5-Z6 HR",
      },
    };

    const a = generatePlan(params);
    const b = generatePlan(params);
    expect(a.id).toEqual(b.id);
    expect(a.weeks).toHaveLength(3);
    expect(a.weeks[0]?.days.length).toBeGreaterThan(0);
  });
});

