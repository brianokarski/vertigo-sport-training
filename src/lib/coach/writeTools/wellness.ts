import type { IntervalsClient } from "../../intervals/client";
import type { CoachDropbox } from "../dropbox";
import { writeAuditEntry } from "../auditLog";

type Deps = {
  client: IntervalsClient;
  dbx: CoachDropbox | null;
  athleteId: string;
  now?: () => Date;
};

// intervals.icu stores these as 1–4 where 1 is always the "good" end.
export const WELLNESS_SCALES = {
  soreness: ["low", "avg", "high", "extreme"],
  fatigue: ["low", "avg", "high", "extreme"],
  stress: ["low", "avg", "high", "extreme"],
  mood: ["great", "good", "ok", "grumpy"],
  motivation: ["extreme", "high", "avg", "low"],
  injury: ["none", "niggle", "poor", "injured"],
  sleep_quality: ["great", "good", "avg", "poor"],
} as const;

type ScaleKey = keyof typeof WELLNESS_SCALES;

const API_KEY: Record<ScaleKey, string> = {
  soreness: "soreness",
  fatigue: "fatigue",
  stress: "stress",
  mood: "mood",
  motivation: "motivation",
  injury: "injury",
  sleep_quality: "sleepQuality",
};

export type LogWellnessArgs = {
  date: string;
  soreness?: (typeof WELLNESS_SCALES)["soreness"][number];
  fatigue?: (typeof WELLNESS_SCALES)["fatigue"][number];
  stress?: (typeof WELLNESS_SCALES)["stress"][number];
  mood?: (typeof WELLNESS_SCALES)["mood"][number];
  motivation?: (typeof WELLNESS_SCALES)["motivation"][number];
  injury?: (typeof WELLNESS_SCALES)["injury"][number];
  sleep_quality?: (typeof WELLNESS_SCALES)["sleep_quality"][number];
  weight_kg?: number;
  weight_lb?: number;
  body_fat_pct?: number;
  comment?: string;
  replace_comment?: boolean;
};

function scaleLabel(key: ScaleKey, v: unknown): string | null {
  return typeof v === "number" && v >= 1 && v <= 4 ? WELLNESS_SCALES[key][v - 1] : null;
}

function snapshot(w: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(WELLNESS_SCALES) as ScaleKey[]) out[k] = scaleLabel(k, w[API_KEY[k]]);
  out.weight_kg = w.tempWeight ? null : (w.weight ?? null); // tempWeight = carried forward, not logged today
  out.body_fat_pct = w.bodyFat ?? null;
  out.comment = w.comments || null;
  return out;
}

export function makeWellnessWriteTools({ client, dbx, athleteId, now = () => new Date() }: Deps) {
  return {
    async log_wellness(args: LogWellnessArgs) {
      const fields: Record<string, number | string> = {};
      for (const k of Object.keys(WELLNESS_SCALES) as ScaleKey[]) {
        const v = args[k];
        if (v === undefined) continue;
        const idx = (WELLNESS_SCALES[k] as readonly string[]).indexOf(v);
        if (idx < 0) throw new Error(`${k} must be one of: ${WELLNESS_SCALES[k].join(", ")}`);
        fields[API_KEY[k]] = idx + 1;
      }
      if (args.weight_kg !== undefined && args.weight_lb !== undefined) {
        throw new Error("Pass weight_kg or weight_lb, not both");
      }
      if (args.weight_kg !== undefined) fields.weight = Math.round(args.weight_kg * 100) / 100;
      if (args.weight_lb !== undefined) fields.weight = Math.round(args.weight_lb * 0.45359237 * 100) / 100;
      if (args.body_fat_pct !== undefined) fields.bodyFat = args.body_fat_pct;

      const before = (await client.getWellnessDay({ athleteId, date: args.date })) as Record<string, unknown>;

      if (args.comment !== undefined) {
        const existing = typeof before.comments === "string" ? before.comments.trim() : "";
        fields.comments = args.replace_comment || !existing ? args.comment : `${existing}\n${args.comment}`;
      }
      if (Object.keys(fields).length === 0) throw new Error("Nothing to log — pass at least one field");

      try {
        const after = (await client.updateWellness({ athleteId, date: args.date, fields })) as Record<string, unknown>;
        await writeAuditEntry(
          dbx,
          { ts: new Date().toISOString(), tool: "log_wellness", args: { ...args, previous: snapshot(before) }, result: "ok" },
          now()
        );
        return { date: args.date, logged: Object.keys(fields), before: snapshot(before), after: snapshot(after) };
      } catch (err: unknown) {
        const msg = (err as Error).message ?? String(err);
        await writeAuditEntry(
          dbx,
          { ts: new Date().toISOString(), tool: "log_wellness", args: args as unknown as Record<string, unknown>, result: "error", error: msg },
          now()
        );
        throw err;
      }
    },
  };
}

export type WellnessWriteTools = ReturnType<typeof makeWellnessWriteTools>;
