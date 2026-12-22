import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import path from "node:path";
import { IntervalsClient } from "../intervals/client";
import { CoachDropbox } from "./dropbox";
import { getCoachEnv } from "./env";
import { makeIntervalsTools } from "./tools/intervals";
import { makeLiftsTools } from "./tools/lifts";
import { makeDocsTools } from "./tools/docs";
import { makeCalendarWriteTools } from "./writeTools/calendar";
import { makeProfileWriteTools } from "./writeTools/profile";
import { makeNotesWriteTools } from "./writeTools/notes";
import { makeWellnessWriteTools, WELLNESS_SCALES } from "./writeTools/wellness";
import { makeCronometerTools, makeCronometerClient } from "./tools/cronometer";
import { makePlanTools, COACH_PLAN_METHODS } from "./tools/plans";
import { writeAuditEntry } from "./auditLog";
import { getStarted } from "./tools/getStarted";

export const ALL_TOOL_NAMES = [
  "get_started",
  "get_recent_activities",
  "get_activity_detail",
  "get_wellness",
  "get_fitness_form",
  "get_planned_workouts",
  "get_athlete_zones",
  "search_activities",
  "get_activity_raw",
  "get_activity_streams",
  "get_best_efforts",
  "get_training_summary",
  "get_gear",
  "list_plan_options",
  "generate_training_plan",
  "propose_sync_plan",
  "get_recent_lifts",
  "get_pr_history",
  "get_program_summary",
  "get_athlete_profile",
  "list_methodologies",
  "get_methodology",
  "get_runner_strength_protocol",
  "get_intervals_syntax",
  "list_skills",
  "get_skill",
  "propose_create_workout",
  "propose_update_workout",
  "propose_delete_workout",
  "propose_replace_week",
  "propose_update_athlete_profile",
  "append_session_note",
  "propose_update_activity",
  "propose_match_activity",
  "create_note",
  "log_wellness",
  "delete_note",
  "get_food_log",
  "get_daily_nutrition",
  "get_micronutrients",
  "search_foods",
  "add_food_entry",
  "remove_food_entry",
] as const;

export function listAllToolNames(): string[] {
  return [...ALL_TOOL_NAMES];
}

function knowledgeRoot(): string {
  return path.join(process.cwd(), "knowledge");
}

const text = (s: string) => ({ content: [{ type: "text" as const, text: s }] });

/** Tools that need Brian's Dropbox / Cronometer — never exposed to guest connections. */
export const OWNER_ONLY_TOOL_NAMES = new Set<string>([
  "get_recent_lifts",
  "get_pr_history",
  "get_program_summary",
  "get_athlete_profile",
  "propose_update_athlete_profile",
  "append_session_note",
  "get_food_log",
  "get_daily_nutrition",
  "get_micronutrients",
  "search_foods",
  "add_food_entry",
  "remove_food_entry",
]);

export function listGuestToolNames(): string[] {
  return ALL_TOOL_NAMES.filter((n) => !OWNER_ONLY_TOOL_NAMES.has(n));
}

export type GuestConnection = { apiKey: string; athleteId: string };

/**
 * Owner mode (no `guest`): Brian's env-configured intervals.icu + Dropbox + Cronometer.
 * Guest mode: a friend's own intervals.icu credentials; intervals + knowledge tools only.
 */
export function registerCoachTools(server: McpServer, opts: { guest?: GuestConnection } = {}): void {
  const guest = opts.guest ?? null;
  const env = guest ? null : getCoachEnv();
  const athleteId = guest ? guest.athleteId : env!.intervalsAthleteId;
  const intervalsClient = new IntervalsClient(guest ? guest.apiKey : env!.intervalsApiKey);
  const dbx = env ? new CoachDropbox(env) : null;

  // Skip owner-only tools on guest connections.
  const register = ((name: string, config: unknown, cb: unknown) => {
    if (guest && OWNER_ONLY_TOOL_NAMES.has(name)) return undefined;
    return (server.registerTool as (n: string, c: unknown, f: unknown) => unknown).call(server, name, config, cb);
  }) as typeof server.registerTool;

  const intervals = makeIntervalsTools({ client: intervalsClient, athleteId });
  const lifts = dbx ? makeLiftsTools({ dbx }) : null;
  const docs = makeDocsTools({ dbx, knowledgeRoot: knowledgeRoot() });
  const calendar = makeCalendarWriteTools({ client: intervalsClient, dbx, athleteId });
  const profile = dbx ? makeProfileWriteTools({ dbx }) : null;
  const notes = makeNotesWriteTools({ dbx, client: intervalsClient, athleteId });
  const wellnessWrite = makeWellnessWriteTools({ client: intervalsClient, dbx, athleteId });
  const plans = makePlanTools({ client: intervalsClient, athleteId });

  const crono = env && dbx && env.cronometerUsername && env.cronometerPassword
    ? makeCronometerTools({
        client: makeCronometerClient({
          username: env.cronometerUsername,
          password: env.cronometerPassword,
          dbx,
          coachRoot: env.coachRoot,
        }),
      })
    : null;

  // ===== Read tools =====

  register(
    "get_started",
    {
      description:
        "Overview of everything VertigoMCP can do: the data it reads, what it can change, every training plan it can build (Hal Higdon half/full levels, Pfitzinger, SWAP), the methodology library, coaching routines, and example prompts. Call at the start of every conversation (format 'brief' for the opener) and when the user asks what you can help with, which plans you know, or how to start (format 'full').",
      inputSchema: { format: z.enum(["brief", "full"]).optional().describe("brief = 7-bullet opener rundown; full (default) = everything") },
    },
    async (args) =>
      text(
        await getStarted({
          guest: Boolean(guest),
          format: args?.format ?? "full",
          hasNutrition: Boolean(crono),
          listSkills: () => docs.listSkills(),
          listMethodologies: () => docs.listMethodologies(),
        })
      )
  );

  register(
    "get_recent_activities",
    {
      description:
        "Activities from the last N days (default 14), or any date range via start_date/end_date (no limit on how far back). Activities imported from Strava can't be read through the API; they're listed under strava_only. Per activity: date/time, type, distance (mi+km), moving/elapsed time, pace & GAP per mi, HR avg/max, cadence, TSS, HR load, pace load, TRIMP, intensity, RPE, feel, decoupling, efficiency factor, calories, CTL/ATL at the time, interval summary, tags, race flag, notes. Use get_activity_detail for zones + laps.",
      inputSchema: {
        days: z.number().int().min(1).max(3650).optional(),
        start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      },
    },
    async (args) => text(JSON.stringify(await intervals.listActivities(args ?? {})))
  );

  register(
    "get_activity_detail",
    {
      description:
        "Deep dive on one activity: everything in get_recent_activities plus labeled time-in-zone minutes (HR, pace, GAP, power — using the athlete's zone names), HR recovery, running dynamics (stance time, vertical oscillation/ratio, stride), weather, elevation, power metrics, gear, device, and the lap/interval breakdown (pace, GAP, HR, cadence, gradient, zone per interval).",
      inputSchema: {
        activity_id: z.string(),
        include_intervals: z.boolean().optional().describe("Include lap/interval breakdown (default true)."),
      },
    },
    async (args) => text(JSON.stringify(await intervals.getActivityDetail(args)))
  );

  register(
    "get_activity_raw",
    {
      description:
        "Every field intervals.icu stores for an activity (~185 raw fields, nulls dropped, raw units: meters, m/s, seconds). Use only when get_activity_detail lacks something.",
      inputSchema: { activity_id: z.string() },
    },
    async (args) => text(JSON.stringify(await intervals.getActivityRaw(args)))
  );

  register(
    "get_activity_streams",
    {
      description:
        "Downsampled time-series for an activity (HR, pace, cadence, altitude, distance over time) — for HR drift, pacing, and fade analysis. Common stream types: time, distance, heartrate, velocity_smooth, cadence, altitude, watts, grade_smooth, temp.",
      inputSchema: {
        activity_id: z.string(),
        types: z.array(z.string()).optional(),
        max_points: z.number().int().min(10).max(1000).optional().describe("Default 150."),
      },
    },
    async (args) => text(JSON.stringify(await intervals.getActivityStreams(args)))
  );

  register(
    "get_wellness",
    {
      description:
        "Wellness records for the last N days (default 30): sleep_h, sleep_score, hrv, rhr, weight_kg, mood, fatigue, soreness, vo2max, plus every other field present (e.g. sleep_quality, avg_sleeping_hr, readiness, stress, motivation, injury, steps, sp_o2, respiration, hrv_sdnn, body_fat, kcal_consumed, comments, ctl/atl). Subjective 1–4 scales: 1 = best (low fatigue/soreness/stress, great mood/sleep quality, high motivation, no injury).",
      inputSchema: { days: z.number().int().min(1).max(365).optional() },
    },
    async (args) => text(JSON.stringify(await intervals.getWellness(args ?? {})))
  );

  register(
    "get_fitness_form",
    {
      description:
        "Latest CTL/ATL/TSB and ramp rate, plus a fitness/fatigue/form series for the last N days (default 90, up to 10 years). Daily points up to 180 days; weekly points beyond that.",
      inputSchema: { days: z.number().int().min(7).max(3650).optional() },
    },
    async (args) => text(JSON.stringify(await intervals.getFitnessForm(args ?? {})))
  );

  register(
    "get_planned_workouts",
    {
      description:
        "Calendar events. Defaults to the next N days (days_ahead, default 14) from today; pass start_date/end_date for any range (past or future). Returns id, date/time, category, name, type, description, planned duration/distance/load/intensity, tags, color, and paired_activity_id (set when a completed activity matched it). Filter with categories e.g. ['WORKOUT'], ['NOTE'], ['RACE_A','RACE_B','RACE_C'].",
      inputSchema: {
        days_ahead: z.number().int().min(1).max(365).optional(),
        start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        categories: z.array(z.string()).optional(),
      },
    },
    async (args) => text(JSON.stringify(await intervals.getPlannedWorkouts(args ?? {})))
  );

  register(
    "get_athlete_zones",
    {
      description:
        "Athlete thresholds and zone tables from intervals.icu: LTHR, max HR, resting HR, weight, threshold pace, FTP. `running` has readable HR zones (name + bpm range), pace zones (name + pace range per mile) and power zones; `sports` has the same for every sport (Ride, Swim, Other).",
    },
    async () => text(JSON.stringify(await intervals.getAthleteZones()))
  );

  register(
    "get_best_efforts",
    {
      description:
        "Best efforts from intervals.icu curves: fastest times for key distances (400m … marathon) with activity IDs, critical speed (CS/D') model, best sustained HR for 1–120 min, and power bests if any.",
      inputSchema: {
        sport: z.string().optional().describe("Default 'Run'. E.g. Run, Ride, Swim."),
        period: z
          .string()
          .optional()
          .describe("Default '90d'. Examples: '42d', '90d', '1y', 's0' (this season), 'all', or 'r.2026-01-01.2026-06-30'."),
      },
    },
    async (args) => text(JSON.stringify(await intervals.getBestEfforts(args ?? {})))
  );

  register(
    "get_training_summary",
    {
      description:
        "Weekly totals for the last N weeks (default 8): count, hours, distance, elevation, load, sRPE, CTL/ATL/TSB, ramp rate, time in zones, and a per-sport breakdown.",
      inputSchema: { weeks: z.number().int().min(1).max(104).optional() },
    },
    async (args) => text(JSON.stringify(await intervals.getTrainingSummary(args ?? {})))
  );

  register(
    "get_gear",
    {
      description: "Shoes and other gear with mileage, hours, activity count, and reminders.",
      inputSchema: { include_retired: z.boolean().optional() },
    },
    async (args) => text(JSON.stringify(await intervals.getGear(args ?? {})))
  );

  register(
    "list_plan_options",
    {
      description:
        "Training plan methodologies VertigoMCP can generate (Hal Higdon half/full with all levels, Pfitzinger race + base, SWAP ultra) and the inputs each needs. Call before generate_training_plan.",
    },
    async () => text(JSON.stringify(plans.listPlanOptions()))
  );

  register(
    "generate_training_plan",
    {
      description:
        "Build a full training plan with the Vertigo plan engine (read-only preview, nothing is written). Returns every week and workout. Set include_descriptions=true to see the exact intervals.icu workout text. Follow the build-training-plan skill: confirm methodology/level/race date with the athlete, preview, then propose_sync_plan.",
      inputSchema: {
        methodology: z.enum(COACH_PLAN_METHODS),
        race_type: z.enum(["5k", "10k", "half_marathon", "marathon", "ultra_50k", "ultra_50mi"]),
        race_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Race day. Required for race plans."),
        start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Base plans (pfitz_base, swap_base): first day."),
        level: z.enum(["novice_1", "novice_2", "intermediate_1", "intermediate_2", "advanced", "advanced_1", "advanced_2"]).optional().describe("Higdon level. Half: novice_1, novice_2, intermediate_1, intermediate_2, advanced. Full: novice_1, novice_2, intermediate_1, intermediate_2, advanced_1, advanced_2."),
        goal_time: z.string().regex(/^\d{1,2}:\d{2}(:\d{2})?$/).optional().describe("Higdon: goal finish time h:mm:ss → race/10K/5K pace targets. Omit to use HR."),
        weeks: z.number().int().min(6).max(24).optional().describe("pfitz_race only; others are fixed length."),
        unit: z.enum(["mi", "km"]).optional(),
        peak_weekly_distance: z.number().min(10).max(150).optional().describe("pfitz_race only."),
        max_hr: z.number().int().min(120).max(220).optional().describe("Defaults to the athlete's intervals.icu running max HR."),
        include_strength: z.boolean().optional(),
        include_descriptions: z.boolean().optional(),
      },
    },
    async (args) => text(JSON.stringify(await plans.generateTrainingPlan(args)))
  );

  register(
    "propose_sync_plan",
    {
      description:
        "Write a generated training plan to the athlete's intervals.icu calendar (same inputs as generate_training_plan). REQUIRES explicit user confirmation in chat first — show the date range and weekly outline. mode 'upsert' (default) skips workouts already synced from this plan; 'replace' recreates them. Never touches other calendar events.",
      inputSchema: {
        methodology: z.enum(COACH_PLAN_METHODS),
        race_type: z.enum(["5k", "10k", "half_marathon", "marathon", "ultra_50k", "ultra_50mi"]),
        race_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Race day. Required for race plans."),
        start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Base plans (pfitz_base, swap_base): first day."),
        level: z.enum(["novice_1", "novice_2", "intermediate_1", "intermediate_2", "advanced", "advanced_1", "advanced_2"]).optional().describe("Higdon level. Half: novice_1, novice_2, intermediate_1, intermediate_2, advanced. Full: novice_1, novice_2, intermediate_1, intermediate_2, advanced_1, advanced_2."),
        goal_time: z.string().regex(/^\d{1,2}:\d{2}(:\d{2})?$/).optional().describe("Higdon: goal finish time h:mm:ss → race/10K/5K pace targets. Omit to use HR."),
        weeks: z.number().int().min(6).max(24).optional().describe("pfitz_race only; others are fixed length."),
        unit: z.enum(["mi", "km"]).optional(),
        peak_weekly_distance: z.number().min(10).max(150).optional().describe("pfitz_race only."),
        max_hr: z.number().int().min(120).max(220).optional().describe("Defaults to the athlete's intervals.icu running max HR."),
        include_strength: z.boolean().optional(),
        mode: z.enum(["upsert", "replace"]).optional(),
        include_past: z.boolean().optional().describe("Also write workouts dated before today (default false)."),
        start_time_local: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional(),
      },
      annotations: { destructiveHint: true },
    },
    async (args) => {
      const ts = new Date().toISOString();
      try {
        const result = await plans.proposeSyncPlan(args);
        await writeAuditEntry(dbx, { ts, tool: "propose_sync_plan", args: { ...args, result }, result: "ok" });
        return text(JSON.stringify(result));
      } catch (err) {
        const msg = (err as Error).message ?? String(err);
        await writeAuditEntry(dbx, { ts, tool: "propose_sync_plan", args, result: "error", error: msg });
        throw err;
      }
    }
  );

  register(
    "search_activities",
    {
      description:
        "Search activities by name/description/tag text. Defaults to the past 365 days; set days (up to 3650) or start_date/end_date to search further back. Returns up to `limit` matches (default 10).",
      inputSchema: {
        query: z.string(),
        limit: z.number().int().min(1).max(50).optional(),
        days: z.number().int().min(1).max(3650).optional(),
        start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      },
    },
    async (args) => text(JSON.stringify(await intervals.searchActivities(args)))
  );

  register(
    "get_recent_lifts",
    {
      description: "Lifting sessions from the Stronglifts CSV(s) in Dropbox /Coach/lifting/, last N days (default 30).",
      inputSchema: { days: z.number().int().min(1).max(365).optional() },
    },
    async (args) => text(JSON.stringify(await lifts!.getRecentLifts(args ?? {})))
  );

  register(
    "get_pr_history",
    {
      description: "All-time max, current working weight, estimated 1RM (Epley), and per-session history for an exercise.",
      inputSchema: { exercise: z.string() },
    },
    async (args) => text(JSON.stringify(await lifts!.getPrHistory(args)))
  );

  register(
    "get_program_summary",
    { description: "Lifting program summary: program_name, last_session_date, session_count_30d, unique_dates_30d." },
    async () => text(JSON.stringify(await lifts!.getProgramSummary()))
  );

  register(
    "get_athlete_profile",
    { description: "Full markdown of Brian's current athlete profile (from Dropbox /Coach/profile.md). CALL AT START OF EVERY CONVERSATION." },
    async () => text(await docs.getAthleteProfile())
  );

  register(
    "list_methodologies",
    { description: "Names + summaries of available training methodology docs." },
    async () => text(JSON.stringify(await docs.listMethodologies()))
  );

  register(
    "get_methodology",
    {
      description: "Full markdown of a methodology doc by name (e.g. 'PFITZ', 'PFITZ-BASE-60').",
      inputSchema: { name: z.string().regex(/^[\w\-]+$/, "alphanumeric, hyphen, underscore only") },
    },
    async (args) => text(await docs.getMethodology(args))
  );

  register(
    "get_runner_strength_protocol",
    { description: "Runner-specific strength training protocol." },
    async () => text(await docs.getRunnerStrengthProtocol())
  );

  register(
    "get_intervals_syntax",
    { description: "intervals.icu workout description syntax — required reading before writing workouts." },
    async () => text(await docs.getIntervalsSyntax())
  );

  register(
    "list_skills",
    { description: "Names + summaries of available coach skills (procedures)." },
    async () => text(JSON.stringify(await docs.listSkills()))
  );

  register(
    "get_skill",
    { description: "Full markdown of a skill by name.", inputSchema: { name: z.string().regex(/^[\w\-]+$/, "alphanumeric, hyphen, underscore only") } },
    async (args) => text(await docs.getSkill(args))
  );

  // ===== Write tools (destructive — must be confirmed in chat per persona) =====

  register(
    "propose_create_workout",
    {
      description: "Create a planned workout on intervals.icu. REQUIRES explicit user confirmation in chat first.",
      inputSchema: {
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        name: z.string(),
        type: z.string().optional(),
        description: z.string(),
        time_local: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional(),
        tags: z.array(z.string()).optional(),
        color: z.string().optional().describe("Hex (e.g. '#FFA500') or CSS color name. Sets the calendar event color in intervals.icu."),
      },
      annotations: { destructiveHint: true },
    },
    async (args) => text(JSON.stringify(await calendar.propose_create_workout(args)))
  );

  register(
    "propose_update_workout",
    {
      description: "Modify a planned workout. REQUIRES explicit user confirmation in chat first.",
      inputSchema: {
        event_id: z.number().int(),
        fields_to_change: z.object({
          name: z.string().optional(),
          description: z.string().optional(),
          type: z.string().optional(),
          tags: z.array(z.string()).optional(),
          color: z.string().optional().describe("Hex (e.g. '#FFA500') or CSS color name."),
        }),
      },
      annotations: { destructiveHint: true },
    },
    async (args) => text(JSON.stringify(await calendar.propose_update_workout(args)))
  );

  register(
    "propose_delete_workout",
    {
      description: "Delete a planned workout. REQUIRES explicit user confirmation in chat first.",
      inputSchema: { event_id: z.number().int() },
      annotations: { destructiveHint: true },
    },
    async (args) => text(JSON.stringify(await calendar.propose_delete_workout(args)))
  );

  register(
    "propose_replace_week",
    {
      description: "Rewrite a week's RUNS: deletes the planned run workouts (Run/TrailRun/VirtualRun) in the 7-day window starting at week_start_date, then creates `workouts`. Climbs, strength, supplements, other workout types, notes and races are NOT touched — don't re-send them. Only pass replace_types (other workout types to remove) or replace_all when the athlete explicitly asks to remove those too. Each workout can carry tags. REQUIRES explicit user confirmation in chat first.",
      inputSchema: {
        week_start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        workouts: z.array(
          z.object({
            date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            name: z.string(),
            type: z.string().optional(),
            description: z.string(),
            time_local: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional(),
            color: z.string().optional(),
            tags: z.array(z.string()).optional(),
          })
        ).min(1, "must include at least one workout").max(14, "at most 14 workouts per week (2/day)"),
        replace_types: z
          .array(z.string())
          .optional()
          .describe("Workout types to delete instead of the default runs, e.g. ['Run','WeightTraining']. Only when the athlete explicitly asks."),
        replace_all: z.boolean().optional().describe("Delete every planned workout in the week (climbs, strength, supplements too). Only when the athlete explicitly asks."),
      },
      annotations: { destructiveHint: true },
    },
    async (args) => text(JSON.stringify(await calendar.propose_replace_week(args)))
  );

  register(
    "propose_update_athlete_profile",
    {
      description: "Update Dropbox /Coach/profile.md. Either patch one section by title or replace the whole markdown. REQUIRES explicit user confirmation in chat first.",
      inputSchema: {
        section: z.string().optional(),
        new_content: z.string().optional(),
        full_markdown: z.string().optional(),
      },
      annotations: { destructiveHint: true },
    },
    async (args) => {
      const hasFull = args.full_markdown !== undefined;
      const hasSection = args.section !== undefined && args.new_content !== undefined;
      if (!hasFull && !hasSection) {
        throw new Error("propose_update_athlete_profile requires either {section, new_content} or {full_markdown}");
      }
      if (hasFull && hasSection) {
        throw new Error("propose_update_athlete_profile cannot accept both {section, new_content} and {full_markdown}; pick one");
      }
      if (hasFull) {
        return text(JSON.stringify(await profile!.propose_update_athlete_profile({ full_markdown: args.full_markdown! })));
      }
      return text(JSON.stringify(await profile!.propose_update_athlete_profile({ section: args.section!, new_content: args.new_content! })));
    }
  );

  register(
    "append_session_note",
    {
      description: "Append a timestamped journal entry to /Coach/data/session-notes/{date}.md. NOT confirmation-gated — append freely.",
      inputSchema: {
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        text: z.string(),
        tags: z.array(z.string()).optional(),
      },
    },
    async (args) => text(JSON.stringify(await notes.append_session_note(args)))
  );

  register(
    "create_note",
    {
      description: "Create a free-text note on the intervals.icu calendar. NOT confirmation-gated — write freely.",
      inputSchema: {
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        name: z.string(),
        description: z.string(),
      },
    },
    async (args) => text(JSON.stringify(await notes.create_note(args)))
  );

  register(
    "log_wellness",
    {
      description:
        "Log how the athlete feels on a given day to intervals.icu wellness: soreness, fatigue, stress, mood, motivation, injury, sleep quality, weight, body fat, and a comment. Only the fields passed are changed (HRV/RHR/sleep from the watch are untouched). Comments append to any existing comment unless replace_comment=true. Logged values can be overwritten later but NOT cleared via the API, so double-check the date. NOT confirmation-gated — log when the athlete reports how he feels. Returns before/after.",
      inputSchema: {
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        soreness: z.enum(WELLNESS_SCALES.soreness).optional(),
        fatigue: z.enum(WELLNESS_SCALES.fatigue).optional(),
        stress: z.enum(WELLNESS_SCALES.stress).optional(),
        mood: z.enum(WELLNESS_SCALES.mood).optional(),
        motivation: z.enum(WELLNESS_SCALES.motivation).optional(),
        injury: z.enum(WELLNESS_SCALES.injury).optional(),
        sleep_quality: z.enum(WELLNESS_SCALES.sleep_quality).optional(),
        weight_kg: z.number().min(30).max(200).optional(),
        weight_lb: z.number().min(66).max(440).optional(),
        body_fat_pct: z.number().min(2).max(60).optional(),
        comment: z.string().max(2000).optional(),
        replace_comment: z.boolean().optional(),
      },
    },
    async (args) => text(JSON.stringify(await wellnessWrite.log_wellness(args)))
  );

  register(
    "delete_note",
    {
      description: "Delete a note (or any calendar event) from intervals.icu by event ID. NOT confirmation-gated.",
      inputSchema: {
        event_id: z.number().int(),
      },
      annotations: { destructiveHint: true },
    },
    async (args) => text(JSON.stringify(await notes.delete_note(args)))
  );

  // ===== Cronometer nutrition tools (only registered when creds are set) =====

  if (crono) {
    register(
      "get_food_log",
      {
        description: "Detailed food log from Cronometer: every food entry with macros and micros. Defaults to last 7 days.",
        inputSchema: {
          start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
          end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        },
      },
      async (args) => text(JSON.stringify(await crono.get_food_log(args)))
    );

    register(
      "get_daily_nutrition",
      {
        description: "Daily macro totals from Cronometer (calories, protein, carbs, fat, fiber). Defaults to last 7 days.",
        inputSchema: {
          start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
          end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        },
      },
      async (args) => text(JSON.stringify(await crono.get_daily_nutrition(args)))
    );

    register(
      "get_micronutrients",
      {
        description: "Detailed micronutrient breakdown from Cronometer (vitamins, minerals) with period averages. Defaults to last 7 days.",
        inputSchema: {
          start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
          end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        },
      },
      async (args) => text(JSON.stringify(await crono.get_micronutrients(args)))
    );

    register(
      "search_foods",
      {
        description: "Search Cronometer's food database. Returns food_id, food_source_id, and measure info needed for add_food_entry.",
        inputSchema: { query: z.string() },
      },
      async (args) => text(JSON.stringify(await crono.search_foods(args)))
    );

    register(
      "add_food_entry",
      {
        description: "Add a food entry to the Cronometer diary. Use search_foods first to get food_id and food_source_id.",
        inputSchema: {
          food_id: z.number().int(),
          food_source_id: z.number().int(),
          weight_grams: z.number(),
          date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          measure_id: z.number().int().optional().describe("Pass 0 or omit to use universal gram-based measure."),
          quantity: z.number().optional(),
          diary_group: z.enum(["Breakfast", "Lunch", "Dinner", "Snacks"]).optional(),
        },
        annotations: { destructiveHint: true },
      },
      async (args) => text(JSON.stringify(await crono.add_food_entry(args)))
    );

    register(
      "remove_food_entry",
      {
        description: "Remove a food entry from the Cronometer diary by serving_id (returned by add_food_entry).",
        inputSchema: { serving_id: z.string() },
        annotations: { destructiveHint: true },
      },
      async (args) => text(JSON.stringify(await crono.remove_food_entry(args)))
    );
  }

  register(
    "propose_match_activity",
    {
      description:
        "Match a completed activity to its planned workout on intervals.icu (marks the plan done). Unmatched planned workouts keep counting toward that day's load, inflating fatigue and making form look worse. Omit event_id to auto-pick the day's single unmatched planned workout of the same type; if several qualify, returns candidates to choose from. Spot candidates via get_planned_workouts (paired_activity_id null) vs get_recent_activities (paired_event_id null). REQUIRES explicit user confirmation in chat first.",
      inputSchema: {
        activity_id: z.string(),
        event_id: z.number().int().optional(),
      },
      annotations: { destructiveHint: true },
    },
    async (args) => text(JSON.stringify(await calendar.propose_match_activity(args)))
  );

  register(
    "propose_update_activity",
    {
      description: "Edit a completed activity on intervals.icu (name/description/type/color). Changes push back to Strava if configured. REQUIRES explicit user confirmation in chat first.",
      inputSchema: {
        activity_id: z.string(),
        fields_to_change: z.object({
          name: z.string().optional(),
          description: z.string().optional(),
          type: z.string().optional(),
          color: z.string().optional().describe("Hex (e.g. '#FFA500') or CSS color name."),
        }),
      },
      annotations: { destructiveHint: true },
    },
    async (args) => text(JSON.stringify(await calendar.propose_update_activity(args)))
  );
}
