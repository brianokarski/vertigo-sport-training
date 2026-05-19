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
import { makeCronometerTools, makeCronometerClient } from "./tools/cronometer";

export const ALL_TOOL_NAMES = [
  "get_recent_activities",
  "get_activity_detail",
  "get_wellness",
  "get_fitness_form",
  "get_planned_workouts",
  "get_athlete_zones",
  "search_activities",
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
  "create_note",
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

export function registerCoachTools(server: McpServer): void {
  const env = getCoachEnv();
  const intervalsClient = new IntervalsClient(env.intervalsApiKey);
  const dbx = new CoachDropbox(env);

  const intervals = makeIntervalsTools({ client: intervalsClient, athleteId: env.intervalsAthleteId });
  const lifts = makeLiftsTools({ dbx });
  const docs = makeDocsTools({ dbx, knowledgeRoot: knowledgeRoot() });
  const calendar = makeCalendarWriteTools({ client: intervalsClient, dbx, athleteId: env.intervalsAthleteId });
  const profile = makeProfileWriteTools({ dbx });
  const notes = makeNotesWriteTools({ dbx, client: intervalsClient, athleteId: env.intervalsAthleteId });

  const crono = env.cronometerUsername && env.cronometerPassword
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

  server.registerTool(
    "get_recent_activities",
    {
      description: "Activities from the last N days (default 14): date, type, distance_km, elevation, HR, GAP, RPE, TSS.",
      inputSchema: { days: z.number().int().min(1).max(365).optional() },
    },
    async (args) => text(JSON.stringify(await intervals.getRecentActivities(args ?? {})))
  );

  server.registerTool(
    "get_activity_detail",
    {
      description: "Full activity detail including time-in-zones (uses athlete's custom HR zones).",
      inputSchema: { activity_id: z.string() },
    },
    async (args) => text(JSON.stringify(await intervals.getActivityDetail(args)))
  );

  server.registerTool(
    "get_wellness",
    {
      description: "Wellness records for the last N days (default 30): sleep_h, sleep_score, hrv, rhr, weight_kg, mood, fatigue, soreness, vo2max.",
      inputSchema: { days: z.number().int().min(1).max(365).optional() },
    },
    async (args) => text(JSON.stringify(await intervals.getWellness(args ?? {})))
  );

  server.registerTool(
    "get_fitness_form",
    { description: "Latest CTL/ATL/TSB plus ramp_rate and 90-day series." },
    async () => text(JSON.stringify(await intervals.getFitnessForm()))
  );

  server.registerTool(
    "get_planned_workouts",
    {
      description: "Planned workouts on the calendar for the next N days (default 14).",
      inputSchema: { days_ahead: z.number().int().min(1).max(365).optional() },
    },
    async (args) => text(JSON.stringify(await intervals.getPlannedWorkouts(args ?? {})))
  );

  server.registerTool(
    "get_athlete_zones",
    { description: "Athlete's HR / pace zones from intervals.icu (running)." },
    async () => text(JSON.stringify(await intervals.getAthleteZones()))
  );

  server.registerTool(
    "search_activities",
    {
      description: "Search past 365 days of activities by name/description text. Returns up to `limit` matches (default 10).",
      inputSchema: { query: z.string(), limit: z.number().int().min(1).max(50).optional() },
    },
    async (args) => text(JSON.stringify(await intervals.searchActivities(args)))
  );

  server.registerTool(
    "get_recent_lifts",
    {
      description: "Lifting sessions from the Stronglifts CSV(s) in Dropbox /Coach/lifting/, last N days (default 30).",
      inputSchema: { days: z.number().int().min(1).max(365).optional() },
    },
    async (args) => text(JSON.stringify(await lifts.getRecentLifts(args ?? {})))
  );

  server.registerTool(
    "get_pr_history",
    {
      description: "All-time max, current working weight, estimated 1RM (Epley), and per-session history for an exercise.",
      inputSchema: { exercise: z.string() },
    },
    async (args) => text(JSON.stringify(await lifts.getPrHistory(args)))
  );

  server.registerTool(
    "get_program_summary",
    { description: "Lifting program summary: program_name, last_session_date, session_count_30d, unique_dates_30d." },
    async () => text(JSON.stringify(await lifts.getProgramSummary()))
  );

  server.registerTool(
    "get_athlete_profile",
    { description: "Full markdown of Brian's current athlete profile (from Dropbox /Coach/profile.md). CALL AT START OF EVERY CONVERSATION." },
    async () => text(await docs.getAthleteProfile())
  );

  server.registerTool(
    "list_methodologies",
    { description: "Names + summaries of available training methodology docs." },
    async () => text(JSON.stringify(await docs.listMethodologies()))
  );

  server.registerTool(
    "get_methodology",
    {
      description: "Full markdown of a methodology doc by name (e.g. 'PFITZ', 'PFITZ-BASE-60').",
      inputSchema: { name: z.string().regex(/^[\w\-]+$/, "alphanumeric, hyphen, underscore only") },
    },
    async (args) => text(await docs.getMethodology(args))
  );

  server.registerTool(
    "get_runner_strength_protocol",
    { description: "Runner-specific strength training protocol." },
    async () => text(await docs.getRunnerStrengthProtocol())
  );

  server.registerTool(
    "get_intervals_syntax",
    { description: "intervals.icu workout description syntax — required reading before writing workouts." },
    async () => text(await docs.getIntervalsSyntax())
  );

  server.registerTool(
    "list_skills",
    { description: "Names + summaries of available coach skills (procedures)." },
    async () => text(JSON.stringify(await docs.listSkills()))
  );

  server.registerTool(
    "get_skill",
    { description: "Full markdown of a skill by name.", inputSchema: { name: z.string().regex(/^[\w\-]+$/, "alphanumeric, hyphen, underscore only") } },
    async (args) => text(await docs.getSkill(args))
  );

  // ===== Write tools (destructive — must be confirmed in chat per persona) =====

  server.registerTool(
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

  server.registerTool(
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

  server.registerTool(
    "propose_delete_workout",
    {
      description: "Delete a planned workout. REQUIRES explicit user confirmation in chat first.",
      inputSchema: { event_id: z.number().int() },
      annotations: { destructiveHint: true },
    },
    async (args) => text(JSON.stringify(await calendar.propose_delete_workout(args)))
  );

  server.registerTool(
    "propose_replace_week",
    {
      description: "Replace ALL planned workouts in a 7-day window starting at week_start_date. REQUIRES explicit user confirmation in chat first.",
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
          })
        ).min(1, "must include at least one workout").max(14, "at most 14 workouts per week (2/day)"),
      },
      annotations: { destructiveHint: true },
    },
    async (args) => text(JSON.stringify(await calendar.propose_replace_week(args)))
  );

  server.registerTool(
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
        return text(JSON.stringify(await profile.propose_update_athlete_profile({ full_markdown: args.full_markdown! })));
      }
      return text(JSON.stringify(await profile.propose_update_athlete_profile({ section: args.section!, new_content: args.new_content! })));
    }
  );

  server.registerTool(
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

  server.registerTool(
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

  server.registerTool(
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
    server.registerTool(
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

    server.registerTool(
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

    server.registerTool(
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

    server.registerTool(
      "search_foods",
      {
        description: "Search Cronometer's food database. Returns food_id, food_source_id, and measure info needed for add_food_entry.",
        inputSchema: { query: z.string() },
      },
      async (args) => text(JSON.stringify(await crono.search_foods(args)))
    );

    server.registerTool(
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

    server.registerTool(
      "remove_food_entry",
      {
        description: "Remove a food entry from the Cronometer diary by serving_id (returned by add_food_entry).",
        inputSchema: { serving_id: z.string() },
        annotations: { destructiveHint: true },
      },
      async (args) => text(JSON.stringify(await crono.remove_food_entry(args)))
    );
  }

  server.registerTool(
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
