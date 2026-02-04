import { z } from "zod";

const EventSchema = z.object({
  id: z.number(),
  start_date_local: z.string(),
  name: z.string().optional(),
  description: z.string().nullable().optional(),
  category: z.string().optional(),
  type: z.string().optional(),
  external_id: z.string().nullable().optional(),
  show_on_ctl_line: z.boolean().optional(),
});

export type IntervalsEvent = z.infer<typeof EventSchema>;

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
  }): Promise<IntervalsEvent> {
    const url = `${apiBase()}/athlete/${args.athleteId}/events/${args.eventId}`;
    const payload: Record<string, unknown> = {};
    if (args.tags) payload.tags = args.tags;
    if (args.name) payload.name = args.name;
    if (args.description) payload.description = args.description;
    if (args.type) payload.type = args.type;

    const res = await fetch(url, { method: "PUT", headers: this.headers(), body: JSON.stringify(payload) });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`updateEvent failed (${res.status}): ${text}`);
    }
    const json = await res.json();
    return EventSchema.parse(json);
  }
}

