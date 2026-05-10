import { z } from "zod";

const EventSchema = z.object({
  id: z.number(),
  start_date_local: z.string(),
  name: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  type: z.string().nullable().optional(),
  external_id: z.string().nullable().optional(),
  show_on_ctl_line: z.boolean().nullable().optional(),
});

export type IntervalsEvent = z.infer<typeof EventSchema>;

const ActivitySchema = z.object({
  id: z.union([z.string(), z.number()]).transform((v) => String(v)),
  start_date_local: z.string(),
  name: z.string().optional().nullable(),
  type: z.string().optional().nullable(),
  moving_time: z.number().optional().nullable(),
  distance: z.number().optional().nullable(),
  total_elevation_gain: z.number().optional().nullable(),
  average_heartrate: z.number().optional().nullable(),
  max_heartrate: z.number().optional().nullable(),
  icu_average_watts: z.number().optional().nullable(),
  icu_pace: z.number().optional().nullable(),
  gap: z.number().optional().nullable(),
  icu_training_load: z.number().optional().nullable(),
  icu_intensity: z.number().optional().nullable(),
  icu_rpe: z.number().optional().nullable(),
  description: z.string().optional().nullable(),
  icu_hr_zone_times: z.array(z.number()).optional().nullable(),
});

export type IntervalsActivity = z.infer<typeof ActivitySchema> & { rpe?: number | null };

const WellnessSchema = z.object({
  id: z.string(),
  ctl: z.number().optional().nullable(),
  atl: z.number().optional().nullable(),
  rampRate: z.number().optional().nullable(),
  sleepSecs: z.number().optional().nullable(),
  sleepScore: z.number().optional().nullable(),
  hrv: z.number().optional().nullable(),
  restingHR: z.number().optional().nullable(),
  weight: z.number().optional().nullable(),
  mood: z.number().optional().nullable(),
  fatigue: z.number().optional().nullable(),
  soreness: z.number().optional().nullable(),
  vo2max: z.number().optional().nullable(),
});

export type IntervalsWellness = z.infer<typeof WellnessSchema>;

const SportSettingsSchema = z.object({
  types: z.array(z.string()),
  ftp: z.number().nullable().optional(),
  lthr: z.number().nullable().optional(),
  maxHr: z.number().nullable().optional(),
  thresholdPace: z.number().nullable().optional(),
  hrZones: z.array(z.number()).optional(),
  paceZones: z.array(z.number()).optional(),
});

const AthleteSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  sportSettings: z.array(SportSettingsSchema),
});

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

  async getEvents(args: { athleteId: string; oldest: string; newest: string }): Promise<IntervalsEvent[]> {
    const url = new URL(`${apiBase()}/athlete/${args.athleteId}/events`);
    url.searchParams.set("oldest", args.oldest);
    url.searchParams.set("newest", args.newest);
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
  }): Promise<IntervalsActivity> {
    const url = `${apiBase()}/activity/${args.activityId}`;
    const payload: Record<string, unknown> = {};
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
}

