import { NextResponse } from "next/server";
import { z } from "zod";
import { generatePlan } from "@/lib/planEngine";
import type { PlanParams } from "@/lib/planEngine";

const ParamsSchema = z.object({
  goal: z.enum(["base_building", "race_training"]).default("race_training"),
  raceType: z.enum(["5k", "10k", "half_marathon", "marathon", "ultra_50k", "ultra_50mi"]),
  raceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weeks: z.number().int().min(1).max(52),
  distanceUnit: z.enum(["mi", "km"]),
  peakWeeklyDistance: z.number().min(10).max(200),
  aggressiveness: z.enum(["conservative", "moderate", "aggressive"]),
  style: z.enum(["pfitz_base", "pfitz_race", "daniels_base", "daniels_2q", "swap_base", "swap_50mi", "higdon"]),
  longRunDay: z.number().int().min(0).max(6),
  restDays: z.array(z.number().int().min(0).max(6)).default([]),
  preferTrailsOnWeekend: z.boolean().default(false),
  includeStrength: z.boolean().default(false),
  strengthDaysPerWeek: z.union([z.literal(1), z.literal(2)]).default(1),
  maxHR: z.number().min(100).max(220).optional(),
  lthr: z.number().min(100).max(200).optional(),
  vdot: z.number().min(30).max(85).optional(),
  higdonLevel: z.enum(["novice_1", "novice_2", "intermediate_1", "intermediate_2", "advanced", "advanced_1", "advanced_2"]).optional(),
  goalTime: z.string().regex(/^\d{1,2}:\d{2}(:\d{2})?$/).optional(),
  intensity: z.discriminatedUnion("mode", [
    z.object({
      mode: z.literal("hr"),
      easy: z.string().default("Z1"),
      aerobic: z.string().default("Z2"),
      endurance: z.string().default("Z2-Z3"),
      tempo: z.string().default("Z4"),
      fast: z.string().default("Z5"),
    }),
    z.object({
      mode: z.literal("pace"),
      easy: z.string().default("9:00/mi"),
      aerobic: z.string().default("8:30/mi"),
      endurance: z.string().default("8:00/mi"),
      tempo: z.string().default("7:00/mi"),
      fast: z.string().default("6:30/mi"),
    }),
  ]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("Plan generation request:", JSON.stringify(body, null, 2));
    const parsed = ParamsSchema.parse(body) as unknown as PlanParams;
    const plan = generatePlan(parsed);
    return NextResponse.json(plan);
  } catch (e: unknown) {
    console.error("Plan generation error:", e);
    if (e instanceof z.ZodError) {
      const issues = e.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', ');
      return NextResponse.json({ error: `Validation failed: ${issues}` }, { status: 400 });
    }
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

