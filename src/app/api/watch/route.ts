// Training numbers for the Vertigo Garmin watch face (repo: Random/vertigo-watchface).
// The watch's background task calls this through the Garmin Connect phone app every ~30 min.
//
// Auth: `Authorization: Bearer <token>` (or `?t=<token>`), where
//   token = HMAC-SHA256(MCP_SHARED_SECRET, "vertigo-watch-v1"), hex, first 32 chars.
// It's derived so it needs no extra env var, and a leaked watch token only exposes this
// read-only summary, not the MCP owner secret.
//
// `?ra=282x82` also returns `ra`: the last outdoor run's route drawn in the Etched style at that
// size (see lib/watch/runArt.ts), or null if there's no GPS run in the last 30 days.
// `&rc=cx,cy,r` = the round screen relative to the box (px): the route is fitted inside it.
// `&rid=<id>` = the drawing the watch already has; if it's still current, `ra` comes back without
// the image (`b`). Only the drawn shape leaves the server, never coordinates.
import { timingSafeEqual } from "node:crypto";
import { IntervalsClient } from "@/lib/intervals/client";
import { buildRunArt, gpsRunsNewestFirst, parseBox, parseCircle, type RunArt } from "@/lib/watch/runArt";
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
    const params = new URL(req.url).searchParams;
    const box = parseBox(params.get("ra"));
    const monthAgo = addDays(today, -30);
    const oldest = box && monthAgo < monday ? monthAgo : monday;

    const [activities, weekEvents, wellness] = await Promise.all([
      client.getActivities({ athleteId, oldest, newest: today }),
      client.getEvents({ athleteId, oldest: monday, newest: eventsTo, category: ["WORKOUT"] }),
      client.getWellness({ athleteId, oldest: addDays(today, -62), newest: today }),
    ]);

    const weekActivities = activities.filter((a) => a.start_date_local.slice(0, 10) >= monday);
    const summary = buildWatchSummary({ today, weekActivities, weekEvents, wellness });
    if (!box) return Response.json(summary, { headers: { "cache-control": "no-store" } });

    let ra: RunArt | null = null;
    try {
      for (const run of gpsRunsNewestFirst(activities).slice(0, 3)) {
        const streams = await client.getActivityStreams({ activityId: run.id, types: ["latlng"] });
        const ll = streams.find((s) => s.type === "latlng") as { data?: (number | null)[] | null; data2?: (number | null)[] | null } | undefined;
        if (!ll?.data?.length || !ll.data2?.length) continue;
        ra = buildRunArt({ activityId: run.id, lat: ll.data, lng: ll.data2, w: box.w, h: box.h, have: params.get("rid"), circle: parseCircle(params.get("rc")) });
        if (ra) break;
      }
    } catch (err) {
      // the training numbers still go out; the watch keeps its last drawing
      console.error("run art failed", err);
      return Response.json(summary, { headers: { "cache-control": "no-store" } });
    }
    return Response.json({ ...summary, ra }, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return Response.json({ error: message.slice(0, 120) }, { status: 502 });
  }
}
