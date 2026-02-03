import { NextResponse } from "next/server";
import { z } from "zod";
import { IntervalsClient } from "@/lib/intervals/client";
import type { GeneratedPlan } from "@/lib/planEngine";

const BodySchema = z.object({
  athleteId: z.string().min(2),
  apiKey: z.string().min(10),
  plan: z.any(),
  mode: z.enum(["upsert", "replace"]).default("upsert"),
  startTimeLocal: z.string().default("08:00:00"),
  confirmOldest: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  confirmNewest: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

function flattenPlan(plan: GeneratedPlan) {
  return plan.weeks.flatMap((w) => w.days);
}

export async function POST(req: Request) {
  let body;
  try {
    body = BodySchema.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "invalid_request", details: String(e) }, { status: 400 });
  }
  const plan = body.plan as GeneratedPlan;

  // Basic validation: ensure deterministic id exists
  if (!plan?.id || !Array.isArray(plan?.weeks)) {
    return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  }

  const client = new IntervalsClient(body.apiKey);
  const workouts = flattenPlan(plan);

  const dates = workouts.map((w) => w.date).sort();
  const oldest = dates[0];
  const newest = dates[dates.length - 1];
  if (!oldest || !newest) {
    return NextResponse.json({ error: "empty_plan" }, { status: 400 });
  }
  if (body.confirmOldest !== oldest || body.confirmNewest !== newest) {
    return NextResponse.json({ error: "range_not_confirmed", oldest, newest }, { status: 400 });
  }

  const existing = await client.getEvents({ athleteId: body.athleteId, oldest, newest });
  const existingByExternal = new Map<string, number>();
  for (const e of existing) {
    if (e.external_id) existingByExternal.set(e.external_id, e.id);
  }

  const created: Array<{ date: string; name: string; id: number }> = [];
  const skipped: Array<{ date: string; name: string; reason: string }> = [];
  const deleted: Array<{ id: number; external_id: string }> = [];

  for (const w of workouts) {
    const externalId = `iplan:${plan.id}:${w.date}`;

    if (body.mode === "replace") {
      const existingId = existingByExternal.get(externalId);
      if (existingId) {
        await client.deleteEvent({ athleteId: body.athleteId, eventId: existingId });
        deleted.push({ id: existingId, external_id: externalId });
        existingByExternal.delete(externalId);
      }
    }

    if (existingByExternal.has(externalId)) {
      skipped.push({ date: w.date, name: w.name, reason: "already_exists" });
      continue;
    }

    const startDateLocal = `${w.date}T${body.startTimeLocal}`;
    const evt = await client.createEvent({
      athleteId: body.athleteId,
      startDateLocal,
      name: w.name,
      description: w.description.endsWith("\n") ? w.description : `${w.description}\n`,
      type: "Run",
      category: "WORKOUT",
      showOnCtlLine: true,
      externalId,
    });
    created.push({ date: w.date, name: w.name, id: evt.id });
    existingByExternal.set(externalId, evt.id);
  }

  return NextResponse.json({
    oldest,
    newest,
    createdCount: created.length,
    skippedCount: skipped.length,
    deletedCount: deleted.length,
    created,
    skipped,
  });
}

