import Papa from "papaparse";
import { CronometerClient } from "../../cronometer/client";
import type { CoachDropbox } from "../dropbox";

type Deps = {
  client: CronometerClient;
};

// ── Nutrient column classification (mirrors server.py) ───────────────────────

const META_COLS = new Set([
  "Day", "Date", "Time", "Group", "Food Name", "Amount", "Unit",
  "Category", "Completed",
]);

const MACRO_KEYWORDS = new Set([
  "Energy", "Protein", "Carbs", "Fat", "Fiber", "Net Carbs",
  "Sugars", "Sugar Alcohol", "Starch", "Saturated", "Monounsaturated",
  "Polyunsaturated", "Trans-Fats", "Cholesterol", "Sodium", "Potassium",
  "Water", "Alcohol", "Caffeine", "Omega-3", "Omega-6",
]);

const AMINO_KEYWORDS = new Set([
  "Cystine", "Histidine", "Isoleucine", "Leucine", "Lysine",
  "Methionine", "Phenylalanine", "Threonine", "Tryptophan",
  "Tyrosine", "Valine",
]);

type NutrientCategory = "meta" | "macro" | "amino" | "micro";

function classifyColumn(col: string): NutrientCategory {
  if (META_COLS.has(col)) return "meta";
  const base = col.split("(")[0].trim();
  if (MACRO_KEYWORDS.has(base)) return "macro";
  if (AMINO_KEYWORDS.has(base)) return "amino";
  return "micro";
}

function extractNutrients(
  row: Record<string, string>,
  category?: NutrientCategory,
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const [col, rawVal] of Object.entries(row)) {
    if (classifyColumn(col) === "meta") continue;
    if (category && classifyColumn(col) !== category) continue;
    const val = rawVal.trim();
    if (!val) continue;
    const num = parseFloat(val);
    if (!isNaN(num) && num !== 0) {
      result[col] = Math.round(num * 100) / 100;
    }
  }
  return result;
}

function formatServings(rows: Record<string, string>[]) {
  return rows.map((row) => ({
    date: row["Day"] ?? "",
    time: row["Time"] ?? "",
    meal: row["Group"] ?? "",
    food: row["Food Name"] ?? "",
    amount: row["Amount"] ?? "",
    category: row["Category"] ?? "",
    macros: extractNutrients(row, "macro"),
    micros: extractNutrients(row, "micro"),
  }));
}

function parseDate(d: string | undefined): Date | undefined {
  if (!d) return undefined;
  return new Date(d + "T00:00:00");
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

const DIARY_GROUP_MAP: Record<string, number> = {
  breakfast: 1,
  lunch: 2,
  dinner: 3,
  snacks: 4,
};

// ── Tool factory ─────────────────────────────────────────────────────────────

export function makeCronometerTools({ client }: Deps) {
  return {
    async get_food_log(args: { start_date?: string; end_date?: string }) {
      const start = parseDate(args.start_date) ?? daysAgo(7);
      const end = parseDate(args.end_date);
      const raw = await client.exportRaw("servings", start, end);

      // Cronometer CSV has repeated header rows between meal sections — strip them.
      const lines = raw.split("\n");
      const headerLine = lines[0] ?? "";
      const dedupedLines = lines.filter((line, idx) => idx === 0 || line.trim() !== headerLine.trim());
      const dedupedCsv = dedupedLines.join("\n");

      const result = Papa.parse<Record<string, string>>(dedupedCsv, {
        header: true,
        skipEmptyLines: true,
      });
      const rows = result.data;
      const formatted = formatServings(rows);

      const byDate: Record<string, typeof formatted> = {};
      for (const entry of formatted) {
        (byDate[entry.date] ??= []).push(entry);
      }

      return {
        date_range: {
          start: args.start_date ?? new Date().toISOString().slice(0, 10),
          end: args.end_date ?? new Date().toISOString().slice(0, 10),
        },
        total_entries: formatted.length,
        raw_line_count: lines.length,
        parsed_row_count: rows.length,
        days: Object.fromEntries(
          Object.entries(byDate).map(([d, entries]) => [
            d,
            {
              entries,
              total_calories: round(entries.reduce((s, e) => s + (e.macros["Energy (kcal)"] ?? 0), 0)),
              total_protein: round(entries.reduce((s, e) => s + (e.macros["Protein (g)"] ?? 0), 0)),
              total_carbs: round(entries.reduce((s, e) => s + (e.macros["Carbs (g)"] ?? 0), 0)),
              total_fat: round(entries.reduce((s, e) => s + (e.macros["Fat (g)"] ?? 0), 0)),
            },
          ]),
        ),
      };
    },

    async get_daily_nutrition(args: { start_date?: string; end_date?: string }) {
      const start = parseDate(args.start_date) ?? daysAgo(7);
      const end = parseDate(args.end_date);
      const rows = await client.getDailySummary(start, end);

      return {
        date_range: {
          start: start.toISOString().slice(0, 10),
          end: (end ?? new Date()).toISOString().slice(0, 10),
        },
        days: rows.map((row) => ({
          date: row["Date"] ?? "",
          macros: extractNutrients(row, "macro"),
          micros: extractNutrients(row, "micro"),
        })),
      };
    },

    async get_micronutrients(args: { start_date?: string; end_date?: string }) {
      const start = parseDate(args.start_date) ?? daysAgo(7);
      const end = parseDate(args.end_date);
      const rows = await client.getDailySummary(start, end);

      const days = rows
        .map((row) => ({ date: row["Date"] ?? "", micronutrients: extractNutrients(row, "micro") }))
        .filter((d) => Object.keys(d.micronutrients).length > 0);

      // Period averages
      const averages: Record<string, number> = {};
      if (days.length > 0) {
        const allKeys = new Set(days.flatMap((d) => Object.keys(d.micronutrients)));
        for (const key of allKeys) {
          const vals = days
            .filter((d) => key in d.micronutrients)
            .map((d) => d.micronutrients[key]);
          if (vals.length > 0) {
            averages[key] = round(vals.reduce((a, b) => a + b, 0) / vals.length);
          }
        }
      }

      return {
        date_range: {
          start: start.toISOString().slice(0, 10),
          end: (end ?? new Date()).toISOString().slice(0, 10),
        },
        daily_breakdown: days,
        period_averages: averages,
      };
    },

    async search_foods(args: { query: string }) {
      const foods = await client.findFoods(args.query);
      return { query: args.query, count: foods.length, foods };
    },

    async add_food_entry(args: {
      food_id: number;
      food_source_id: number;
      weight_grams: number;
      date: string;
      measure_id?: number;
      quantity?: number;
      diary_group?: string;
    }) {
      const groupKey = (args.diary_group ?? "breakfast").toLowerCase();
      const groupInt = DIARY_GROUP_MAP[groupKey];
      if (!groupInt) {
        throw new Error(
          `Invalid diary_group '${args.diary_group}'. Must be one of: Breakfast, Lunch, Dinner, Snacks.`,
        );
      }

      const measureId = args.measure_id ?? 0;
      const quantity = measureId === 0 && !args.quantity ? args.weight_grams : (args.quantity ?? args.weight_grams);

      const day = new Date(args.date + "T00:00:00");
      return client.addServing({
        foodId: args.food_id,
        foodSourceId: args.food_source_id,
        measureId,
        quantity,
        weightGrams: args.weight_grams,
        day,
        diaryGroup: groupInt,
      });
    },

    async remove_food_entry(args: { serving_id: string }) {
      await client.removeServing(args.serving_id);
      return { serving_id: args.serving_id, message: "Serving removed from diary." };
    },
  };
}

function round(n: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

export type CronometerTools = ReturnType<typeof makeCronometerTools>;

// ── Factory helper (wires up client + tools together) ────────────────────────

export function makeCronometerClient(args: {
  username: string;
  password: string;
  dbx: CoachDropbox;
  coachRoot: string;
}): CronometerClient {
  return new CronometerClient(args.username, args.password, args.dbx, args.coachRoot);
}
