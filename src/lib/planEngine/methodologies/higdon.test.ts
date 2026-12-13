import { describe, it, expect } from "vitest";
import { generatePlan } from "../generate";
import type { PlanParams } from "../types";
import { HIGDON_PROGRAMS, parseGoalTime, type HigdonDistance } from "./higdon";

function params(over: Partial<PlanParams>): PlanParams {
  return {
    goal: "race_training",
    raceType: "half_marathon",
    raceDate: "2027-04-25", // a Sunday
    startDate: "2027-02-01",
    weeks: 12,
    distanceUnit: "mi",
    peakWeeklyDistance: 30,
    aggressiveness: "moderate",
    style: "higdon",
    longRunDay: 6,
    restDays: [],
    preferTrailsOnWeekend: false,
    intensity: { mode: "hr", easy: "Z1", aerobic: "Z2", endurance: "Z2", tempo: "Z4", fast: "Z5" },
    ...over,
  };
}

describe("Higdon plans", () => {
  for (const distance of ["half_marathon", "marathon"] as HigdonDistance[]) {
    for (const prog of HIGDON_PROGRAMS[distance]) {
      it(`${distance} ${prog.level}: every cell parses, race lands on race day`, () => {
        for (const unit of ["mi", "km"] as const) {
          const plan = generatePlan(params({ raceType: distance, higdonLevel: prog.level, distanceUnit: unit, goalTime: distance === "marathon" ? "3:45:00" : "1:45:00" }));
          expect(plan.weeks).toHaveLength(distance === "marathon" ? 18 : 12);
          const last = plan.weeks[plan.weeks.length - 1].days.at(-1)!;
          expect(last.date).toBe("2027-04-25");
          expect(last.workoutType).toBe("race");
          for (const w of plan.weeks) for (const d of w.days) {
            expect(d.description).not.toMatch(/undefined|NaN/);
            // intervals.icu reads "400m" as 400 minutes — distances must never be "<n>00m"
            expect(d.description).not.toMatch(/- \d{3,}m /);
            expect(d.date >= w.weekStartDate).toBe(true);
          }
        }
      });
    }
  }

  it("Intermediate 1 half matches the published week 8", () => {
    const plan = generatePlan(params({ higdonLevel: "intermediate_1" }));
    const w8 = plan.weeks[7].days.map((d) => d.name);
    expect(w8).toEqual([
      "Cross Train (50 min)",
      "Easy Run (4.5mi)",
      "Pace Run (7mi @ goal)",
      "Easy Run (4.5mi)",
      "Pace Run (5mi @ goal)",
      "Long Run (10mi)",
    ]);
    expect(plan.weeks[5].days.at(-1)!.name).toBe("5K Tune-up Race");
  });

  it("goal time → pace targets; no goal time → HR fallbacks", () => {
    const withGoal = generatePlan(params({ higdonLevel: "intermediate_1", goalTime: "2:00:00" }));
    const pace = withGoal.weeks[1].days.find((d) => d.name.startsWith("Pace Run"))!;
    expect(pace.description).toContain("9:04-9:14/mi Pace"); // 2:00 half = 9:09/mi ±5s
    const noGoal = generatePlan(params({ higdonLevel: "intermediate_1" }));
    expect(noGoal.weeks[1].days.find((d) => d.name.startsWith("Pace Run"))!.description).toContain("83-88% HR");
  });

  it("anchors a Saturday race and rejects invalid level/distance combos", () => {
    const sat = generatePlan(params({ raceDate: "2027-04-24", higdonLevel: "novice_1" }));
    expect(sat.weeks.at(-1)!.days.at(-1)!.date).toBe("2027-04-24");
    expect(() => generatePlan(params({ higdonLevel: "advanced_1" }))).toThrow(/no "advanced_1"/);
    expect(() => generatePlan(params({ raceType: "10k" }))).toThrow(/half marathon and marathon/);
  });

  it("marathon Advanced 2 has two speed days a week and 20mi x3", () => {
    const plan = generatePlan(params({ raceType: "marathon", higdonLevel: "advanced_2" }));
    expect(plan.weeks[0].days.filter((d) => d.workoutType === "speed" || d.name.startsWith("Tempo")).length).toBe(2);
    const twenties = plan.weeks.flatMap((w) => w.days).filter((d) => d.name === "Long Run (20mi)");
    expect(twenties).toHaveLength(3);
  });

  it("parses goal times", () => {
    expect(parseGoalTime("1:59:30")).toBe(7170);
    expect(parseGoalTime("3:45")).toBe(13500);
    expect(parseGoalTime("nope")).toBeNull();
  });
});
