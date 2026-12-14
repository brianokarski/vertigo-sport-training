"use client";
/* eslint-disable @typescript-eslint/no-explicit-any -- generated plan JSON is untyped (type Plan = any) */

import { useEffect, useMemo, useRef, useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { HIGDON_PROGRAMS, HIGDON_WEEKS, parseGoalTime, type HigdonDistance } from "@/lib/planEngine/methodologies/higdon";
import type { HigdonLevel } from "@/lib/planEngine/types";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";

type Plan = any;

const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

// Plan duration options based on race type, methodology, and goal
interface PlanOption {
  weeks: number;
  label: string;
  description: string;
  phases: string;
}

function getPlanOptions(raceType: string, style: string, goal: "base_building" | "race_training"): PlanOption[] {
  // Hal Higdon: 12-week half, 18-week full
  if (style === "higdon") {
    const weeks = raceType === "marathon" ? HIGDON_WEEKS.marathon : HIGDON_WEEKS.half_marathon;
    return [
      { weeks, label: `${weeks} weeks`, description: "Higdon", phases: raceType === "marathon" ? "15 wks build (3-wk cycles) → 3 wk taper" : "11 wks build → 1 wk taper" },
    ];
  }

  // SWAP 50mi plan: always 12 weeks, race training only
  if (style === "swap_50mi") {
    return [
      { weeks: 12, label: "12 weeks", description: "SWAP Plan", phases: "3 wks base → 4 wks build → 3 wks peak → 2 wks taper" }
    ];
  }
  
  // SWAP Base Building: always 12 weeks
  if (style === "swap_base") {
    return [
      { weeks: 12, label: "12 weeks", description: "SWAP Base", phases: "4 wks base → 4 wks build → 4 wks peak" }
    ];
  }
  
  // Pfitz Base Building: always 10 weeks (from the documented plan)
  if (style === "pfitz_base") {
    return [
      { weeks: 10, label: "10 weeks", description: "Pfitz 60mpw", phases: "3 wks base → 4 wks build → 3 wks peak" }
    ];
  }
  
  // Base building plans - no taper, focus on progressive volume
  if (goal === "base_building") {
    if (raceType === "half_marathon" || raceType === "marathon") {
      return [
        { weeks: 8, label: "8 weeks", description: "Quick base", phases: "4 wks base → 4 wks build → peak" },
        { weeks: 12, label: "12 weeks", description: "Standard", phases: "5 wks base → 5 wks build → 2 wks peak" },
        { weeks: 16, label: "16 weeks", description: "Extended", phases: "6 wks base → 6 wks build → 4 wks peak" },
      ];
    }
    if (raceType === "ultra_50k" || raceType === "ultra_50mi") {
      return [
        { weeks: 12, label: "12 weeks", description: "Quick base", phases: "5 wks base → 5 wks build → 2 wks peak" },
        { weeks: 16, label: "16 weeks", description: "Standard", phases: "6 wks base → 6 wks build → 4 wks peak" },
        { weeks: 20, label: "20 weeks", description: "Extended", phases: "8 wks base → 8 wks build → 4 wks peak" },
      ];
    }
    // 5K/10K base building
    return [
      { weeks: 6, label: "6 weeks", description: "Quick base", phases: "3 wks base → 2 wks build → 1 wk peak" },
      { weeks: 8, label: "8 weeks", description: "Standard", phases: "4 wks base → 3 wks build → 1 wk peak" },
      { weeks: 12, label: "12 weeks", description: "Extended", phases: "5 wks base → 5 wks build → 2 wks peak" },
    ];
  }

  // Race training plans (with taper)
  // Pfitz plans
  if (style.startsWith("pfitz_")) {
    if (raceType === "half_marathon") {
      return [
        { weeks: 12, label: "12 weeks", description: "Race-specific", phases: "12 wks race prep → taper" },
        { weeks: 18, label: "18 weeks", description: "+6 wks base", phases: "6 wks base → 12 wks race → taper" },
        { weeks: 24, label: "24 weeks", description: "+12 wks base", phases: "12 wks base → 12 wks race → taper" },
      ];
    }
    if (raceType === "marathon") {
      return [
        { weeks: 12, label: "12 weeks", description: "Race-specific", phases: "12 wks race prep → taper" },
        { weeks: 18, label: "18 weeks", description: "Standard", phases: "6 wks base → 12 wks race → taper" },
        { weeks: 24, label: "24 weeks", description: "Full cycle", phases: "12 wks base → 12 wks race → taper" },
      ];
    }
    if (raceType === "ultra_50k" || raceType === "ultra_50mi") {
      return [
        { weeks: 16, label: "16 weeks", description: "Race-specific", phases: "16 wks ultra prep → taper" },
        { weeks: 20, label: "20 weeks", description: "+4 wks base", phases: "4 wks base → 16 wks ultra → taper" },
        { weeks: 24, label: "24 weeks", description: "+8 wks base", phases: "8 wks base → 16 wks ultra → taper" },
      ];
    }
    // 5K/10K
    return [
      { weeks: 8, label: "8 weeks", description: "Quick build", phases: "8 wks speed prep → taper" },
      { weeks: 12, label: "12 weeks", description: "Standard", phases: "4 wks base → 8 wks speed → taper" },
      { weeks: 16, label: "16 weeks", description: "Full cycle", phases: "8 wks base → 8 wks speed → taper" },
    ];
  }
  
  // Daniels plans
  if (style.startsWith("daniels_")) {
    if (raceType === "half_marathon" || raceType === "marathon") {
      return [
        { weeks: 12, label: "12 weeks", description: "Phase III-IV", phases: "6 wks T → 6 wks race → taper" },
        { weeks: 18, label: "18 weeks", description: "Phase II-IV", phases: "6 wks base → 6 wks T → 6 wks race → taper" },
        { weeks: 24, label: "24 weeks", description: "All 4 phases", phases: "6 wks base → 6 wks T → 6 wks I → 6 wks race → taper" },
      ];
    }
    if (raceType === "ultra_50k" || raceType === "ultra_50mi") {
      return [
        { weeks: 16, label: "16 weeks", description: "Race-specific", phases: "16 wks endurance → taper" },
        { weeks: 20, label: "20 weeks", description: "+4 wks base", phases: "4 wks base → 16 wks ultra → taper" },
        { weeks: 24, label: "24 weeks", description: "+8 wks base", phases: "8 wks base → 16 wks ultra → taper" },
      ];
    }
    // 5K/10K
    return [
      { weeks: 8, label: "8 weeks", description: "Interval focus", phases: "8 wks I/R → taper" },
      { weeks: 12, label: "12 weeks", description: "Standard", phases: "4 wks T → 8 wks I/R → taper" },
      { weeks: 18, label: "18 weeks", description: "Full cycle", phases: "6 wks base → 6 wks T → 6 wks I/R → taper" },
    ];
  }
  
  // Default
  return [
    { weeks: 12, label: "12 weeks", description: "Standard", phases: "12 wks training → taper" },
    { weeks: 16, label: "16 weeks", description: "Extended", phases: "16 wks training → taper" },
    { weeks: 20, label: "20 weeks", description: "Full cycle", phases: "20 wks training → taper" },
  ];
}

// For race training: calculate start date from race date (counting backward)
function calculateStartDateFromRace(raceDate: string, weeks: number): string {
  if (!raceDate) return "";
  const race = new Date(raceDate + "T00:00:00"); // Local time
  
  // Find what day of the week the race is (0 = Sun, 1 = Mon, ..., 6 = Sat)
  const raceDayOfWeek = race.getDay();
  // Convert to Mon=0 format (0 = Mon, 6 = Sun)
  const raceDayMon = raceDayOfWeek === 0 ? 6 : raceDayOfWeek - 1;
  
  // Calculate days back to the start of race week (Monday)
  const daysBackToRaceWeekStart = raceDayMon;
  // Then go back (weeks - 1) more full weeks to get to week 1
  const totalDaysBack = daysBackToRaceWeekStart + (weeks - 1) * 7;
  
  const startMs = race.getTime() - (totalDaysBack * 24 * 60 * 60 * 1000);
  const start = new Date(startMs);
  
  // Format as YYYY-MM-DD
  const year = start.getFullYear();
  const month = String(start.getMonth() + 1).padStart(2, '0');
  const day = String(start.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// For base building: calculate end date from start date (counting forward)
function calculateEndDateFromStart(startDate: string, weeks: number): string {
  if (!startDate) return "";
  const start = new Date(startDate + "T00:00:00"); // Local time
  
  // End date is (weeks * 7) - 1 days from start (last day of final week)
  const totalDays = weeks * 7 - 1;
  const endMs = start.getTime() + (totalDays * 24 * 60 * 60 * 1000);
  const end = new Date(endMs);
  
  // Format as YYYY-MM-DD
  const year = end.getFullYear();
  const month = String(end.getMonth() + 1).padStart(2, '0');
  const day = String(end.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function Home() {
  const [athleteId, setAthleteId] = useState<string>("");
  const [apiKey, setApiKey] = useState<string>("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [syncResult, setSyncResult] = useState<any>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const exportBarRef = useRef<HTMLDivElement>(null);
  // Desktop sticky offsets: export bar sits under the site nav (only if the nav itself is sticky/fixed),
  // and the week header sits flush under the export bar, whatever height it wraps to.
  const [stickyTops, setStickyTops] = useState({ bar: 0, week: 80 });

  const [goal, setGoal] = useState<"base_building" | "race_training">("race_training");
  const [raceType, setRaceType] = useState("half_marathon");
  const [raceDate, setRaceDate] = useState("");
  const [selectedPlanWeeks, setSelectedPlanWeeks] = useState<number>(12);
  const [unit, setUnit] = useState<"mi" | "km">("mi");
  const [peak, setPeak] = useState<number | string>(50);
  const [aggressiveness, setAggressiveness] = useState("moderate");
  const [style, setStyle] = useState("pfitz_race");
  const [longRunDay, setLongRunDay] = useState(6);
  const [restDays, setRestDays] = useState<number[]>([0]);
  const [preferTrailsOnWeekend, setPreferTrailsOnWeekend] = useState(true);
  const [includeStrength, setIncludeStrength] = useState(false);
  const [strengthDaysPerWeek, setStrengthDaysPerWeek] = useState<1 | 2>(1);
  const [higdonLevel, setHigdonLevel] = useState<HigdonLevel>("intermediate_1");
  const [goalTime, setGoalTime] = useState("");
  const higdonDistance: HigdonDistance | null =
    raceType === "half_marathon" || raceType === "marathon" ? raceType : null;
  const higdonPrograms = higdonDistance ? HIGDON_PROGRAMS[higdonDistance] : [];
  // Plans with a fixed schedule: peak, long run day and rest days come from the plan
  const isPrescribed = style === "swap_50mi" || style === "higdon";
  
  // Update style when goal changes
  useEffect(() => {
    if (goal === "base_building") {
      // Default to base building style
      if (style === "higdon") {
        setStyle("pfitz_base");
      } else if (!style.includes("_base")) {
        setStyle(style.startsWith("daniels") ? "daniels_base" : "pfitz_base");
      }
    } else {
      // Default to race-specific style
      if (style.includes("_base")) {
        setStyle(style.startsWith("daniels") ? "daniels_2q" : "pfitz_race");
      }
    }
  }, [goal]);
  
  // Derived values
  const planOptions = getPlanOptions(raceType, style, goal);
  
  // For base building: user enters start date, we calculate end date
  // For race training: user enters race date, we calculate start date
  const startDate = goal === "base_building" 
    ? raceDate  // In base building, raceDate state holds the start date
    : calculateStartDateFromRace(raceDate, selectedPlanWeeks);
  const endDate = goal === "base_building"
    ? calculateEndDateFromStart(raceDate, selectedPlanWeeks)
    : raceDate;  // In race training, raceDate is the end/race date
  const weeks = selectedPlanWeeks;
  
  // When race type, style, or goal changes, reset to recommended plan length
  useEffect(() => {
    const options = getPlanOptions(raceType, style, goal);
    // Pick the middle option as default (usually "standard")
    const defaultOption = options[Math.floor(options.length / 2)] || options[0];
    if (defaultOption && !options.find(o => o.weeks === selectedPlanWeeks)) {
      setSelectedPlanWeeks(defaultOption.weeks);
    }
  }, [raceType, style, goal]);

  // Higdon: only half/full; keep the level valid for the distance
  useEffect(() => {
    if (style !== "higdon") return;
    if (!higdonDistance) {
      setStyle("pfitz_race");
      return;
    }
    if (!HIGDON_PROGRAMS[higdonDistance].some((p) => p.level === higdonLevel)) {
      setHigdonLevel(higdonDistance === "marathon" ? "novice_1" : "intermediate_1");
    }
  }, [raceType, style]);

  // Methodology-specific intensity inputs
  // Pfitz & SWAP: Max HR based
  const [maxHR, setMaxHR] = useState<number | string>("");
  // 80/20: LTHR based
  const [lthr, setLthr] = useState<number | string>("");
  // Daniels: VDOT based
  const [vdot, setVdot] = useState<number | string>("");
  // Race time calculator for VDOT
  const [raceDistanceForVdot, setRaceDistanceForVdot] = useState("5k");
  const [raceTimeForVdot, setRaceTimeForVdot] = useState("");
  
  // Pace zones (for Daniels - auto-calculated from VDOT)
  const [paceEasy, setPaceEasy] = useState("");
  const [paceMarathon, setPaceMarathon] = useState("");
  const [paceThreshold, setPaceThreshold] = useState("");
  const [paceInterval, setPaceInterval] = useState("");
  const [paceRep, setPaceRep] = useState("");
  
  // Determine which intensity system to use based on methodology
  const getIntensitySystem = () => {
    if (style.startsWith("pfitz_") || style.startsWith("swap_")) return "maxhr";
    if (style.startsWith("daniels_")) return "vdot";
    if (style.startsWith("80_20_")) return "lthr";
    if (style === "higdon") return "goal";
    return "maxhr"; // default
  };
  const intensitySystem = getIntensitySystem();
  
  // Calculate Pfitz zones from Max HR
  const pfitzZones = useMemo(() => {
    const max = Number(maxHR);
    if (!max || max < 100 || max > 220) return null;
    return {
      recovery: { pct: "70-76%", bpm: `${Math.round(max * 0.70)}-${Math.round(max * 0.76)}` },
      generalAerobic: { pct: "70-81%", bpm: `${Math.round(max * 0.70)}-${Math.round(max * 0.81)}` },
      endurance: { pct: "74-84%", bpm: `${Math.round(max * 0.74)}-${Math.round(max * 0.84)}` },
      lactateThreshold: { pct: "80-91%", bpm: `${Math.round(max * 0.80)}-${Math.round(max * 0.91)}` },
      vo2max: { pct: "94-98%", bpm: `${Math.round(max * 0.94)}-${Math.round(max * 0.98)}` },
    };
  }, [maxHR]);
  
  // Calculate 80/20 zones from LTHR
  const eightyTwentyZones = useMemo(() => {
    const lt = Number(lthr);
    if (!lt || lt < 100 || lt > 200) return null;
    return {
      zone1: { pct: "<85%", bpm: `<${Math.round(lt * 0.85)}` },
      zone2: { pct: "85-90%", bpm: `${Math.round(lt * 0.85)}-${Math.round(lt * 0.90)}` },
      zone3: { pct: "90-94%", bpm: `${Math.round(lt * 0.90)}-${Math.round(lt * 0.94)}` },
      zone4: { pct: "94-98%", bpm: `${Math.round(lt * 0.94)}-${Math.round(lt * 0.98)}` },
      zone5: { pct: "98-102%", bpm: `${Math.round(lt * 0.98)}-${Math.round(lt * 1.02)}` },
    };
  }, [lthr]);
  
  // For backwards compatibility with params
  const intensityMode = intensitySystem === "vdot" ? "pace" : "hr";
  const easy = pfitzZones?.recovery.bpm || "";
  const aerobic = pfitzZones?.generalAerobic.bpm || "";
  const endurance = pfitzZones?.endurance.bpm || "";
  const tempo = pfitzZones?.lactateThreshold.bpm || "";
  const fast = pfitzZones?.vo2max.bpm || "";

  // Daniels VDOT pace calculator
  function calculatePacesFromVdot(v: number) {
    // VDOT pace table (min per mile) - interpolated from Daniels' tables
    const table = [
      { vdot: 30, e: 12.67, m: 11.25, t: 10.30, i: 9.50, r: 8.87 },
      { vdot: 35, e: 11.08, m: 9.80, t: 8.97, i: 8.25, r: 7.73 },
      { vdot: 40, e: 9.90, m: 8.70, t: 7.95, i: 7.33, r: 6.87 },
      { vdot: 45, e: 8.97, m: 7.87, t: 7.13, i: 6.58, r: 6.20 },
      { vdot: 50, e: 8.23, m: 7.20, t: 6.53, i: 6.00, r: 5.67 },
      { vdot: 55, e: 7.62, m: 6.65, t: 6.03, i: 5.53, r: 5.20 },
      { vdot: 60, e: 7.12, m: 6.20, t: 5.62, i: 5.15, r: 4.87 },
      { vdot: 65, e: 6.68, m: 5.82, t: 5.27, i: 4.83, r: 4.53 },
      { vdot: 70, e: 6.32, m: 5.50, t: 4.97, i: 4.55, r: 4.27 },
      { vdot: 75, e: 6.00, m: 5.22, t: 4.72, i: 4.32, r: 4.05 },
      { vdot: 80, e: 5.72, m: 4.98, t: 4.50, i: 4.12, r: 3.87 },
    ];
    
    // Find surrounding entries for interpolation
    let lower = table[0];
    let upper = table[table.length - 1];
    for (let i = 0; i < table.length - 1; i++) {
      if (v >= table[i].vdot && v <= table[i + 1].vdot) {
        lower = table[i];
        upper = table[i + 1];
        break;
      }
    }
    
    // Linear interpolation
    const ratio = upper.vdot === lower.vdot ? 0 : (v - lower.vdot) / (upper.vdot - lower.vdot);
    const lerp = (a: number, b: number) => a + (b - a) * ratio;
    
    const formatPace = (mins: number) => {
      const m = Math.floor(mins);
      const s = Math.round((mins - m) * 60);
      return `${m}:${s.toString().padStart(2, '0')}/mi`;
    };
    
    return {
      e: formatPace(lerp(lower.e, upper.e)),
      m: formatPace(lerp(lower.m, upper.m)),
      t: formatPace(lerp(lower.t, upper.t)),
      i: formatPace(lerp(lower.i, upper.i)),
      r: formatPace(lerp(lower.r, upper.r)),
    };
  }

  // Auto-calculate paces when VDOT changes
  useEffect(() => {
    if (vdot && Number(vdot) >= 30 && Number(vdot) <= 85) {
      const paces = calculatePacesFromVdot(Number(vdot));
      setPaceEasy(paces.e);
      setPaceMarathon(paces.m);
      setPaceThreshold(paces.t);
      setPaceInterval(paces.i);
      setPaceRep(paces.r);
    }
  }, [vdot]);
  
  // Calculate VDOT from race time
  function calculateVdotFromRace(distance: string, timeStr: string): number | null {
    // Parse time string (MM:SS or HH:MM:SS)
    const parts = timeStr.split(":").map(Number);
    if (parts.some(isNaN)) return null;
    
    let totalMinutes: number;
    if (parts.length === 2) {
      totalMinutes = parts[0] + parts[1] / 60;
    } else if (parts.length === 3) {
      totalMinutes = parts[0] * 60 + parts[1] + parts[2] / 60;
    } else {
      return null;
    }
    
    // Race distance in meters
    const distances: Record<string, number> = {
      "5k": 5000,
      "10k": 10000,
      "half": 21097.5,
      "marathon": 42195,
    };
    const distanceM = distances[distance];
    if (!distanceM) return null;
    
    // Simplified VDOT formula (approximation)
    // Based on Daniels' Running Formula
    const velocity = distanceM / totalMinutes; // meters per minute
    
    // This is a simplified approximation - real formula is more complex
    // VDOT tables map time to VDOT for each distance
    const vdotTable: Record<string, { time: number; vdot: number }[]> = {
      "5k": [
        { time: 30, vdot: 30 }, { time: 27, vdot: 35 }, { time: 24, vdot: 40 },
        { time: 22, vdot: 45 }, { time: 20, vdot: 50 }, { time: 18.5, vdot: 55 },
        { time: 17, vdot: 60 }, { time: 16, vdot: 65 }, { time: 15, vdot: 70 },
      ],
      "10k": [
        { time: 62, vdot: 30 }, { time: 56, vdot: 35 }, { time: 50, vdot: 40 },
        { time: 45, vdot: 45 }, { time: 41, vdot: 50 }, { time: 38, vdot: 55 },
        { time: 35, vdot: 60 }, { time: 33, vdot: 65 }, { time: 31, vdot: 70 },
      ],
      "half": [
        { time: 138, vdot: 30 }, { time: 123, vdot: 35 }, { time: 111, vdot: 40 },
        { time: 100, vdot: 45 }, { time: 91, vdot: 50 }, { time: 84, vdot: 55 },
        { time: 78, vdot: 60 }, { time: 72, vdot: 65 }, { time: 68, vdot: 70 },
      ],
      "marathon": [
        { time: 295, vdot: 30 }, { time: 262, vdot: 35 }, { time: 236, vdot: 40 },
        { time: 214, vdot: 45 }, { time: 195, vdot: 50 }, { time: 179, vdot: 55 },
        { time: 165, vdot: 60 }, { time: 154, vdot: 65 }, { time: 144, vdot: 70 },
      ],
    };
    
    const table = vdotTable[distance];
    if (!table) return null;
    
    // Find surrounding entries for interpolation
    for (let i = 0; i < table.length - 1; i++) {
      if (totalMinutes <= table[i].time && totalMinutes >= table[i + 1].time) {
        const ratio = (table[i].time - totalMinutes) / (table[i].time - table[i + 1].time);
        return Math.round(table[i].vdot + ratio * (table[i + 1].vdot - table[i].vdot));
      }
    }
    
    // Out of range
    if (totalMinutes > table[0].time) return table[0].vdot;
    if (totalMinutes < table[table.length - 1].time) return table[table.length - 1].vdot;
    
    return null;
  }

  const params = useMemo(() => ({
    goal, raceType, raceDate: endDate, startDate, weeks: Number(weeks) || 16, distanceUnit: unit,
    peakWeeklyDistance: Number(peak) || 60, aggressiveness, style, longRunDay,
    restDays, preferTrailsOnWeekend,
    includeStrength, strengthDaysPerWeek,
    maxHR: Number(maxHR) || undefined,
    lthr: Number(lthr) || undefined,
    vdot: Number(vdot) || undefined,
    higdonLevel: style === "higdon" ? higdonLevel : undefined,
    goalTime: style === "higdon" && parseGoalTime(goalTime) ? goalTime.trim() : undefined,
    intensity: intensityMode === "hr" 
      ? { mode: "hr" as const, easy, aerobic, endurance, tempo, fast }
      : { mode: "pace" as const, easy: paceEasy, aerobic: paceMarathon, endurance: paceThreshold, tempo: paceInterval, fast: paceRep },
  }), [goal, raceType, endDate, startDate, weeks, unit, peak, aggressiveness, style, longRunDay, restDays, preferTrailsOnWeekend, includeStrength, strengthDaysPerWeek, maxHR, lthr, vdot, higdonLevel, goalTime, intensityMode, easy, aerobic, endurance, tempo, fast, paceEasy, paceMarathon, paceThreshold, paceInterval, paceRep]);


  // Format date for display
  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  };

  function toggleRestDay(d: number) {
    setRestDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));
  }

  async function generatePreview() {
    // Field-level validation
    const errors: Record<string, string> = {};
    
    if (!raceDate) errors.raceDate = goal === "base_building" ? "Select a start date" : "Select a race date";
    if (!startDate) errors.raceDate = goal === "base_building" ? "Select a start date" : "Select a race date";
    if (!peak || Number(peak) < 10) errors.peak = "Enter at least 10";
    
    // Intensity validation based on methodology
    if (intensitySystem === "maxhr") {
      // Pfitz / SWAP: require Max HR
      if (!maxHR || Number(maxHR) < 100 || Number(maxHR) > 220) {
        errors.maxHR = "Enter your Max HR (100-220)";
      }
    } else if (intensitySystem === "vdot") {
      // Daniels: require VDOT
      if (!vdot || Number(vdot) < 30 || Number(vdot) > 85) {
        errors.vdot = "Enter VDOT (30-85) or calculate from race";
      }
    } else if (intensitySystem === "goal") {
      // Higdon: goal time optional, but must parse if entered
      if (goalTime.trim() && !parseGoalTime(goalTime)) {
        errors.goalTime = "Use h:mm:ss, e.g. 1:59:00";
      }
    } else if (intensitySystem === "lthr") {
      // 80/20: require LTHR
      if (!lthr || Number(lthr) < 100 || Number(lthr) > 200) {
        errors.lthr = "Enter your LTHR (100-200)";
      }
    }
    
    setFieldErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      return; // Don't proceed if there are errors
    }

    setBusy("generate");
    setError(null);
    setSyncResult(null);
    try {
      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error(await res.text());
      setPlan(await res.json());
      // Scroll to calendar after a brief delay for render
      setTimeout(() => {
        calendarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch {
      setError("Failed to generate plan. Check inputs.");
    } finally {
      setBusy(null);
    }
  }

  async function syncToIntervals(mode: "upsert" | "replace") {
    if (!plan) return;
    
    const errors: Record<string, string> = {};
    if (!athleteId) errors.athleteId = "Required";
    if (!apiKey) errors.apiKey = "Required";
    
    if (Object.keys(errors).length > 0) {
      setFieldErrors(prev => ({ ...prev, ...errors }));
      return;
    }

    const days = plan.weeks.flatMap((w: any) => w.days || []);
    const dates = days.map((d: any) => d.date).sort();
    const oldest = dates[0];
    const newest = dates[dates.length - 1];

    const ok = window.confirm(`Sync ${days.length} workouts?\n\nRange: ${oldest} → ${newest}\nMode: ${mode}`);
    if (!ok) return;

    setBusy("sync");
    setError(null);
    setSyncResult(null);
    try {
      const res = await fetch("/api/intervals/sync", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ athleteId, apiKey, plan, mode, startTimeLocal: "08:00:00", confirmOldest: oldest, confirmNewest: newest }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(json));
      setSyncResult(json);
    } catch {
      setError("Sync failed. Check your Athlete ID and API Key.");
    } finally {
      setBusy(null);
    }
  }

  const inputClass = "h-10 w-full border border-dashed border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-neutral-900 placeholder:text-neutral-400";
  const inputErrorClass = "h-10 w-full border border-dashed border-red-400 bg-red-50 px-3 py-2 text-sm outline-none transition-colors focus:border-red-600 placeholder:text-neutral-400";
  const selectClass = "h-10 w-full border border-dashed border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-neutral-900 cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2012%2012%22%3E%3Cpath%20fill%3D%22%23737373%22%20d%3D%22M6%208L1%203h10z%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.5rem_center]";

  const FieldError = ({ field }: { field: string }) => {
    const err = fieldErrors[field];
    if (!err) return null;
    return <div className="text-xs text-red-500 mt-1">{err}</div>;
  };

  // Clear field error when user types
  const clearError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // Generate filename from plan params
  const generateFilename = (ext: string) => {
    const raceLabels: Record<string, string> = {
      "5k": "5K",
      "10k": "10K",
      "half_marathon": "HalfMarathon",
      "marathon": "FullMarathon",
      "ultra_50k": "50kUltra",
      "ultra_50mi": "50miUltra",
    };
    const raceLabel = raceLabels[raceType] || raceType;
    const peakLabel = `${peak}mpw`;
    
    // Format dates as YYYY-MM-DD_to_YYYY-MM-DD
    let dateLabel = "dates";
    if (startDate && raceDate) {
      dateLabel = `${startDate}_to_${raceDate}`;
    } else if (startDate) {
      dateLabel = startDate;
    } else if (raceDate) {
      dateLabel = raceDate;
    }
    
    return `VERTIGO-SPORT-Training-Plan-${raceLabel}-${peakLabel}-${dateLabel}.${ext}`;
  };

  useEffect(() => {
    const bar = exportBarRef.current;
    if (!bar) return;
    const measure = () => {
      const nav = document.querySelector("header");
      const pos = nav ? getComputedStyle(nav).position : "";
      const navH = nav && (pos === "sticky" || pos === "fixed") ? nav.getBoundingClientRect().height : 0;
      setStickyTops({ bar: navH, week: navH + bar.getBoundingClientRect().height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [plan]);

  // Calendar cell model — shared by the desktop grid and the stacked mobile list
  type DayCell = {
    key: string;
    dayLabel: string;
    dateStr: string;
    kind: "rest" | "cross" | "race" | "workout";
    name: string;
    distance: string;
    description?: string;
    strength?: string;
  };
  const buildWeekCells = (w: any): DayCell[] => {
    // Build a map from date string to workouts (array to support multiple per day)
    const dateMap: Record<string, any[]> = {};
    (w.days || []).forEach((d: any) => {
      if (!dateMap[d.date]) dateMap[d.date] = [];
      dateMap[d.date].push(d);
    });
    const [wsYear, wsMonth, wsDay] = (w.weekStartDate || "").split("-").map(Number);
    return [0, 1, 2, 3, 4, 5, 6].map((dayIdx) => {
      // Calculate the expected date for this slot
      const slotDate = new Date(wsYear, wsMonth - 1, wsDay + dayIdx);
      const slotDateISO = `${slotDate.getFullYear()}-${String(slotDate.getMonth() + 1).padStart(2, "0")}-${String(slotDate.getDate()).padStart(2, "0")}`;
      const slotDateStr = `${String(slotDate.getMonth() + 1).padStart(2, "0")}-${String(slotDate.getDate()).padStart(2, "0")}`;
      const base = { key: slotDateISO || `${w.weekIndex}-${dayIdx}`, dayLabel: dayLabels[dayIdx], dateStr: slotDateStr };
      const workouts = dateMap[slotDateISO] || [];
      if (workouts.length === 0) return { ...base, kind: "rest", name: "Rest", distance: "" };

      // Primary workout (first non-strength workout, or first workout)
      const primaryWorkout = workouts.find((x) => x.workoutType !== "strength") || workouts[0];
      const strengthWorkout = workouts.find((x) => x.workoutType === "strength");
      if (primaryWorkout.name === "Rest or Cross Train" && !strengthWorkout) {
        return { ...base, kind: "cross", name: "Rest or Cross Train", distance: "" };
      }
      // Only show race day styling for RACE plans (not base building)
      const isRaceDay = goal === "race_training" && (slotDateISO === endDate || (primaryWorkout.workoutType === "race" && !/tune-up/i.test(primaryWorkout.name ?? "")));
      const distance = primaryWorkout.distance > 0 ? `${primaryWorkout.distance}${unit}` : "";
      if (isRaceDay) return { ...base, kind: "race", name: "Race Day", distance };

      // Display name: if strength exists, append "+ Strength" to run name
      const cleanName = primaryWorkout.name?.replace(/\s*\(\d+\.?\d*mi\)/, "").replace(/\s*\(\d+\.?\d*km\)/, "");
      return {
        ...base,
        kind: "workout",
        name: strengthWorkout ? `${cleanName} + Strength` : cleanName,
        distance,
        description: primaryWorkout.description || undefined,
        strength: strengthWorkout ? strengthWorkout.description ?? "" : undefined,
      };
    });
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <SiteNav />

      <main className="mx-auto max-w-7xl px-5 md:px-6 py-8 md:py-12">
        {/* Hero */}
        <div className="py-8 mb-8 md:py-12 md:mb-12 text-center">
          <h1 className="heading-xl text-4xl md:text-5xl lg:text-6xl mb-4">
            Training Planner
          </h1>
          <p className="text-neutral-500 text-base md:text-lg max-w-4xl mx-auto">
            Custom base-building and race training running plans based on proven methodologies.<br className="hidden md:block" />{" "}
            Build directly into Intervals.icu, or download calendar (.ics).
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          {/* Form */}
          <div className="space-y-10 md:space-y-12">
            {/* Goal */}
            <section>
              <div className="label-uppercase mb-6">Define Goal</div>
              <div className="flex gap-3 md:gap-4">
                <button
                  type="button"
                  onClick={() => setGoal("base_building")}
                  className={`flex-1 p-4 border text-left transition-all ${
                    goal === "base_building"
                      ? "border-neutral-900 bg-neutral-50"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <div className="heading-lg text-[14px] mb-1">Base Building</div>
                  <div className="text-xs text-neutral-500">Build aerobic foundation. No race at the end.</div>
                </button>
                <button
                  type="button"
                  onClick={() => setGoal("race_training")}
                  className={`flex-1 p-4 border text-left transition-all ${
                    goal === "race_training"
                      ? "border-neutral-900 bg-neutral-50"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <div className="heading-lg text-[14px] mb-1">Race Training</div>
                  <div className="text-xs text-neutral-500">Train for a specific race. Includes taper.</div>
                </button>
              </div>
            </section>

            <div className="divider" />

            {/* Race/Target Details */}
            <section>
              <div className="label-uppercase mb-6">{goal === "base_building" ? "Training Target" : "Race Details"}</div>
              
              {/* Race Type Selection */}
              <div className="mb-6">
                <label className="label-uppercase block mb-4">{goal === "base_building" ? "Building Toward" : "Race Type"}</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setRaceType("5k")}
                    className={`p-3 border text-left transition-all ${
                      raceType === "5k"
                        ? "border-neutral-900 bg-neutral-50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="heading-lg text-[13px]">5K</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRaceType("10k")}
                    className={`p-3 border text-left transition-all ${
                      raceType === "10k"
                        ? "border-neutral-900 bg-neutral-50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="heading-lg text-[13px]">10K</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRaceType("half_marathon")}
                    className={`p-3 border text-left transition-all ${
                      raceType === "half_marathon"
                        ? "border-neutral-900 bg-neutral-50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="heading-lg text-[13px]">Half Marathon</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRaceType("marathon")}
                    className={`p-3 border text-left transition-all ${
                      raceType === "marathon"
                        ? "border-neutral-900 bg-neutral-50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="heading-lg text-[13px]">Marathon</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRaceType("ultra_50k")}
                    className={`p-3 border text-left transition-all ${
                      raceType === "ultra_50k"
                        ? "border-neutral-900 bg-neutral-50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="heading-lg text-[13px]">Ultra 50K</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRaceType("ultra_50mi")}
                    className={`p-3 border text-left transition-all ${
                      raceType === "ultra_50mi"
                        ? "border-neutral-900 bg-neutral-50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="heading-lg text-[13px]">Ultra 50mi</div>
                  </button>
                </div>
              </div>
            </section>

            <div className="divider" />

            {/* Methodology */}
            <section>
              <div className="label-uppercase mb-6">Training Methodology</div>
              
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-4 mb-4">
                {/* Pfitz (HR-based) */}
                <button
                  type="button"
                  onClick={() => {
                    setStyle(goal === "base_building" ? "pfitz_base" : "pfitz_race");
                  }}
                  className={`px-4 sm:px-5 py-3 text-left border transition-all ${
                    style.startsWith("pfitz")
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <div className="heading-lg text-[13px]">Pfitz</div>
                  <div className="text-[10px] uppercase tracking-wide opacity-60">Heart Rate</div>
                </button>

                {/* Daniels (Pace-based) */}
                <button
                  type="button"
                  onClick={() => {
                    setStyle(goal === "base_building" ? "daniels_base" : "daniels_2q");
                  }}
                  className={`px-4 sm:px-5 py-3 text-left border transition-all ${
                    style.startsWith("daniels")
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <div className="heading-lg text-[13px]">Daniels</div>
                  <div className="text-[10px] uppercase tracking-wide opacity-60">VDOT Pace</div>
                </button>

                {/* SWAP Base Building (HR-based, base building only) */}
                {goal === "base_building" && (raceType === "ultra_50k" || raceType === "ultra_50mi") && (
                  <button
                    type="button"
                    onClick={() => {
                      setStyle("swap_base");
                    }}
                    className={`px-4 sm:px-5 py-3 text-left border transition-all ${
                      style === "swap_base"
                        ? "bg-neutral-900 text-white border-neutral-900"
                        : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="heading-lg text-[13px]">SWAP Base</div>
                    <div className="text-[10px] uppercase tracking-wide opacity-60">12 wks · Trail/Vert · HR</div>
                  </button>
                )}

                {/* SWAP 50mi Ultra (HR-based, race training only) */}
                {goal === "race_training" && raceType === "ultra_50mi" && (
                  <button
                    type="button"
                    onClick={() => {
                      setStyle("swap_50mi");
                    }}
                    className={`px-4 sm:px-5 py-3 text-left border transition-all ${
                      style === "swap_50mi"
                        ? "bg-neutral-900 text-white border-neutral-900"
                        : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="heading-lg text-[13px]">SWAP 50mi</div>
                    <div className="text-[10px] uppercase tracking-wide opacity-60">Int/Adv · Heart Rate</div>
                  </button>
                )}

                {/* Hal Higdon (half / full marathon, race training only) */}
                {goal === "race_training" && higdonDistance && (
                  <button
                    type="button"
                    onClick={() => setStyle("higdon")}
                    className={`px-4 sm:px-5 py-3 text-left border transition-all ${
                      style === "higdon"
                        ? "bg-neutral-900 text-white border-neutral-900"
                        : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="heading-lg text-[13px]">Higdon</div>
                    <div className="text-[10px] uppercase tracking-wide opacity-60">Novice → Advanced</div>
                  </button>
                )}

                {/* Fitzgerald 80/20 (coming soon) */}
                <button
                  type="button"
                  disabled
                  className="px-4 sm:px-5 py-3 text-left border border-dashed border-neutral-300 text-neutral-400 bg-neutral-50 cursor-not-allowed"
                >
                  <div className="heading-lg text-[13px]">Fitzgerald</div>
                  <div className="text-[10px] uppercase tracking-wide opacity-60">80/20 · Coming Soon</div>
                </button>
                
                {/* SWAP longer ultras (coming soon) — 50mi + base are live above */}
                <button
                  type="button"
                  disabled
                  className="px-4 sm:px-5 py-3 text-left border border-dashed border-neutral-300 text-neutral-400 bg-neutral-50 cursor-not-allowed"
                >
                  <div className="heading-lg text-[13px]">SWAP</div>
                  <div className="text-[10px] uppercase tracking-wide opacity-60">100K / 100mi · Coming Soon</div>
                </button>
              </div>

              <div className="p-4 bg-neutral-50 border border-neutral-200">
                {style === "pfitz_base" && (
                  <div>
                    <div className="heading-lg text-[14px] text-neutral-900 mb-2">Pfitzinger Base Building</div>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      From &quot;Faster Road Racing&quot; — focus on General Aerobic runs and Endurance development. 
                      Long run = 35% of weekly volume. Minimal lactate threshold work (4-6%). 
                      Uses HR zones: Recovery, General Aerobic, Endurance, Lactate Threshold, VO2max.
                    </p>
                  </div>
                )}
                {style === "pfitz_race" && (
                  <div>
                    <div className="heading-lg text-[14px] text-neutral-900 mb-2">Pfitzinger Race-Specific</div>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      More Lactate Threshold and VO2max work (12% of volume). Faster weekly ramp. 
                      From &quot;Advanced Marathoning&quot; race prep phases. 
                      Best for: experienced runners building toward a goal race.
                    </p>
                  </div>
                )}
                {style === "daniels_base" && (
                  <div>
                    <div className="heading-lg text-[14px] text-neutral-900 mb-2">Daniels Foundation Phase</div>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      From &quot;Daniels&apos; Running Formula&quot; — build aerobic base with E (Easy) pace runs and strides. 
                      Minimal quality work. Establishes the foundation for harder training phases. 
                      Uses VDOT paces: E (Easy), L (Long), M (Marathon), T (Threshold), I (Interval), R (Repetition).
                    </p>
                  </div>
                )}
                {style === "daniels_2q" && (
                  <div>
                    <div className="heading-lg text-[14px] text-neutral-900 mb-2">Daniels 2Q (Two Quality)</div>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      Two quality sessions per week alternating I and T workouts with E recovery between. 
                      Classic Daniels structure for race preparation. 
                      Quality sessions at I Pace and T Pace with R Pace strides.
                    </p>
                  </div>
                )}
                {style === "swap_base" && (
                  <div>
                    <div className="heading-lg text-[14px] text-neutral-900 mb-2">SWAP Base Building</div>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      12-week intermediate/advanced trail base building plan. Emphasizes hills fast, strides, 
                      progressive vert targets, and M-effort long runs. Prepares you for ultra-specific training.
                      Uses TrailRun workouts with built-in vert progressions (500 → 2000+ ft/week).
                    </p>
                  </div>
                )}
                {style === "higdon" && (
                  <div>
                    <div className="heading-lg text-[14px] text-neutral-900 mb-2">
                      Hal Higdon {raceType === "marathon" ? "Marathon" : "Half Marathon"}
                    </div>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      The most popular plans in running. The long run is the backbone: it builds every week
                      {raceType === "marathon"
                        ? " in 3-week cycles (two up, one step-back) to 20 miles, then a 3-week taper."
                        : ", with 5K and 10K tune-up races along the way and a 1-week taper."}{" "}
                      Easy days are conversational; &quot;pace&quot; days are your goal race pace.
                    </p>
                  </div>
                )}
                {style === "swap_50mi" && (
                  <div>
                    <div className="heading-lg text-[14px] text-neutral-900 mb-2">SWAP 50-Mile Ultra Plan</div>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      12-week intermediate/advanced plan for 50-mile trail ultras. Emphasizes mountain running, 
                      hill intervals, tempo runs embedded in long runs, and optional doubles. 
                      Includes Hill Strength work and flexible volume ranges. 
                      Week 8: 20-mile race simulation. Race ready in 12 weeks!
                    </p>
                  </div>
                )}
              </div>
              
              {/* Higdon level picker */}
              {style === "higdon" && (
                <div className="mt-4">
                  <label className="label-uppercase block mb-3">Program Level</label>
                  <div className="grid md:grid-cols-2 gap-2">
                    {higdonPrograms.map((p) => (
                      <button
                        key={p.level}
                        type="button"
                        onClick={() => setHigdonLevel(p.level)}
                        className={`p-3 border text-left transition-all ${
                          higdonLevel === p.level
                            ? "border-neutral-900 bg-neutral-50"
                            : "border-neutral-200 hover:border-neutral-400"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="heading-lg text-[13px]">{p.label}</span>
                          <span className="text-[10px] uppercase tracking-wide text-neutral-400">
                            {p.daysPerWeek} · {p.peakLongRun}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-500">{p.summary}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Not Sure Helper */}
              <div className="mt-4 px-3 bg-white border border-neutral-200">
                <details className="text-sm">
                  <summary className="py-3.5 heading-lg text-[12px] text-neutral-600 cursor-pointer uppercase tracking-wide">Not Sure?</summary>
                  <div className="pb-4 text-neutral-600 leading-relaxed grid md:grid-cols-3 gap-4">
                    <div>
                      <p className="mb-2"><strong className="text-neutral-900">New to structured training?</strong></p>
                      <p>Start with <strong>Pfitz</strong> — uses heart rate zones from your watch for flexible pacing.</p>
                    </div>
                    <div>
                      <p className="mb-2"><strong className="text-neutral-900">Know your VDOT?</strong></p>
                      <p>Try <strong>Daniels</strong> — precise pace-based training optimal for pace runners.</p>
                    </div>
                    <div>
                      <p className="mb-2"><strong className="text-neutral-900">Training for a 50-mile ultra?</strong></p>
                      <p><strong>SWAP</strong> is a 12-week plan with mountain focus, hill strength, and race simulation.</p>
                    </div>
                  </div>
                </details>
              </div>
            </section>

            <div className="divider" />

            {/* Race Date & Plan Duration */}
            <section>
              <div className="label-uppercase mb-6">{goal === "base_building" ? "Timeline" : "Schedule"}</div>
              
              <div className="mb-6">
                <label className="label-uppercase block mb-2">{goal === "base_building" ? "Start Date" : "Race Date"}</label>
                <DatePicker
                  value={raceDate}
                  onChange={(val) => { setRaceDate(val); clearError("raceDate"); }}
                  placeholder={goal === "base_building" ? "Select start date" : "Select race date"}
                  hasError={!!fieldErrors.raceDate}
                />
                <FieldError field="raceDate" />
              </div>
              
              {/* Plan Duration Options */}
              {raceDate && (
                <div className="p-4 bg-neutral-50 border border-neutral-200">
                  <label className="label-uppercase block mb-4">Plan Duration</label>
                  <div className="space-y-3">
                    {planOptions.map((option) => (
                      <label 
                        key={option.weeks} 
                        className={`flex items-start gap-3 p-3 border cursor-pointer transition-all ${
                          selectedPlanWeeks === option.weeks 
                            ? "border-neutral-900 bg-white" 
                            : "border-neutral-200 bg-transparent hover:border-neutral-400"
                        }`}
                      >
                        <input
                          type="radio"
                          name="planDuration"
                          value={option.weeks}
                          checked={selectedPlanWeeks === option.weeks}
                          onChange={() => setSelectedPlanWeeks(option.weeks)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <div className="flex items-baseline gap-2">
                            <span className="heading-lg text-[14px]">{option.label}</span>
                            <span className="text-xs text-neutral-500">{option.description}</span>
                          </div>
                          <div className="text-xs text-neutral-400 mt-1">{option.phases}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                  
                  {/* Calculated Dates */}
                  {(goal === "base_building" ? endDate : startDate) && (
                    <div className="mt-4 pt-4 border-t border-neutral-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-neutral-500">Training starts:</span>
                        <span className="heading-lg text-[14px]">{formatDisplayDate(startDate)}</span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-sm text-neutral-500">{goal === "base_building" ? "Training ends:" : "Race day:"}</span>
                        <span className="heading-lg text-[14px]">{formatDisplayDate(endDate)}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            <div className="divider" />

            {/* Training Setup */}
            <section>
              <div className="label-uppercase mb-6">Training Setup</div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-6 md:gap-6 mb-8 items-end">
                <div>
                  <label className="label-uppercase block mb-2">Unit</label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value as any)} className={selectClass}>
                    <option value="mi">Miles</option>
                    <option value="km">Kilometers</option>
                  </select>
                </div>
                <div>
                  <label className="label-uppercase block mb-2">
                    Peak Weekly Miles
                    {style === "swap_50mi" && <span className="block md:inline text-[10px] text-neutral-400 md:ml-2 font-normal normal-case tracking-normal">(Flexible: 18-101mi based on approach)</span>}
                    {style === "higdon" && <span className="block md:inline text-[10px] text-neutral-400 md:ml-2 font-normal normal-case tracking-normal">(Set by program level)</span>}
                  </label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={peak} 
                    onChange={(e) => { 
                      setPeak(e.target.value === "" ? "" : e.target.value.replace(/[^0-9]/g, "")); 
                      clearError("peak");
                    }} 
                    onBlur={(e) => setPeak(Number(e.target.value) || 60)}
                    disabled={isPrescribed}
                    className={`${fieldErrors.peak ? inputErrorClass : inputClass} ${isPrescribed ? "opacity-50 cursor-not-allowed" : ""}`} 
                  />
                  <FieldError field="peak" />
                </div>
                <div>
                  <label className="label-uppercase block mb-2">Approach</label>
                  <select value={aggressiveness} onChange={(e) => setAggressiveness(e.target.value)} className={selectClass}>
                    <option value="conservative">Conservative</option>
                    <option value="moderate">Moderate</option>
                    <option value="aggressive">Aggressive</option>
                  </select>
                </div>
                <div>
                  <label className="label-uppercase block mb-2">Long Run</label>
                  <select 
                    value={longRunDay} 
                    onChange={(e) => setLongRunDay(Number(e.target.value))} 
                    disabled={isPrescribed}
                    className={`${selectClass} ${isPrescribed ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {dayLabels.map((label, idx) => (<option key={label} value={idx}>{label}</option>))}
                  </select>
                </div>
              </div>

              {/* Rest Days */}
              <div className="mb-8">
                <label className="label-uppercase block mb-4">
                  Rest Days
                  {isPrescribed && <span className="text-[10px] text-neutral-400 ml-2 font-normal">(Prescribed in plan)</span>}
                </label>
                <div className="flex gap-1.5 sm:gap-2">
                  {dayLabels.map((label, idx) => {
                    const on = restDays.includes(idx);
                    const disabled = isPrescribed;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => !disabled && toggleRestDay(idx)}
                        disabled={disabled}
                        aria-label={label}
                        aria-pressed={on}
                        className={`flex-1 sm:flex-none sm:w-10 h-10 text-xs font-medium border transition-all ${
                          disabled
                            ? "bg-neutral-100 text-neutral-400 border-neutral-200 cursor-not-allowed"
                            : on
                            ? "bg-neutral-900 text-white border-neutral-900"
                            : "bg-white text-neutral-500 border-neutral-200 hover:border-neutral-400"
                        }`}
                      >
                        {label.charAt(0)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Trails */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => style !== "swap_50mi" && style !== "swap_base" && setPreferTrailsOnWeekend(!preferTrailsOnWeekend)}
                  disabled={isPrescribed || style === "swap_base"}
                  className={`relative shrink-0 w-10 h-5 rounded-full transition-colors before:absolute before:-inset-x-1 before:-inset-y-2.5 before:content-[''] ${
                    isPrescribed || style === "swap_base"
                      ? "bg-neutral-200 opacity-50 cursor-not-allowed" 
                      : preferTrailsOnWeekend ? "bg-neutral-900" : "bg-neutral-200"
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    isPrescribed || style === "swap_base" || !preferTrailsOnWeekend ? "translate-x-0.5" : "translate-x-5"
                  }`} />
                </button>
                <span className={`text-sm ${isPrescribed || style === "swap_base" ? "text-neutral-400" : "text-neutral-600"}`}>
                  Trail runs on weekends
                  {(isPrescribed || style === "swap_base") && <span className="text-[10px] ml-2">(Built into plan)</span>}
                </span>
              </div>

              {/* Strength Training */}
              <div className="mt-6 p-4 bg-neutral-50 border border-neutral-200">
                <div className={`flex items-center gap-3 ${includeStrength ? "mb-3" : ""}`}>
                  <button
                    type="button"
                    onClick={() => setIncludeStrength(!includeStrength)}
                    className={`relative shrink-0 w-10 h-5 rounded-full transition-colors before:absolute before:-inset-x-1 before:-inset-y-2.5 before:content-[''] ${
                      includeStrength ? "bg-neutral-900" : "bg-neutral-200"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      !includeStrength ? "translate-x-0.5" : "translate-x-5"
                    }`} />
                  </button>
                  <span className="text-sm text-neutral-600">
                    Include Strength Training
                  </span>
                </div>
                
                {includeStrength && (
                  <div className="pt-3 border-t border-neutral-200">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <label className="label-uppercase">Sessions per week</label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setStrengthDaysPerWeek(1)}
                          className={`h-10 md:h-auto px-4 md:px-3 md:py-1 text-xs border ${
                            strengthDaysPerWeek === 1
                              ? "bg-neutral-900 text-white border-neutral-900"
                              : "bg-white text-neutral-600 border-neutral-200"
                          }`}
                        >
                          1x
                        </button>
                        <button
                          type="button"
                          onClick={() => setStrengthDaysPerWeek(2)}
                          className={`h-10 md:h-auto px-4 md:px-3 md:py-1 text-xs border ${
                            strengthDaysPerWeek === 2
                              ? "bg-neutral-900 text-white border-neutral-900"
                              : "bg-white text-neutral-600 border-neutral-200"
                          }`}
                        >
                          2x
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-2">
                      PT-recommended runner routine: single-leg squats, RDL, calf raises, monster walks. ~25-30 min.
                    </p>
                  </div>
                )}
              </div>
            </section>

            <div className="divider" />

            {/* Intensity - Methodology Specific */}
            <section>
              <div className="label-uppercase mb-6">Intensity Targets</div>
              
              {/* Pfitz & SWAP: Max HR based */}
              {intensitySystem === "maxhr" && (
                <div className="p-4 bg-neutral-50 border border-neutral-200">
                  <div className="heading-lg text-[14px] text-neutral-900 mb-2">
                    {style.startsWith("pfitz_") ? "Pfitzinger Heart Rate Zones" : "SWAP Heart Rate Zones"}
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-4">
                    {style.startsWith("pfitz_") 
                      ? "Pfitzinger uses % of Max HR for all training zones. Enter your Max HR and zones are auto-calculated."
                      : "SWAP uses percentage of Max HR for intensity. Enter your Max HR to calculate your training zones."}
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6">
                    <label className="label-uppercase">Your Max Heart Rate</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="text"
                        inputMode="numeric"
                        value={maxHR}
                        onChange={(e) => { setMaxHR(e.target.value.replace(/[^0-9]/g, "")); clearError("maxHR"); }}
                        placeholder="185"
                        className={`h-10 w-20 border border-dashed ${fieldErrors.maxHR ? "border-red-400 bg-red-50" : "border-neutral-300 bg-white"} px-3 py-2 text-sm outline-none focus:border-neutral-900 text-center`}
                      />
                      <span className="text-sm text-neutral-600">bpm</span>
                    </div>
                    <span className="w-full md:w-auto text-xs text-neutral-400">(Don&apos;t know? 220 - your age is a rough estimate)</span>
                  </div>
                  
                  {pfitzZones && (
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-2 md:gap-3">
                      {[
                        { label: "Recovery", pct: pfitzZones.recovery.pct, bpm: pfitzZones.recovery.bpm },
                        { label: "Gen Aerobic", pct: pfitzZones.generalAerobic.pct, bpm: pfitzZones.generalAerobic.bpm },
                        { label: "Endurance", pct: pfitzZones.endurance.pct, bpm: pfitzZones.endurance.bpm },
                        { label: "LT", pct: pfitzZones.lactateThreshold.pct, bpm: pfitzZones.lactateThreshold.bpm },
                        { label: "VO2max", pct: pfitzZones.vo2max.pct, bpm: pfitzZones.vo2max.bpm },
                      ].map((z) => (
                        <div key={z.label} className="p-3 bg-white border border-neutral-200 text-center flex flex-col">
                          <div className="text-[10px] text-neutral-500 uppercase tracking-wide h-4 flex items-center justify-center">{z.label}</div>
                          <div className="heading-lg text-[14px] text-neutral-900 mt-1">{z.bpm}</div>
                          <div className="text-[10px] text-neutral-400">{z.pct}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {/* Daniels: VDOT based */}
              {intensitySystem === "vdot" && (
                <div className="p-4 bg-neutral-50 border border-neutral-200">
                  <div className="heading-lg text-[14px] text-neutral-900 mb-2">Jack Daniels&apos; VDOT System</div>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-4">
                    VDOT represents your current running fitness. Enter your score or calculate it from a recent race.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Direct VDOT entry */}
                    <div>
                      <label className="label-uppercase block mb-2">Enter VDOT directly</label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="text"
                          inputMode="numeric"
                          value={vdot}
                          onChange={(e) => { setVdot(e.target.value.replace(/[^0-9.]/g, "")); clearError("vdot"); }}
                          placeholder="45"
                          className={`h-10 w-20 border border-dashed ${fieldErrors.vdot ? "border-red-400 bg-red-50" : "border-neutral-300 bg-white"} px-3 py-2 text-sm outline-none focus:border-neutral-900 text-center`}
                        />
                        <span className="text-xs text-neutral-400">(30-85)</span>
                      </div>
                    </div>
                    
                    {/* Calculate from race */}
                    <div>
                      <label className="label-uppercase block mb-2">Or calculate from a recent race</label>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={raceDistanceForVdot}
                          onChange={(e) => setRaceDistanceForVdot(e.target.value)}
                          className="h-10 border border-neutral-200 px-2 py-2 text-sm outline-none"
                        >
                          <option value="5k">5K</option>
                          <option value="10k">10K</option>
                          <option value="half">Half Marathon</option>
                          <option value="marathon">Marathon</option>
                        </select>
                        <input 
                          type="text"
                          value={raceTimeForVdot}
                          onChange={(e) => setRaceTimeForVdot(e.target.value)}
                          placeholder="22:30"
                          className="h-10 w-24 border border-dashed border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const v = calculateVdotFromRace(raceDistanceForVdot, raceTimeForVdot);
                            if (v) setVdot(v);
                          }}
                          className="h-10 px-4 text-xs bg-neutral-900 text-white hover:bg-neutral-800"
                        >
                          Calculate
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {vdot && Number(vdot) >= 30 && Number(vdot) <= 85 && (
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-2 md:gap-3">
                      {[
                        { label: "Easy", pace: paceEasy },
                        { label: "Marathon", pace: paceMarathon },
                        { label: "Threshold", pace: paceThreshold },
                        { label: "Interval", pace: paceInterval },
                        { label: "Repetition", pace: paceRep },
                      ].map((z) => (
                        <div key={z.label} className="p-3 bg-white border border-neutral-200 text-center">
                          <div className="text-[10px] text-neutral-500 uppercase tracking-wide mb-1">{z.label}</div>
                          <div className="heading-lg text-[14px] text-neutral-900">{z.pace}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {/* Higdon: goal finish time → pace targets */}
              {intensitySystem === "goal" && (() => {
                const secs = parseGoalTime(goalTime);
                const raceKm = raceType === "marathon" ? 42.195 : 21.0975;
                const perUnit = unit === "mi" ? 1.609344 : 1;
                const fmt = (s: number) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
                const paceAt = (km: number) => secs ? fmt((secs * Math.pow(km / raceKm, 1.06) / km) * perUnit) : "—";
                return (
                  <div className="p-4 bg-neutral-50 border border-neutral-200">
                    <div className="heading-lg text-[14px] text-neutral-900 mb-2">Higdon Paces</div>
                    <p className="text-sm text-neutral-600 leading-relaxed mb-4">
                      Easy and long runs use 65-75% of max HR (from your Intervals.icu settings).
                      Enter a goal finish time to set exact race-pace, 10K and 5K targets; leave it blank to use heart rate for those too.
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6">
                      <label className="label-uppercase">Goal {raceType === "marathon" ? "Marathon" : "Half"} Time</label>
                      <input
                        type="text"
                        value={goalTime}
                        onChange={(e) => { setGoalTime(e.target.value.replace(/[^0-9:]/g, "")); clearError("goalTime"); }}
                        placeholder={raceType === "marathon" ? "3:45:00" : "1:59:00"}
                        className={`h-10 w-28 border border-dashed ${fieldErrors.goalTime ? "border-red-400 bg-red-50" : "border-neutral-300 bg-white"} px-3 py-2 text-sm outline-none focus:border-neutral-900 text-center`}
                      />
                      <span className="text-xs text-neutral-400">(optional)</span>
                    </div>
                    <FieldError field="goalTime" />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
                      {[
                        { label: "Easy / Long", value: "65-75%", sub: "max HR" },
                        { label: "Race Pace", value: paceAt(raceKm), sub: `/${unit}` },
                        { label: "10K Pace", value: paceAt(10), sub: `/${unit}` },
                        { label: "5K Pace", value: paceAt(5), sub: `/${unit}` },
                      ].map((z) => (
                        <div key={z.label} className="p-3 bg-white border border-neutral-200 text-center">
                          <div className="text-[10px] text-neutral-500 uppercase tracking-wide mb-1">{z.label}</div>
                          <div className="heading-lg text-[14px] text-neutral-900">{z.value}</div>
                          <div className="text-[10px] text-neutral-400">{z.sub}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* 80/20: LTHR based */}
              {intensitySystem === "lthr" && (
                <div className="p-4 bg-neutral-50 border border-neutral-200">
                  <div className="heading-lg text-[14px] text-neutral-900 mb-2">80/20 Running Zones (LTHR)</div>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-4">
                    80/20 uses Lactate Threshold Heart Rate (LTHR) as the anchor for all zones. 
                    This is roughly the HR you could sustain for a 1-hour all-out effort, or your average HR from a 30-minute time trial.
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6">
                    <label className="label-uppercase">Your LTHR</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="text"
                        inputMode="numeric"
                        value={lthr}
                        onChange={(e) => { setLthr(e.target.value.replace(/[^0-9]/g, "")); clearError("lthr"); }}
                        placeholder="175"
                        className={`h-10 w-20 border border-dashed ${fieldErrors.lthr ? "border-red-400 bg-red-50" : "border-neutral-300 bg-white"} px-3 py-2 text-sm outline-none focus:border-neutral-900 text-center`}
                      />
                      <span className="text-sm text-neutral-600">bpm</span>
                    </div>
                  </div>
                  
                  {eightyTwentyZones && (
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-2 md:gap-3">
                      {[
                        { label: "Zone 1", pct: eightyTwentyZones.zone1.pct, bpm: eightyTwentyZones.zone1.bpm },
                        { label: "Zone 2", pct: eightyTwentyZones.zone2.pct, bpm: eightyTwentyZones.zone2.bpm },
                        { label: "Zone 3", pct: eightyTwentyZones.zone3.pct, bpm: eightyTwentyZones.zone3.bpm },
                        { label: "Zone 4", pct: eightyTwentyZones.zone4.pct, bpm: eightyTwentyZones.zone4.bpm },
                        { label: "Zone 5", pct: eightyTwentyZones.zone5.pct, bpm: eightyTwentyZones.zone5.bpm },
                      ].map((z) => (
                        <div key={z.label} className="p-3 bg-white border border-neutral-200 text-center">
                          <div className="text-[10px] text-neutral-500 uppercase tracking-wide mb-1">{z.label}</div>
                          <div className="heading-lg text-[14px] text-neutral-900">{z.bpm}</div>
                          <div className="text-[10px] text-neutral-400">{z.pct}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Generate */}
            <div className="pt-4">
              <button
                type="button"
                onClick={generatePreview}
                disabled={busy !== null}
                className="heading-lg w-full py-4 text-[15px] bg-neutral-900 text-white hover:bg-neutral-800 transition-colors disabled:opacity-50"
              >
                {busy === "generate" ? "Generating..." : "Generate Run Plan"}
              </button>

              {error && (
                <div className="mt-4 py-3 px-4 bg-red-50 text-red-700 text-sm">
                  {error}
                </div>
              )}

              {plan && (
                <div className="mt-2 text-xs text-neutral-500" style={{ fontFamily: 'var(--font-mono)' }}>
                  {plan.weeks?.length} weeks • {plan.id?.slice(0, 8)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Calendar Preview */}
        {plan && (
          <>
          <section ref={calendarRef} className="mt-16 md:mt-20 scroll-mt-8">
            {/* Export Bar — stacked block on mobile, sticky single row on desktop */}
            <div
              ref={exportBarRef}
              style={{ top: stickyTops.bar }}
              className="bg-white border border-neutral-200 p-4 lg:sticky lg:z-50 lg:border-x-0 lg:border-t-0 lg:-mx-6 lg:px-6 lg:py-3">
              <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:gap-6">
                {/* Download */}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="label-uppercase w-full lg:w-auto">Download</span>
                    <button
                      type="button"
                      onClick={() => {
                        const days = plan.weeks.flatMap((w: any) => w.days || []);
                        const csv = "Date,Workout,Distance,Description\n" + days.map((d: any) => 
                          `${d.date},"${d.name || 'Rest'}",${d.distance || 0},"${(d.description || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`
                        ).join("\n");
                        const blob = new Blob([csv], { type: "text/csv" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = generateFilename("csv");
                        a.click();
                      }}
                      className="heading-lg flex-1 lg:flex-none h-10 lg:h-9 px-4 text-[12px] border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all"
                    >
                      CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const days = plan.weeks.flatMap((w: any) => w.days || []);
                        let ics = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Vertigo Sport//Training Plan//EN\n";
                        days.forEach((d: any) => {
                          const dateStr = d.date.replace(/-/g, "");
                          const name = d.name || "Rest";
                          const desc = (d.description || "").replace(/\n/g, "\\n");
                          ics += `BEGIN:VEVENT\nDTSTART;VALUE=DATE:${dateStr}\nDTEND;VALUE=DATE:${dateStr}\nSUMMARY:${name}\nDESCRIPTION:${desc}\nEND:VEVENT\n`;
                        });
                        ics += "END:VCALENDAR";
                        const blob = new Blob([ics], { type: "text/calendar" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = generateFilename("ics");
                        a.click();
                      }}
                      className="heading-lg flex-1 lg:flex-none h-10 lg:h-9 px-4 text-[12px] border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all"
                    >
                      Calendar (.ics)
                    </button>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-1">Import to Google Calendar, Apple Calendar, or Outlook</p>
                </div>

                <div className="h-px w-full bg-neutral-200 lg:h-10 lg:w-px" />

                {/* Intervals.icu Sync */}
                <div className="lg:flex-1 min-w-0">
                  <div className="flex flex-wrap lg:flex-nowrap items-center gap-2">
                    <span className="label-uppercase w-full lg:w-auto whitespace-nowrap">Build Plan on Intervals.icu</span>
                    <input
                      value={athleteId}
                      onChange={(e) => { setAthleteId(e.target.value); clearError("athleteId"); }}
                      placeholder="Athlete ID"
                      className={`h-10 lg:h-9 min-w-0 grow basis-[calc(50%-4px)] lg:grow-0 lg:basis-auto lg:w-28 text-[16px] lg:text-[12px] border border-dashed ${fieldErrors.athleteId ? "border-red-400 bg-red-50" : "border-neutral-300"} px-3 outline-none`}
                    />
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => { setApiKey(e.target.value); clearError("apiKey"); }}
                      placeholder="API Key"
                      className={`h-10 lg:h-9 min-w-0 grow basis-[calc(50%-4px)] lg:basis-auto lg:flex-1 lg:min-w-[100px] text-[16px] lg:text-[12px] border border-dashed ${fieldErrors.apiKey ? "border-red-400 bg-red-50" : "border-neutral-300"} px-3 outline-none`}
                    />
                    <button
                      type="button"
                      onClick={() => syncToIntervals("upsert")}
                      disabled={busy !== null}
                      className="heading-lg h-10 lg:h-9 grow basis-[calc(50%-4px)] lg:grow-0 lg:basis-auto px-4 text-[12px] border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all disabled:opacity-50"
                    >
                      {busy === "sync" ? "..." : "Sync"}
                    </button>
                    <button
                      type="button"
                      onClick={() => syncToIntervals("replace")}
                      disabled={busy !== null}
                      className="heading-lg h-10 lg:h-9 grow basis-[calc(50%-4px)] lg:grow-0 lg:basis-auto px-4 text-[12px] border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all disabled:opacity-50"
                    >
                      Replace
                    </button>
                    {syncResult && (
                      <span className="w-full lg:w-auto whitespace-nowrap text-green-600 text-[11px]">✓ {syncResult.createdCount} synced</span>
                    )}
                  </div>
                  {(fieldErrors.athleteId || fieldErrors.apiKey) && (
                    <p className="text-[11px] text-red-500 mt-1">Athlete ID and API Key are both required to sync.</p>
                  )}
                  <p className="text-[10px] text-neutral-400 mt-1">
                    Athlete ID is in your Intervals.icu URL (e.g. intervals.icu/athlete/<strong>i12345</strong>). API Key at <a href="https://intervals.icu/settings" target="_blank" rel="noopener noreferrer" className="underline">intervals.icu/settings</a> → Developer Settings.
                  </p>
                </div>
              </div>
            </div>

            <div className="heading-lg text-[18px] pt-8 pb-6">Protocol Schedule</div>

            {/* Week header - sticky below export bar (desktop grid only) */}
            <div style={{ top: stickyTops.week }} className="hidden lg:block sticky z-40 bg-white border-b border-neutral-200 -mx-6 px-6 py-2">
              <div className="grid grid-cols-8 gap-2">
                <div className="label-uppercase">Week</div>
                {dayLabels.map((d) => (
                  <div key={d} className="label-uppercase text-center">{d}</div>
                ))}
              </div>
            </div>

            {/* Weeks — desktop: 8-column grid */}
            <div className="hidden lg:block space-y-2">
              {plan.weeks.map((w: any) => (
                <div key={w.weekIndex} className="grid grid-cols-8 gap-2">
                  {/* Week label */}
                  <div className="border border-neutral-200 p-3">
                    <div className="heading-lg text-[15px] text-neutral-900">W{w.weekIndex}</div>
                    <div className="heading-lg text-[15px] text-neutral-400 mt-1">{w.targetDistance}{unit}</div>
                  </div>

                  {/* Days */}
                  {buildWeekCells(w).map((c) => {
                    if (c.kind === "rest") {
                      return (
                        <div key={c.key} className="border border-neutral-200 bg-neutral-100 p-3 min-h-[100px]">
                          <div className="text-[10px] text-neutral-400 mb-1" style={{ fontFamily: 'var(--font-mono)' }}>{c.dateStr}</div>
                          <div className="heading-lg text-[15px] text-neutral-900">Rest</div>
                        </div>
                      );
                    }
                    if (c.kind === "cross") {
                      return (
                        <div key={c.key} className="border border-neutral-200 bg-neutral-100 p-3 min-h-[100px]">
                          <div className="text-[10px] text-neutral-400 mb-1" style={{ fontFamily: 'var(--font-mono)' }}>{c.dateStr}</div>
                          <div className="heading-lg text-[15px]" style={{ color: '#0000ff' }}>Rest or Cross Train</div>
                        </div>
                      );
                    }
                    if (c.kind === "race") {
                      return (
                        <div
                          key={c.key}
                          className="border border-red-300 bg-red-50 p-3 min-h-[100px] h-full flex flex-col"
                        >
                          <div className="text-[10px] text-neutral-400 mb-1" style={{ fontFamily: 'var(--font-mono)' }}>{c.dateStr}</div>
                          <div className="heading-lg text-[15px] leading-tight text-red-600">
                            Race Day
                          </div>
                          {c.distance && (
                            <div className="heading-lg text-[15px] leading-tight text-red-600 mt-1">{c.distance}</div>
                          )}
                          {/* Message fills remaining space and centers */}
                          <div className="flex-1 flex items-center justify-center mt-2 p-2 bg-red-100 border border-red-300">
                            <div className="heading-lg text-[15px] leading-relaxed text-red-600 text-center">
                              GOOD LUCK<br />
                              HAVE FUN<br />
                              DON&apos;T DIE
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <div
                        key={c.key}
                        className="border border-neutral-200 p-3 min-h-[100px] flex flex-col gap-2"
                      >
                        <div className="text-[10px] text-neutral-400 mb-1" style={{ fontFamily: 'var(--font-mono)' }}>{c.dateStr}</div>
                        
                        {/* Primary workout box */}
                        <div className="flex-1">
                          <div className="heading-lg text-[15px] leading-tight text-neutral-900">
                            {c.name}
                          </div>
                          {c.distance && (
                            <div className="heading-lg text-[15px] text-neutral-900 mt-1">{c.distance}</div>
                          )}
                          {/* Notes revealed on yellow */}
                          {c.description && (
                            <div className="mt-2 p-2 bg-amber-50 border border-amber-200">
                              <pre className="text-[9px] text-amber-700 whitespace-pre-wrap break-words leading-relaxed" style={{ fontFamily: 'var(--font-mono)' }}>
                                {c.description}
                              </pre>
                            </div>
                          )}
                        </div>
                        
                        {/* Strength workout box (same amber/orange styling as run notes) */}
                        {c.strength !== undefined && (
                          <div className="mt-2 p-2 bg-amber-50 border border-amber-200">
                            <pre className="text-[9px] text-amber-700 whitespace-pre-wrap break-words leading-relaxed" style={{ fontFamily: 'var(--font-mono)' }}>
                              {c.strength}
                            </pre>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Weeks — mobile/tablet: each week is a block, days stacked as rows */}
            <div className="lg:hidden space-y-4">
              {plan.weeks.map((w: any) => {
                const cells = buildWeekCells(w);
                return (
                  <div key={w.weekIndex} className="border border-neutral-200">
                    <div className="flex items-center justify-between gap-3 px-4 py-3 bg-neutral-50 border-b border-neutral-200">
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="heading-lg text-[18px] text-neutral-900">W{w.weekIndex}</span>
                        <span className="font-mono text-[11px] text-neutral-400 truncate">
                          {cells[0]?.dateStr} → {cells[6]?.dateStr}
                        </span>
                      </div>
                      <span className="heading-lg text-[15px] text-neutral-500 shrink-0">{w.targetDistance}{unit}</span>
                    </div>
                    <div className="divide-y divide-neutral-200">
                      {cells.map((c) => {
                        const isRest = c.kind === "rest" || c.kind === "cross";
                        const isRace = c.kind === "race";
                        const notes = [c.description, c.strength].filter((n): n is string => !!n);
                        return (
                          <div
                            key={c.key}
                            className={`flex gap-3 px-4 py-3 ${isRest ? "bg-neutral-100" : isRace ? "bg-red-50" : "bg-white"}`}
                          >
                            <div className="w-11 shrink-0 pt-0.5">
                              <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-900">{c.dayLabel}</div>
                              <div className="font-mono text-[10px] text-neutral-400 mt-0.5">{c.dateStr}</div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-3">
                                <div
                                  className={`heading-lg text-[15px] ${isRace ? "text-red-600" : "text-neutral-900"}`}
                                  style={c.kind === "cross" ? { color: "#0000ff" } : undefined}
                                >
                                  {c.name}
                                </div>
                                {c.distance && (
                                  <div className={`heading-lg text-[15px] shrink-0 ${isRace ? "text-red-600" : "text-neutral-900"}`}>
                                    {c.distance}
                                  </div>
                                )}
                              </div>
                              {isRace && (
                                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-red-600 mt-1.5">
                                  Good luck · have fun · don&apos;t die
                                </div>
                              )}
                              {notes.length > 0 && (
                                <details className="group mt-1">
                                  <summary className="inline-flex h-10 items-center gap-2 cursor-pointer list-none font-mono text-[10px] uppercase tracking-[0.08em] text-amber-700 [&::-webkit-details-marker]:hidden">
                                    <span className="inline-block w-3 text-center text-[13px] leading-none transition-transform group-open:rotate-45">+</span>
                                    Notes
                                  </summary>
                                  <div className="space-y-2">
                                    {notes.map((n, i) => (
                                      <div key={i} className="p-2.5 bg-amber-50 border border-amber-200">
                                        <pre className="font-mono text-[11px] text-amber-700 whitespace-pre-wrap break-words leading-relaxed">
                                          {n}
                                        </pre>
                                      </div>
                                    ))}
                                  </div>
                                </details>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* BASE COMPLETE banner for base building plans */}
            {goal === "base_building" && (
              <div className="mt-4 p-6 bg-green-50 border border-green-400">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                  {/* Left column */}
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="heading-lg text-[18px] text-green-700">BASE COMPLETE</div>
                    <div className="heading-lg text-[15px] text-green-700 mt-2">CONGRATS</div>
                    <div className="heading-lg text-[15px] text-green-700">KEEP ON KEEPING ON</div>
                  </div>
                  {/* Right column */}
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="text-sm text-green-600">
                      Congratulations — you&apos;ve built a strong aerobic foundation at {peak}{unit}/week.
                    </div>
                    <div className="text-sm text-green-600 mt-2">
                      Next Steps: Take a recovery week (50% volume) then make a race plan!
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Mileage Progression Chart */}
          <section className="mt-12">
            <h3 className="heading-lg text-[18px] mb-6">Mileage Progression</h3>
            {(() => {
              // Calculate weekly totals from plan with phase info
              const planWeeks = plan.weeks || [];
              const weeklyTotals = planWeeks.map((week: any, idx: number) => {
                const days = week.days || [];
                const total = days.reduce((sum: number, d: any) => sum + (d.distance || 0), 0);
                return { 
                  week: `W${idx + 1}`, 
                  total: Math.round(total * 10) / 10, 
                  phase: week.phase || "build" 
                };
              });
              const maxMileage = Math.max(...weeklyTotals.map((w: { week: string; total: number; phase: string }) => w.total), 1);
              const chartHeight = 312;
              const numWeeks = weeklyTotals.length || 1;
              
              // Group consecutive weeks by phase for bracket display
              const phaseGroups: { phase: string; startIdx: number; endIdx: number; label: string }[] = [];
              const phaseLabels: Record<string, string> = {
                base: "BASE",
                build: "BUILD", 
                peak: "PEAK",
                taper: "TAPER",
                race: "RACE"
              };
              let currentPhase = "";
              let startIdx = 0;
              weeklyTotals.forEach((w: { week: string; total: number; phase: string }, idx: number) => {
                if (w.phase !== currentPhase) {
                  if (currentPhase) {
                    phaseGroups.push({ 
                      phase: currentPhase, 
                      startIdx, 
                      endIdx: idx - 1,
                      label: phaseLabels[currentPhase] || currentPhase.toUpperCase()
                    });
                  }
                  currentPhase = w.phase;
                  startIdx = idx;
                }
              });
              // Don't forget the last group
              if (currentPhase) {
                phaseGroups.push({ 
                  phase: currentPhase, 
                  startIdx, 
                  endIdx: weeklyTotals.length - 1,
                  label: phaseLabels[currentPhase] || currentPhase.toUpperCase()
                });
              }
              
              
              return (
                <div className="-mx-5 overflow-x-auto px-5 pt-5 -mt-5 md:mx-0 md:px-0 md:pt-0 md:mt-0 md:overflow-visible">
                <div className="w-full pl-6 md:pl-0" style={{ minWidth: numWeeks * 26 + 24 }}>
                  {/* Grid lines */}
                  <div className="relative border-l border-b border-neutral-200" style={{ height: chartHeight }}>
                    {/* Y-axis labels */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
                      <div 
                        key={i}
                        className="absolute left-0 w-full border-t border-neutral-100"
                        style={{ bottom: ratio * chartHeight }}
                      >
                        <span 
                          className="absolute -left-1 -translate-x-full text-[10px] text-neutral-400 -translate-y-1/2"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {Math.round(maxMileage * ratio)}
                        </span>
                      </div>
                    ))}
                    
                    {/* Bars */}
                    <div className="absolute inset-0 flex items-end px-0" style={{ gap: 5 }}>
                      {weeklyTotals.map((week: { week: string; total: number; phase: string }, idx: number) => {
                        const barHeight = (week.total / maxMileage) * chartHeight;
                        // Color bars by phase
                        const phaseStyles: Record<string, { bg: string; border?: string; hoverBg: string; dotColor: string }> = {
                          base: { bg: "bg-neutral-300", hoverBg: "group-hover:bg-neutral-900", dotColor: "bg-neutral-700" },
                          build: { bg: "bg-neutral-500", hoverBg: "group-hover:bg-neutral-900", dotColor: "bg-neutral-900" },
                          peak: { bg: "bg-neutral-700", hoverBg: "group-hover:bg-neutral-900", dotColor: "bg-neutral-900" },
                          taper: { bg: "bg-green-100", border: "border border-green-500", hoverBg: "group-hover:bg-green-200", dotColor: "bg-green-600" },
                          race: { bg: "bg-red-100", border: "border border-red-500", hoverBg: "group-hover:bg-red-200", dotColor: "bg-red-600" }
                        };
                        const style = phaseStyles[week.phase] || phaseStyles.build;
                        
                        return (
                          <div 
                            key={idx} 
                            className="flex-1 flex flex-col items-center group min-w-0"
                          >
                            {/* Mileage label */}
                            <span 
                              className="text-[10px] text-neutral-400 group-hover:text-neutral-900 mb-1 transition-colors"
                              style={{ fontFamily: 'var(--font-mono)' }}
                            >
                              {week.total}
                            </span>
                            {/* Bar with dot */}
                            <div className="relative w-full" style={{ height: barHeight }}>
                              {/* Persistent dot at top center (small) */}
                              <div 
                                className={`absolute -top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${style.dotColor} z-10`}
                              />
                              {/* Bar */}
                              <div 
                                className={`w-full h-full cursor-pointer ${style.bg} ${style.border || ''} ${style.hoverBg} transition-colors`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                  </div>
                  
                  {/* X-axis labels */}
                  <div className="flex" style={{ gap: 5 }}>
                    {weeklyTotals.map((week: { week: string; total: number; phase: string }, idx: number) => (
                      <div key={idx} className="flex-1 text-center">
                        <span 
                          className="text-[10px] text-neutral-400"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {week.week}
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Phase brackets with labels - one cell per week to match bar alignment */}
                  <div className="flex mt-2 relative" style={{ gap: 5 }}>
                    {weeklyTotals.map((week: { week: string; total: number; phase: string }, idx: number) => {
                      const group = phaseGroups.find(g => idx >= g.startIdx && idx <= g.endIdx);
                      if (!group) return <div key={idx} className="flex-1" />;
                      
                      const isFirst = idx === group.startIdx;
                      const isLast = idx === group.endIdx;
                      
                      const phaseColors: Record<string, { border: string; text: string }> = {
                        base: { border: "border-neutral-300", text: "text-neutral-400" },
                        build: { border: "border-neutral-500", text: "text-neutral-600" },
                        peak: { border: "border-neutral-700", text: "text-neutral-800" },
                        taper: { border: "border-green-500", text: "text-green-600" },
                        race: { border: "border-red-500", text: "text-red-600" }
                      };
                      const colors = phaseColors[group.phase] || { border: "border-neutral-400", text: "text-neutral-500" };
                      
                      // Calculate if this is the center of the group (for placing label)
                      const groupSpan = group.endIdx - group.startIdx + 1;
                      const isEvenSpan = groupSpan % 2 === 0;
                      // For odd: middle cell. For even: left-middle cell (we'll position at its right edge)
                      const centerIdx = group.startIdx + Math.floor((groupSpan - 1) / 2);
                      const isCenter = idx === centerIdx;
                      
                      return (
                        <div key={idx} className="flex-1 relative">
                          {/* Bracket segment: vertical edges on first/last, bottom line on all */}
                          <div className={`w-full h-2 ${colors.border} border-b ${isFirst ? 'border-l' : ''} ${isLast ? 'border-r' : ''}`} />
                          {/* Label - positioned at center of group */}
                          {isCenter && (
                            <div 
                              className="absolute top-2"
                              style={{ 
                                // For odd spans: center on this cell (left: 50%, translateX: -50%)
                                // For even spans: position at right edge + half gap (left: 100% + 2.5px, translateX: -50%)
                                left: isEvenSpan ? 'calc(100% + 2.5px)' : '50%',
                                transform: 'translateX(-50%)'
                              }}
                            >
                              <span 
                                className={`text-[10px] uppercase tracking-wide whitespace-nowrap ${colors.text}`}
                                style={{ fontFamily: 'var(--font-mono)' }}
                              >
                                {group.label}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {/* Spacer for labels */}
                  <div className="h-4" />
                  
                  <div className="text-center mt-4">
                    <span className="heading-lg text-[12px] text-neutral-400">
                      Total: {Math.round(weeklyTotals.reduce((sum: number, w: { week: string; total: number; phase: string }) => sum + w.total, 0))} {unit} over {weeklyTotals.length} weeks
                    </span>
                  </div>
                </div>
                </div>
              );
            })()}
          </section>
          </>
        )}

      </main>

      {/* Footer with Brand Banner */}
      <div className="relative mt-16 md:mt-24 h-[280px] md:h-[400px] w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/1.jpg')" }}
        />
      </div>

      <SiteFooter />
    </div>
  );
}
