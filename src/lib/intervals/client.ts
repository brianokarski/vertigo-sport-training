import { z } from "zod";

// Schemas use .loose() so every field intervals.icu returns is preserved
// (it sends ~185 activity fields and ~47 wellness fields). Only the fields we
// rely on are typed explicitly.

const EventSchema = z
  .object({
    id: z.number(),
    start_date_local: z.string(),
    name: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    category: z.string().nullable().optional(),
    type: z.string().nullable().optional(),
    external_id: z.string().nullable().optional(),
    show_on_ctl_line: z.boolean().nullable().optional(),
    moving_time: z.number().nullable().optional(),
    distance: z.number().nullable().optional(),
    icu_training_load: z.number().nullable().optional(),
    icu_intensity: z.number().nullable().optional(),
    tags: z.array(z.string()).nullable().optional(),
    color: z.string().nullable().optional(),
    paired_activity_id: z.string().nullable().optional(),
  })
  .loose();

export type IntervalsEvent = z.infer<typeof EventSchema>;

const num = z.number().optional().nullable();

const ActivitySchema = z
  .object({
    id: z.union([z.string(), z.number()]).transform((v) => String(v)),
    start_date_local: z.string(),
    name: z.string().optional().nullable(),
    type: z.string().optional().nullable(),
    moving_time: num,
    elapsed_time: num,
    distance: num,
    total_elevation_gain: num,
    average_heartrate: num,
    max_heartrate: num,
    icu_average_watts: num,
    icu_pace: num,
    pace: num,
    average_speed: num,
    gap: num,
    icu_training_load: num,
    icu_intensity: num,
    icu_rpe: num,
    description: z.string().optional().nullable(),
    icu_hr_zone_times: z.array(z.number()).optional().nullable(),
    icu_hr_zones: z.array(z.number()).optional().nullable(),
    pace_zone_times: z.array(z.number()).optional().nullable(),
    gap_zone_times: z.array(z.number()).optional().nullable(),
    icu_zone_times: z.array(z.unknown()).optional().nullable(),
    tags: z.array(z.string()).optional().nullable(),
    interval_summary: z.array(z.string()).optional().nullable(),
  })
  .loose();

export type IntervalsActivity = z.infer<typeof ActivitySchema> & { rpe?: number | null };

const WellnessSchema = z
  .object({
    id: z.string(),
    ctl: num,
    atl: num,
    rampRate: num,
    sleepSecs: num,
    sleepScore: num,
    hrv: num,
    restingHR: num,
    weight: num,
    mood: num,
    fatigue: num,
    soreness: num,
    vo2max: num,
  })
  .loose();

export type IntervalsWellness = z.infer<typeof WellnessSchema>;

// NOTE: intervals.icu returns snake_case here (max_hr, hr_zones, ...).
const SportSettingsSchema = z
  .object({
    types: z.array(z.string()),
    ftp: num,
    indoor_ftp: num,
    lthr: num,
    max_hr: num,
    threshold_pace: num, // m/s
    pace_units: z.string().nullable().optional(),
    hr_zones: z.array(z.number()).nullable().optional(), // bpm upper bounds
    hr_zone_names: z.array(z.string()).nullable().optional(),
    pace_zones: z.array(z.number()).nullable().optional(), // % of threshold speed (upper bounds)
    pace_zone_names: z.array(z.string()).nullable().optional(),
    power_zones: z.array(z.number()).nullable().optional(), // % of FTP (upper bounds)
    power_zone_names: z.array(z.string()).nullable().optional(),
    w_prime: num,
    p_max: num,
    use_gap_zone_times: z.boolean().nullable().optional(),
    hr_load_type: z.string().nullable().optional(),
    pace_load_type: z.string().nullable().optional(),
  })
  .loose();

export type IntervalsSportSettings = z.infer<typeof SportSettingsSchema>;

const AthleteSchema = z
  .object({
    id: z.string(),
    name: z.string().optional().nullable(),
    timezone: z.string().optional().nullable(),
    icu_resting_hr: num,
    icu_weight: num,
    sex: z.string().optional().nullable(),
    icu_date_of_birth: z.string().optional().nullable(),
    measurement_preference: z.string().optional().nullable(),
    sportSettings: z.array(SportSettingsSchema),
  })
  .loose();

export type IntervalsAthlete = z.infer<typeof AthleteSchema>;

function apiBase(): string {
  return process.env.INTERVALS_API_BASE_URL || "https://intervals.icu/api/v1";
}

export class IntervalsClient {
  constructor(private apiKey: string) {}

  private headers(): HeadersInit {
    // Intervals.icu uses Basic Auth with API_KEY as the username and empty password
    const credentials = Buffer.from(`API_KEY:${this.apiKey}`).toString("base64");
    return {
      authorization: `Basic ${credentials}`,
      "content-type": "application/json",
    };
  }

  private async getJson(pathAndQuery: string, label: string): Promise<unknown> {
    const res = await fetch(`${apiBase()}${pathAndQuery}`, { headers: this.headers(), cache: "no-store" });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`${label} failed (${res.status}): ${text.slice(0, 200)}`);
    }
    return res.json();
  }

  async getEvents(args: {
    athleteId: string;
    oldest: string;
    newest: string;
    category?: string[];
  }): Promise<IntervalsEvent[]> {
    const url = new URL(`${apiBase()}/athlete/${args.athleteId}/events`);
    url.searchParams.set("oldest", args.oldest);
    url.searchParams.set("newest", args.newest);
    if (args.category?.length) url.searchParams.set("category", args.category.join(","));
    const res = await fetch(url, { headers: this.headers(), cache: "no-store" });
    if (!res.ok) throw new Error(`getEvents failed (${res.status})`);
    const json = await res.json();
    return z.array(EventSchema).parse(json);
  }

  async createEvent(args: {
    athleteId: string;
    startDateLocal: string; // YYYY-MM-DDTHH:mm:ss
    name: string;
    description: string;
    type?: string;
    category?: "WORKOUT" | "NOTE";
    showOnCtlLine?: boolean;
    externalId?: string;
    color?: string; // hex like "#FFA500" or named css colors
  }): Promise<IntervalsEvent> {
    const url = `${apiBase()}/athlete/${args.athleteId}/events`;
    const payload: Record<string, unknown> = {
      category: args.category ?? "WORKOUT",
      start_date_local: args.startDateLocal,
      name: args.name,
      description: args.description,
      type: args.type ?? "Run",
      show_on_ctl_line: args.showOnCtlLine ?? true,
    };
    if (args.externalId) payload.external_id = args.externalId;
    if (args.color) payload.color = args.color;

    const res = await fetch(url, { method: "POST", headers: this.headers(), body: JSON.stringify(payload) });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`createEvent failed (${res.status}): ${text}`);
    }
    const json = await res.json();
    return EventSchema.parse(json);
  }

  async deleteEvent(args: { athleteId: string; eventId: number }): Promise<void> {
    const url = `${apiBase()}/athlete/${args.athleteId}/events/${args.eventId}`;
    const res = await fetch(url, { method: "DELETE", headers: this.headers() });
    if (!res.ok) throw new Error(`deleteEvent failed (${res.status})`);
  }

  async updateEvent(args: {
    athleteId: string;
    eventId: number;
    tags?: string[];
    name?: string;
    description?: string;
    type?: string;
    color?: string;
  }): Promise<IntervalsEvent> {
    const url = `${apiBase()}/athlete/${args.athleteId}/events/${args.eventId}`;
    const payload: Record<string, unknown> = {};
    if (args.tags) payload.tags = args.tags;
    if (args.name) payload.name = args.name;
    if (args.description) payload.description = args.description;
    if (args.type) payload.type = args.type;
    if (args.color) payload.color = args.color;

    const res = await fetch(url, { method: "PUT", headers: this.headers(), body: JSON.stringify(payload) });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`updateEvent failed (${res.status}): ${text}`);
    }
    const json = await res.json();
    return EventSchema.parse(json);
  }

  async getActivities(args: { athleteId: string; oldest: string; newest: string }): Promise<IntervalsActivity[]> {
    const url = new URL(`${apiBase()}/athlete/${args.athleteId}/activities`);
    url.searchParams.set("oldest", args.oldest);
    url.searchParams.set("newest", args.newest);
    const res = await fetch(url, { headers: this.headers(), cache: "no-store" });
    if (!res.ok) throw new Error(`getActivities failed (${res.status})`);
    const json = await res.json();
    const parsed = z.array(ActivitySchema).parse(json);
    return parsed.map((a) => ({ ...a, rpe: a.icu_rpe ?? null }));
  }

  async getActivity(args: { activityId: string }): Promise<IntervalsActivity> {
    const url = `${apiBase()}/activity/${args.activityId}`;
    const res = await fetch(url, { headers: this.headers(), cache: "no-store" });
    if (!res.ok) throw new Error(`getActivity failed (${res.status})`);
    const json = await res.json();
    const parsed = ActivitySchema.parse(json);
    return { ...parsed, rpe: parsed.icu_rpe ?? null };
  }

  async updateActivity(args: {
    activityId: string;
    name?: string;
    description?: string;
    type?: string;
    color?: string;
    pairedEventId?: number; // link to a planned workout (intervals "matched")
  }): Promise<IntervalsActivity> {
    const url = `${apiBase()}/activity/${args.activityId}`;
    const payload: Record<string, unknown> = {};
    if (args.pairedEventId !== undefined) payload.paired_event_id = args.pairedEventId;
    if (args.name !== undefined) payload.name = args.name;
    if (args.description !== undefined) payload.description = args.description;
    if (args.type !== undefined) payload.type = args.type;
    if (args.color !== undefined) payload.color = args.color;

    const res = await fetch(url, { method: "PUT", headers: this.headers(), body: JSON.stringify(payload) });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`updateActivity failed (${res.status}): ${text}`);
    }
    const json = await res.json();
    const parsed = ActivitySchema.parse(json);
    return { ...parsed, rpe: parsed.icu_rpe ?? null };
  }

  async getWellness(args: { athleteId: string; oldest: string; newest: string }): Promise<IntervalsWellness[]> {
    const url = new URL(`${apiBase()}/athlete/${args.athleteId}/wellness`);
    url.searchParams.set("oldest", args.oldest);
    url.searchParams.set("newest", args.newest);
    const res = await fetch(url, { headers: this.headers(), cache: "no-store" });
    if (!res.ok) throw new Error(`getWellness failed (${res.status})`);
    const json = await res.json();
    return z.array(WellnessSchema).parse(json);
  }

  async getAthlete(args: { athleteId: string }): Promise<IntervalsAthlete> {
    const url = `${apiBase()}/athlete/${args.athleteId}`;
    const res = await fetch(url, { headers: this.headers(), cache: "no-store" });
    if (!res.ok) throw new Error(`getAthlete failed (${res.status})`);
    const json = await res.json();
    return AthleteSchema.parse(json);
  }

  /** Raw activity JSON — every field intervals.icu has. */
  async getActivityRaw(args: { activityId: string }): Promise<Record<string, unknown>> {
    return (await this.getJson(`/activity/${args.activityId}`, "getActivityRaw")) as Record<string, unknown>;
  }

  /** Laps / detected intervals for an activity. */
  async getActivityIntervals(args: { activityId: string }): Promise<{
    icu_intervals?: Record<string, unknown>[] | null;
    icu_groups?: Record<string, unknown>[] | null;
  }> {
    return (await this.getJson(`/activity/${args.activityId}/intervals`, "getActivityIntervals")) as {
      icu_intervals?: Record<string, unknown>[] | null;
      icu_groups?: Record<string, unknown>[] | null;
    };
  }

  /** Time-series streams (heartrate, velocity_smooth, cadence, altitude, distance, time, watts, ...). */
  async getActivityStreams(args: {
    activityId: string;
    types: string[];
  }): Promise<{ type: string; data: (number | null)[] | null }[]> {
    const q = new URLSearchParams({ types: args.types.join(",") });
    return (await this.getJson(`/activity/${args.activityId}/streams.json?${q}`, "getActivityStreams")) as {
      type: string;
      data: (number | null)[] | null;
    }[];
  }

  /** Best-pace curve(s). `curves` like "90d", "1y", "s0" (this season), "all", or "r.2026-01-01.2026-06-01". */
  async getPaceCurves(args: { athleteId: string; type: string; curves: string }): Promise<{
    list: {
      id: string;
      label?: string;
      start_date_local?: string;
      end_date_local?: string;
      distance: number[];
      values: number[]; // seconds to cover distance[i]
      activity_id?: string[];
      paceModels?: Record<string, unknown>[];
    }[];
  }> {
    const q = new URLSearchParams({ type: args.type, curves: args.curves });
    return (await this.getJson(`/athlete/${args.athleteId}/pace-curves.json?${q}`, "getPaceCurves")) as never;
  }

  /** Best sustained HR curve(s) by duration. */
  async getHrCurves(args: { athleteId: string; type: string; curves: string }): Promise<{
    list: { id: string; label?: string; secs: number[]; values: number[]; activity_id?: string[] }[];
  }> {
    const q = new URLSearchParams({ type: args.type, curves: args.curves });
    return (await this.getJson(`/athlete/${args.athleteId}/hr-curves.json?${q}`, "getHrCurves")) as never;
  }

  /** Best power curve(s) by duration. */
  async getPowerCurves(args: { athleteId: string; type: string; curves: string }): Promise<{
    list: { id: string; label?: string; secs: number[]; values: number[]; activity_id?: string[] }[];
  }> {
    const q = new URLSearchParams({ type: args.type, curves: args.curves });
    return (await this.getJson(`/athlete/${args.athleteId}/power-curves.json?${q}`, "getPowerCurves")) as never;
  }

  /** Weekly training summaries (totals, by sport, time in zones, fitness). */
  async getAthleteSummary(args: { athleteId: string; start: string; end: string }): Promise<Record<string, unknown>[]> {
    const q = new URLSearchParams({ start: args.start, end: args.end });
    const rows = (await this.getJson(`/athlete/${args.athleteId}/athlete-summary.json?${q}`, "getAthleteSummary")) as Record<
      string,
      unknown
    >[];
    // Coaches also get their athletes' rows — keep only this athlete.
    return rows.filter((r) => r.athlete_id === undefined || r.athlete_id === args.athleteId);
  }

  async getGear(args: { athleteId: string }): Promise<Record<string, unknown>[]> {
    return (await this.getJson(`/athlete/${args.athleteId}/gear.json`, "getGear")) as Record<string, unknown>[];
  }

  async getWellnessDay(args: { athleteId: string; date: string }): Promise<IntervalsWellness> {
    const json = await this.getJson(`/athlete/${args.athleteId}/wellness/${args.date}`, "getWellnessDay");
    return WellnessSchema.parse(json);
  }

  /**
   * Partial update of one day's wellness record. Only the keys sent are changed.
   * NOTE: intervals.icu ignores null — fields can't be cleared via the API.
   * Never send a full record back (it pins carried-forward values like weight).
   */
  async updateWellness(args: {
    athleteId: string;
    date: string;
    fields: Record<string, number | string>;
  }): Promise<IntervalsWellness> {
    const url = `${apiBase()}/athlete/${args.athleteId}/wellness/${args.date}`;
    const res = await fetch(url, { method: "PUT", headers: this.headers(), body: JSON.stringify(args.fields) });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`updateWellness failed (${res.status}): ${text.slice(0, 200)}`);
    }
    return WellnessSchema.parse(await res.json());
  }
}
