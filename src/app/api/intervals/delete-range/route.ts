import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSessionId } from "@/lib/http/session";
import { getIntervalsToken } from "@/lib/storage/db";
import { IntervalsClient } from "@/lib/intervals/client";

const BodySchema = z.object({
  athleteId: z.string().min(2),
  oldest: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  newest: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  // Safety: by default only delete events created by this app (external_id prefix).
  externalIdPrefix: z.string().default("iplan:"),
  confirm: z.literal("DELETE"),
});

export async function POST(req: Request) {
  const sid = await getOrCreateSessionId();
  const tok = getIntervalsToken(sid);
  if (!tok?.access_token) return NextResponse.json({ error: "not_connected" }, { status: 401 });

  const body = BodySchema.parse(await req.json());
  const client = new IntervalsClient(tok.access_token);

  const events = await client.getEvents({ athleteId: body.athleteId, oldest: body.oldest, newest: body.newest });
  const targets = events.filter((e) => (e.external_id || "").startsWith(body.externalIdPrefix));

  let deleted = 0;
  for (const e of targets) {
    await client.deleteEvent({ athleteId: body.athleteId, eventId: e.id });
    deleted += 1;
  }

  return NextResponse.json({ oldest: body.oldest, newest: body.newest, matched: targets.length, deleted });
}

