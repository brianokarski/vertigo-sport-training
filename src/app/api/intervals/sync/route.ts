import { NextResponse } from "next/server";
import { z } from "zod";
import { IntervalsClient } from "@/lib/intervals/client";
import { planDateRange, syncPlanToIntervals } from "@/lib/intervals/syncPlan";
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
  const range = planDateRange(plan);
  if (!range) {
    return NextResponse.json({ error: "empty_plan" }, { status: 400 });
  }
  if (body.confirmOldest !== range.oldest || body.confirmNewest !== range.newest) {
    return NextResponse.json({ error: "range_not_confirmed", ...range }, { status: 400 });
  }

  const result = await syncPlanToIntervals({
    client: new IntervalsClient(body.apiKey),
    athleteId: body.athleteId,
    plan,
    mode: body.mode,
    startTimeLocal: body.startTimeLocal,
  });
  return NextResponse.json(result);
}
