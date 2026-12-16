// Training numbers for the Vertigo Garmin watch face (repo: Random/vertigo-watchface).
// The watch's background task calls this through the Garmin Connect phone app every ~30 min.
//
// Auth: `Authorization: Bearer <token>` (or `?t=<token>`), where
//   token = HMAC-SHA256(MCP_SHARED_SECRET, "vertigo-watch-v1"), hex, first 32 chars.
// It's derived so it needs no extra env var, and a leaked watch token only exposes this
// read-only summary, not the MCP owner secret.
import { timingSafeEqual } from "node:crypto";
import { IntervalsClient } from "@/lib/intervals/client";
import { addDays, buildWatchSummary, localDate, mondayOf } from "@/lib/watch/summary";
import { watchToken } from "@/lib/watch/token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 20;

function authorized(req: Request, sharedSecret: string): boolean {
  const header = req.headers.get("authorization") ?? "";
  const presented = header.startsWith("Bearer ") ? header.slice(7) : new URL(req.url).searchParams.get("t") ?? "";
  const a = Buffer.from(presented);
  const b = Buffer.from(watchToken(sharedSecret));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request): Promise<Response> {
  const { INTERVALS_API_KEY: apiKey, INTERVALS_ATHLETE_ID: athleteId, MCP_SHARED_SECRET: secret } = process.env;
  if (!apiKey || !athleteId || !secret) return Response.json({ error: "server misconfigured" }, { status: 500 });
  if (!authorized(req, secret)) return Response.json({ error: "unauthorized" }, { status: 401 });

  try {
    const client = new IntervalsClient(apiKey);
    const athlete = await client.getAthlete({ athleteId });
    const today = localDate(new Date(), athlete.timezone || "America/Los_Angeles");
    const monday = mondayOf(today);
    const tomorrow = addDays(today, 1);
    const eventsTo = tomorrow > addDays(monday, 6) ? tomorrow : addDays(monday, 6);

    const [weekActivities, weekEvents, wellness] = await Promise.all([
      client.getActivities({ athleteId, oldest: monday, newest: today }),
      client.getEvents({ athleteId, oldest: monday, newest: eventsTo, category: ["WORKOUT"] }),
      client.getWellness({ athleteId, oldest: addDays(today, -62), newest: today }),
    ]);

    const summary = buildWatchSummary({ today, weekActivities, weekEvents, wellness });
    return Response.json(summary, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return Response.json({ error: message.slice(0, 120) }, { status: 502 });
  }
}
