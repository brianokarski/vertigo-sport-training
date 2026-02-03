import { clamp } from "./utils";
import type { Aggressiveness, PlanStyle, RaceType } from "./types";

export interface StyleTuning {
  // Weekly ramp rate in % of current week distance (e.g., 0.06 = 6%)
  rampRate: number;
  // Every N weeks, reduce volume by stepBackFactor (e.g., 4 means week 4,8,12...)
  stepBackEvery: number;
  stepBackFactor: number;
  // Long run % of weekly distance, bounded
  longRunPct: number;
  // Saturday medium-long % of weekly distance
  saturdayPct: number;
  // Optional quality day share (tempo/speed); 0 means none
  qualityPct: number;
}

export function getStyleTuning(
  style: PlanStyle,
  aggressiveness: Aggressiveness,
  raceType: RaceType
): StyleTuning {
  const aggRamp = aggressiveness === "aggressive" ? 0.08 : aggressiveness === "moderate" ? 0.065 : 0.05;
  const stepBackEvery = 4;
  const stepBackFactor = 0.85;

  // Ultra styles bias longer easy volume; marathon adds a touch more quality.
  const isUltra = raceType.startsWith("ultra");

  // ============================================================
  // PFITZ STYLES (HR-based)
  // ============================================================
  
  if (style === "pfitz_base") {
    // Pfitz base building: focus on aerobic development, minimal quality
    // Emphasizes General Aerobic runs with some Endurance and Lactate Threshold
    return {
      rampRate: aggRamp,
      stepBackEvery,
      stepBackFactor,
      longRunPct: isUltra ? 0.35 : 0.30,
      saturdayPct: isUltra ? 0.22 : 0.18,
      qualityPct: isUltra ? 0.04 : 0.06, // Minimal quality in base phase
    };
  }

  if (style === "pfitz_race") {
    // Pfitz race-specific: more lactate threshold and VO2max work
    // From Faster Road Racing / Advanced Marathoning race prep phases
    return {
      rampRate: clamp(aggRamp + 0.005, 0.05, 0.09),
      stepBackEvery,
      stepBackFactor,
      longRunPct: isUltra ? 0.32 : 0.28,
      saturdayPct: isUltra ? 0.20 : 0.18,
      qualityPct: 0.12, // More quality work
    };
  }

  // ============================================================
  // DANIELS STYLES (Pace-based)
  // ============================================================

  if (style === "daniels_base") {
    // Daniels foundation phase: E runs with strides, building volume
    // Minimal quality, focus on easy running at E pace
    return {
      rampRate: aggRamp,
      stepBackEvery,
      stepBackFactor,
      longRunPct: isUltra ? 0.34 : 0.30,
      saturdayPct: isUltra ? 0.20 : 0.18,
      qualityPct: isUltra ? 0.04 : 0.05,
    };
  }

  if (style === "daniels_2q") {
    // Daniels 2Q: Two quality sessions per week
    // Alternating I/T workouts with E recovery
    return {
      rampRate: aggRamp,
      stepBackEvery,
      stepBackFactor,
      longRunPct: isUltra ? 0.34 : 0.30,
      saturdayPct: isUltra ? 0.22 : 0.18,
      qualityPct: isUltra ? 0.08 : 0.10,
    };
  }

  // Fallback (shouldn't reach here with proper typing)
  return {
    rampRate: aggRamp,
    stepBackEvery,
    stepBackFactor,
    longRunPct: isUltra ? 0.35 : 0.30,
    saturdayPct: isUltra ? 0.20 : 0.18,
    qualityPct: isUltra ? 0.04 : 0.06,
  };
}

