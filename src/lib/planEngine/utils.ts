import crypto from "node:crypto";

export function isoDate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function parseISODate(date: string): Date {
  // Interpret as local date; avoid timezone issues by using components.
  const [y, m, d] = date.split("-").map((x) => Number(x));
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function addDays(date: string, days: number): string {
  const d = parseISODate(date);
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export function startOfWeek(date: string, weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6): string {
  const d = parseISODate(date);
  const current = d.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
  const delta = (current - weekStartsOn + 7) % 7;
  d.setDate(d.getDate() - delta);
  return isoDate(d);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function stableHash(obj: unknown): string {
  const json = stableStringify(obj);
  return crypto.createHash("sha256").update(json).digest("hex").slice(0, 16);
}

function stableStringify(value: unknown): string {
  if (value === null || value === undefined) return JSON.stringify(value);
  if (typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => stableStringify(v)).join(",")}]`;
  const rec = value as Record<string, unknown>;
  const keys = Object.keys(rec).sort();
  const body = keys
    .map((k) => `${JSON.stringify(k)}:${stableStringify(rec[k])}`)
    .join(",");
  return `{${body}}`;
}

