import type { IntervalsClient, IntervalsActivity, IntervalsSportSettings } from "../../intervals/client";

type Deps = {
  client: IntervalsClient;
  athleteId: string;
  now?: () => Date;
};

// ---------- small helpers ----------

const MI = 1609.344;

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function shiftDays(d: Date, deltaDays: number): Date {
  const out = new Date(d);
  out.setUTCDate(out.getUTCDate() + deltaDays);
  return out;
}

function r(n: number | null | undefined, digits = 1): number | null {
  if (n == null || !Number.isFinite(n)) return null;
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

function paceMinPerKm(metersPerSec: number | null | undefined): number | null {
  if (!metersPerSec || metersPerSec <= 0) return null;
  return Math.round((1000 / metersPerSec / 60) * 100) / 100;
}

/** "m:ss" for seconds. */
function mss(totalSec: number): string {
  const s = Math.round(totalSec);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

/** "h:mm:ss" or "m:ss". */
function hms(totalSec: number | null | undefined): string | null {
  if (totalSec == null || !Number.isFinite(totalSec)) return null;
  const s = Math.round(totalSec);
  const h = Math.floor(s / 3600);
  if (h === 0) return mss(s);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** Pace string for a speed in m/s, per mile / km / 100m. */
function paceStr(mps: number | null | undefined, per: "mi" | "km" | "100m" = "mi"): string | null {
  if (!mps || mps <= 0) return null;
  const meters = per === "mi" ? MI : per === "km" ? 1000 : 100;
  return mss(meters / mps);
}

function minutes(sec: number | null | undefined): number | null {
  return sec == null ? null : r(sec / 60, 1);
}

function labelZoneTimes(times: unknown, names?: string[] | null) {
  if (!Array.isArray(times) || times.length === 0) return null;
  return times
    .map((t, i) => ({
      zone: i + 1,
      name: names?.[i] ?? `Z${i + 1}`,
      minutes: typeof t === "number" ? r(t / 60, 1) : null,
    }))
    .filter((z) => z.minutes !== null);
}

function camelToSnake(k: string): string {
  return k.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
}

function dropEmpty<T extends Record<string, unknown>>(o: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) {
    if (v === null || v === undefined) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out as Partial<T>;
}

function pick(o: Record<string, unknown>, key: string): unknown {
  return o[key] ?? null;
}

function numField(o: Record<string, unknown>, key: string): number | null {
  const v = o[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function findSport(settings: IntervalsSportSettings[], type: string | null | undefined) {
  if (!type) return undefined;
  return settings.find((s) => s.types.includes(type));
}

// ---------- shapes ----------

export type CoachActivity = {
  id: string;
  date: string;
  start_time_local: string | null;
  type: string | null | undefined;
  title: string | null | undefined;
  duration_min: number | null;
  elapsed_min: number | null;
  distance_km: number | null;
  distance_mi: number | null;
  elevation_gain_m: number | null;
  hr_avg: number | null;
  hr_max: number | null;
  pace_avg_min_per_km: number | null;
  pace_per_mi: string | null;
  gap_min_per_km: number | null;
  gap_per_mi: string | null;
  cadence_avg: number | null;
  power_avg: number | null;
  tss: number | null;
  hr_load: number | null;
  pace_load: number | null;
  trimp: number | null;
  intensity: number | null;
  rpe: number | null;
  feel: number | null;
  session_rpe: number | null;
  decoupling_pct: number | null;
  efficiency_factor: number | null;
  calories: number | null;
  ctl_at_activity: number | null;
  atl_at_activity: number | null;
  interval_summary: string[] | null;
  tags: string[] | null;
  race: boolean | null;
  paired_event_id: number | null;
  notes: string | null;
};

function toCoachActivity(a: IntervalsActivity): CoachActivity {
  const o = a as unknown as Record<string, unknown>;
  const speed = a.pace ?? a.average_speed ?? a.icu_pace ?? null;
  return {
    id: a.id,
    date: a.start_date_local.slice(0, 10),
    start_time_local: a.start_date_local.slice(11, 16) || null,
    type: a.type,
    title: a.name,
    duration_min: a.moving_time != null ? r(a.moving_time / 60, 1) : null,
    elapsed_min: a.elapsed_time != null ? r(a.elapsed_time / 60, 1) : null,
    distance_km: a.distance != null ? r(a.distance / 1000, 2) : null,
    distance_mi: a.distance != null ? r(a.distance / MI, 2) : null,
    elevation_gain_m: r(a.total_elevation_gain, 0),
    hr_avg: a.average_heartrate ?? null,
    hr_max: a.max_heartrate ?? null,
    pace_avg_min_per_km: paceMinPerKm(speed),
    pace_per_mi: paceStr(speed, "mi"),
    gap_min_per_km: paceMinPerKm(a.gap),
    gap_per_mi: paceStr(a.gap, "mi"),
    cadence_avg: r(numField(o, "average_cadence"), 0),
    power_avg: a.icu_average_watts ?? null,
    tss: a.icu_training_load ?? null,
    hr_load: numField(o, "hr_load"),
    pace_load: numField(o, "pace_load"),
    trimp: r(numField(o, "trimp"), 0),
    intensity: r(a.icu_intensity, 1),
    rpe: a.rpe ?? a.icu_rpe ?? null,
    feel: numField(o, "feel"),
    session_rpe: numField(o, "session_rpe"),
    decoupling_pct: r(numField(o, "decoupling"), 1),
    efficiency_factor: r(numField(o, "icu_efficiency_factor"), 3),
    calories: numField(o, "calories"),
    ctl_at_activity: r(numField(o, "icu_ctl"), 1),
    atl_at_activity: r(numField(o, "icu_atl"), 1),
    interval_summary: a.interval_summary ?? null,
    tags: a.tags ?? null,
    race: typeof o.race === "boolean" ? (o.race as boolean) : null,
    paired_event_id: numField(o, "paired_event_id"),
    notes: a.description ?? null,
  };
}

export type CoachWellness = {
  date: string;
  sleep_h: number | null;
  sleep_score: number | null;
  hrv: number | null;
  rhr: number | null;
  weight_kg: number | null;
  mood: number | null;
  fatigue: number | null;
  soreness: number | null;
  vo2max: number | null;
  // Plus any other non-null fields intervals.icu has (snake_cased), e.g.
  // sleep_quality, avg_sleeping_hr, readiness, stress, motivation, injury,
  // steps, sp_o2, respiration, hrv_sdnn, body_fat, kcal_consumed, comments...
  [extra: string]: unknown;
};

type FitnessPoint = { date: string; ctl: number | null; atl: number | null; tsb: number | null };

export type CoachFitnessForm = {
  ctl: number | null;
  atl: number | null;
  tsb: number | null;
  ramp_rate: number | null;
  last_updated: string | null;
  days: number;
  resolution: "daily" | "weekly";
  series: FitnessPoint[];
  /** @deprecated alias of `series`, kept for older prompts */
  series_90d?: FitnessPoint[];
};

export type CoachPlannedWorkout = {
  id: number;
  date: string;
  time_local?: string | null;
  category?: string | null;
  name: string | null | undefined;
  type: string | null | undefined;
  description: string | null | undefined;
  duration_min?: number | null;
  distance_km?: number | null;
  distance_mi?: number | null;
  load?: number | null;
  intensity?: number | null;
  tags?: string[] | null;
  color?: string | null;
  paired_activity_id?: string | null;
};

type HrZone = { zone: number; name: string; min_bpm: number; max_bpm: number };
type PaceZone = {
  zone: number;
  name: string;
  pct_threshold_min: number;
  pct_threshold_max: number | null;
  pace_slowest: string | null;
  pace_fastest: string | null;
};
type PowerZone = { zone: number; name: string; min_w: number | null; max_w: number | null; pct_ftp_min: number; pct_ftp_max: number | null };

export type CoachSportZones = {
  sport_types: string[];
  lthr: number | null;
  max_hr: number | null;
  threshold_pace: string | null;
  threshold_pace_mps: number | null;
  pace_units: string | null;
  ftp: number | null;
  hr_zones: HrZone[];
  pace_zones: PaceZone[];
  power_zones: PowerZone[];
  zone_times_use_gap: boolean | null;
};

export type CoachAthleteZones = {
  // Back-compat running summary (raw intervals.icu arrays)
  lthr: number | null;
  max_hr: number | null;
  resting_hr: number | null;
  weight_kg: number | null;
  threshold_pace_mps: number | null;
  threshold_pace_min_per_km: number | null;
  threshold_pace_per_mi: string | null;
  hr_zones: number[];
  pace_zones: number[];
  // Readable zone tables
  running: CoachSportZones | null;
  sports: CoachSportZones[];
};

function paceUnitsPer(units: string | null | undefined): "mi" | "km" | "100m" {
  if (!units) return "mi";
  if (units.includes("MILE")) return "mi";
  if (units.includes("100")) return "100m";
  return "km";
}

function buildSportZones(s: IntervalsSportSettings): CoachSportZones {
  const per = paceUnitsPer(s.pace_units);
  const hr = s.hr_zones ?? [];
  const hrZones: HrZone[] = hr.map((max, i) => ({
    zone: i + 1,
    name: s.hr_zone_names?.[i] ?? `Z${i + 1}`,
    min_bpm: i === 0 ? 0 : hr[i - 1] + 1,
    max_bpm: max,
  }));

  const pz = s.pace_zones ?? [];
  const tp = s.threshold_pace ?? null;
  const paceZones: PaceZone[] = pz.map((pctMax, i) => {
    const pctMin = i === 0 ? 0 : pz[i - 1];
    const open = pctMax >= 999;
    return {
      zone: i + 1,
      name: s.pace_zone_names?.[i] ?? `Z${i + 1}`,
      pct_threshold_min: pctMin,
      pct_threshold_max: open ? null : pctMax,
      // pace zones are % of threshold *speed*: higher % = faster
      pace_slowest: tp && pctMin > 0 ? paceStr((tp * pctMin) / 100, per) : null,
      pace_fastest: tp && !open ? paceStr((tp * pctMax) / 100, per) : null,
    };
  });

  const wz = s.power_zones ?? [];
  const ftp = s.ftp ?? null;
  const powerZones: PowerZone[] = wz.map((pctMax, i) => {
    const pctMin = i === 0 ? 0 : wz[i - 1];
    const open = pctMax >= 999;
    return {
      zone: i + 1,
      name: s.power_zone_names?.[i] ?? `Z${i + 1}`,
      pct_ftp_min: pctMin,
      pct_ftp_max: open ? null : pctMax,
      min_w: ftp ? Math.round((ftp * pctMin) / 100) : null,
      max_w: ftp && !open ? Math.round((ftp * pctMax) / 100) : null,
    };
  });

  return {
    sport_types: s.types,
    lthr: s.lthr ?? null,
    max_hr: s.max_hr ?? null,
    threshold_pace: paceStr(tp, per),
    threshold_pace_mps: tp,
    pace_units: s.pace_units ?? null,
    ftp,
    hr_zones: hrZones,
    pace_zones: paceZones,
    power_zones: powerZones,
    zone_times_use_gap: s.use_gap_zone_times ?? null,
  };
}

const WELLNESS_SKIP = new Set(["id", "locked", "updated", "tempWeight", "tempRestingHR"]);
const WELLNESS_CORE = new Set([
  "sleepSecs",
  "sleepScore",
  "hrv",
  "restingHR",
  "weight",
  "mood",
  "fatigue",
  "soreness",
  "vo2max",
]);

const KEY_DISTANCES: [string, number][] = [
  ["400m", 400],
  ["800m", 800],
  ["1k", 1000],
  ["1mi", MI],
  ["3k", 3000],
  ["2mi", 2 * MI],
  ["5k", 5000],
  ["10k", 10000],
  ["15k", 15000],
  ["10mi", 10 * MI],
  ["half", 21097.5],
  ["30k", 30000],
  ["marathon", 42195],
  ["50k", 50000],
];

const KEY_DURATIONS: [string, number][] = [
  ["1min", 60],
  ["5min", 300],
  ["10min", 600],
  ["20min", 1200],
  ["30min", 1800],
  ["60min", 3600],
  ["90min", 5400],
  ["2h", 7200],
];

function downsample(arr: (number | null)[], n: number): (number | null)[] {
  if (arr.length <= n) return arr;
  const out: (number | null)[] = [];
  const bucket = arr.length / n;
  for (let i = 0; i < n; i++) {
    const slice = arr.slice(Math.floor(i * bucket), Math.floor((i + 1) * bucket));
    const nums = slice.filter((v): v is number => typeof v === "number");
    out.push(nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null);
  }
  return out;
}

function isStravaStub(a: IntervalsActivity): boolean {
  const o = a as unknown as Record<string, unknown>;
  return !a.type && (o.source === "STRAVA" || typeof o._note === "string");
}

export type ActivityList = {
  range: { oldest: string; newest: string };
  count: number;
  activities: CoachActivity[];
  strava_only?: { count: number; dates: string[]; note: string };
};

function toActivityList(acts: IntervalsActivity[], oldest: string, newest: string): ActivityList {
  const stubs = acts.filter(isStravaStub);
  const real = acts.filter((a) => !isStravaStub(a)).map(toCoachActivity);
  const out: ActivityList = { range: { oldest, newest }, count: real.length, activities: real };
  if (stubs.length) {
    out.strava_only = {
      count: stubs.length,
      dates: stubs.map((a) => a.start_date_local.slice(0, 10)),
      note:
        "These activities were imported from Strava. Strava's API terms block intervals.icu from sharing them, so no data is available. Sync the watch (Garmin) directly to intervals.icu to make them visible.",
    };
  }
  return out;
}

// ---------- tools ----------

export function makeIntervalsTools({ client, athleteId, now = () => new Date() }: Deps) {
  return {
    async getRecentActivities({ days = 14 }: { days?: number } = {}): Promise<CoachActivity[]> {
      const today = now();
      const acts = await client.getActivities({
        athleteId,
        oldest: isoDate(shiftDays(today, -days)),
        newest: isoDate(today),
      });
      return acts.filter((a) => !isStravaStub(a)).map(toCoachActivity);
    },

    /** Activities for the last N days or an explicit date range, with Strava-only stubs summarized separately. */
    async listActivities({
      days = 14,
      start_date,
      end_date,
    }: { days?: number; start_date?: string; end_date?: string } = {}): Promise<ActivityList> {
      const today = now();
      const newest = end_date ?? isoDate(today);
      const oldest = start_date ?? isoDate(shiftDays(new Date(`${newest}T00:00:00Z`), -days));
      const acts = await client.getActivities({ athleteId, oldest, newest });
      return toActivityList(acts, oldest, newest);
    },

    async getActivityDetail({ activity_id, include_intervals = true }: { activity_id: string; include_intervals?: boolean }) {
      const [a, athlete, intervals] = await Promise.all([
        client.getActivity({ activityId: activity_id }),
        client.getAthlete({ athleteId }).catch(() => null),
        include_intervals ? client.getActivityIntervals({ activityId: activity_id }).catch(() => null) : Promise.resolve(null),
      ]);
      const o = a as unknown as Record<string, unknown>;
      const sport = athlete ? findSport(athlete.sportSettings, a.type) : undefined;
      const per = paceUnitsPer(sport?.pace_units);

      const icuIntervals = (intervals?.icu_intervals ?? []).map((iv) => {
        const x = iv as Record<string, unknown>;
        return dropEmpty({
          type: x.type ?? null,
          label: x.label ?? null,
          start_s: x.start_time ?? null,
          duration: hms(numField(x, "moving_time")),
          distance_mi: numField(x, "distance") != null ? r(numField(x, "distance")! / MI, 2) : null,
          distance_km: numField(x, "distance") != null ? r(numField(x, "distance")! / 1000, 2) : null,
          pace: paceStr(numField(x, "average_speed"), per),
          gap: paceStr(numField(x, "gap"), per),
          hr_avg: numField(x, "average_heartrate"),
          hr_max: numField(x, "max_heartrate"),
          cadence: r(numField(x, "average_cadence"), 0),
          watts: numField(x, "average_watts"),
          elev_gain_m: r(numField(x, "total_elevation_gain"), 0),
          gradient_pct: numField(x, "average_gradient") != null ? r(numField(x, "average_gradient")! * 100, 1) : null,
          zone: x.zone ?? null,
          intensity_pct: x.intensity ?? null,
          load: x.training_load ?? null,
          decoupling: x.decoupling ?? null,
        });
      });

      return {
        ...toCoachActivity(a),
        time_in_zones_sec: a.icu_hr_zone_times ?? null, // back-compat
        hr_zones_bpm: a.icu_hr_zones ?? null,
        hr_zone_minutes: labelZoneTimes(a.icu_hr_zone_times, sport?.hr_zone_names),
        pace_zone_minutes: labelZoneTimes(a.pace_zone_times, sport?.pace_zone_names),
        gap_zone_minutes: labelZoneTimes(a.gap_zone_times, sport?.pace_zone_names),
        power_zone_minutes: labelZoneTimes(
          Array.isArray(a.icu_zone_times)
            ? (a.icu_zone_times as { secs?: number }[]).map((z) => (typeof z === "number" ? z : z?.secs ?? null))
            : null,
          sport?.power_zone_names
        ),
        zone_times_use_gap: o.use_gap_zone_times ?? null,
        lthr_at_activity: numField(o, "lthr"),
        threshold_pace_at_activity: paceStr(numField(o, "threshold_pace"), per),
        polarization_index: numField(o, "polarization_index"),
        hr_recovery: o.icu_hrr ?? null,
        stride_m: r(numField(o, "average_stride"), 2),
        running_dynamics: dropEmpty({
          stance_time_ms: r(numField(o, "average_stance_time"), 0),
          stance_balance_pct: r(numField(o, "average_stance_time_balance"), 1),
          vertical_oscillation_mm: r(numField(o, "average_vertical_oscillation"), 1),
          vertical_ratio_pct: r(numField(o, "average_vertical_ratio"), 1),
          step_length_mm: r(numField(o, "average_step_length"), 0),
          leg_spring_stiffness: r(numField(o, "average_leg_spring_stiffness"), 1),
        }),
        power: dropEmpty({
          weighted_avg_watts: numField(o, "icu_weighted_avg_watts"),
          variability_index: r(numField(o, "icu_variability_index"), 2),
          ftp_used: numField(o, "icu_ftp"),
          power_hr: r(numField(o, "icu_power_hr"), 2),
          joules: numField(o, "icu_joules"),
        }),
        weather: dropEmpty({
          avg_temp_c: r(numField(o, "average_weather_temp") ?? numField(o, "average_temp"), 1),
          feels_like_c: r(numField(o, "average_feels_like"), 1),
          wind_speed: r(numField(o, "average_wind_speed"), 1),
          headwind_pct: r(numField(o, "headwind_percent"), 0),
          max_rain: numField(o, "max_rain"),
        }),
        elevation: dropEmpty({
          gain_m: r(a.total_elevation_gain, 0),
          loss_m: r(numField(o, "total_elevation_loss"), 0),
          min_m: r(numField(o, "min_altitude"), 0),
          max_m: r(numField(o, "max_altitude"), 0),
        }),
        compliance_pct: numField(o, "compliance"),
        device: pick(o, "device_name"),
        gear: pick(o, "gear"),
        source: pick(o, "source"),
        achievements: pick(o, "icu_achievements"),
        intervals: include_intervals ? icuIntervals : undefined,
        interval_groups: include_intervals
          ? (intervals?.icu_groups ?? []).map((g) => {
              const x = g as Record<string, unknown>;
              return dropEmpty({
                id: x.id ?? null,
                count: x.count ?? null,
                duration: hms(numField(x, "moving_time")),
                pace: paceStr(numField(x, "average_speed"), per),
                hr_avg: numField(x, "average_heartrate"),
              });
            })
          : undefined,
      };
    },

    /** Every field intervals.icu has for an activity (minus binary blobs and nulls). */
    async getActivityRaw({ activity_id }: { activity_id: string }) {
      const raw = await client.getActivityRaw({ activityId: activity_id });
      delete raw.skyline_chart_bytes;
      return dropEmpty(raw);
    },

    async getActivityStreams({
      activity_id,
      types = ["time", "distance", "heartrate", "velocity_smooth", "cadence", "altitude"],
      max_points = 150,
    }: {
      activity_id: string;
      types?: string[];
      max_points?: number;
    }) {
      const streams = await client.getActivityStreams({ activityId: activity_id, types });
      const cols: Record<string, (number | null)[]> = {};
      let originalPoints = 0;
      for (const s of streams) {
        if (!s.data) continue;
        originalPoints = Math.max(originalPoints, s.data.length);
        cols[s.type] = downsample(s.data, max_points);
      }
      const n = Math.max(0, ...Object.values(cols).map((c) => c.length));
      const rows = Array.from({ length: n }, (_, i) => {
        const row: Record<string, number | string | null> = {};
        for (const [k, arr] of Object.entries(cols)) {
          const v = arr[i];
          if (k === "velocity_smooth") {
            row.pace_per_mi = paceStr(v, "mi");
          } else if (k === "distance") {
            row.distance_mi = v != null ? r(v / MI, 2) : null;
          } else if (k === "time") {
            row.time = hms(v);
          } else {
            row[k] = r(v, 1);
          }
        }
        return row;
      });
      return {
        activity_id,
        original_points: originalPoints,
        returned_points: n,
        note: "Each row is an average over an equal slice of the activity.",
        rows,
      };
    },

    async getWellness({ days = 30 }: { days?: number } = {}): Promise<CoachWellness[]> {
      const today = now();
      const records = await client.getWellness({
        athleteId,
        oldest: isoDate(shiftDays(today, -days)),
        newest: isoDate(today),
      });
      return records.map((w) => {
        const o = w as unknown as Record<string, unknown>;
        const extra: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(o)) {
          if (WELLNESS_SKIP.has(k) || WELLNESS_CORE.has(k)) continue;
          if (v === null || v === undefined || (Array.isArray(v) && v.length === 0)) continue;
          extra[camelToSnake(k)] = typeof v === "number" ? r(v, 2) : v;
        }
        return {
          date: w.id,
          sleep_h: w.sleepSecs != null ? r(w.sleepSecs / 3600, 1) : null,
          sleep_score: w.sleepScore ?? null,
          hrv: w.hrv ?? null,
          rhr: w.restingHR ?? null,
          weight_kg: w.weight ?? null,
          mood: w.mood ?? null,
          fatigue: w.fatigue ?? null,
          soreness: w.soreness ?? null,
          vo2max: w.vo2max ?? null,
          ...extra,
        };
      });
    },

    async getFitnessForm({ days = 90 }: { days?: number } = {}): Promise<CoachFitnessForm> {
      const today = now();
      const records = await client.getWellness({
        athleteId,
        oldest: isoDate(shiftDays(today, -days)),
        newest: isoDate(today),
      });
      const sorted = [...records].sort((a, b) => a.id.localeCompare(b.id));
      const latest = sorted[sorted.length - 1];
      const ctl = latest?.ctl ?? null;
      const atl = latest?.atl ?? null;
      const tsb = ctl != null && atl != null ? Math.round((ctl - atl) * 10) / 10 : null;
      const daily: FitnessPoint[] = sorted.map((w) => ({
        date: w.id,
        ctl: r(w.ctl, 1),
        atl: r(w.atl, 1),
        tsb: w.ctl != null && w.atl != null ? Math.round((w.ctl - w.atl) * 10) / 10 : null,
      }));
      // Long ranges: one point per week (every 7th day counting back from the latest) to keep payloads small.
      const resolution: "daily" | "weekly" = days > 180 ? "weekly" : "daily";
      const series =
        resolution === "weekly" ? daily.filter((_, i) => (daily.length - 1 - i) % 7 === 0) : daily;
      return {
        ctl: r(ctl, 1),
        atl: r(atl, 1),
        tsb,
        ramp_rate: r(latest?.rampRate, 2),
        last_updated: latest?.id ?? null,
        days,
        resolution,
        series,
        ...(days === 90 ? { series_90d: series } : {}),
      };
    },

    async getPlannedWorkouts({
      days_ahead = 14,
      start_date,
      end_date,
      categories,
    }: {
      days_ahead?: number;
      start_date?: string;
      end_date?: string;
      categories?: string[];
    } = {}): Promise<CoachPlannedWorkout[]> {
      const today = now();
      const oldest = start_date ?? isoDate(today);
      const newest = end_date ?? isoDate(shiftDays(start_date ? new Date(`${start_date}T00:00:00Z`) : today, days_ahead));
      const events = await client.getEvents({ athleteId, oldest, newest, category: categories });
      return events.map((e) => ({
        id: e.id,
        date: e.start_date_local.slice(0, 10),
        time_local: e.start_date_local.slice(11, 16) || null,
        category: e.category ?? null,
        name: e.name,
        type: e.type,
        description: e.description ?? null,
        duration_min: e.moving_time != null ? r(e.moving_time / 60, 0) : null,
        distance_km: e.distance != null ? r(e.distance / 1000, 2) : null,
        distance_mi: e.distance != null ? r(e.distance / MI, 2) : null,
        load: e.icu_training_load ?? null,
        intensity: r(e.icu_intensity, 0),
        tags: e.tags ?? null,
        color: e.color ?? null,
        paired_activity_id: e.paired_activity_id ?? null,
      }));
    },

    async getAthleteZones(): Promise<CoachAthleteZones> {
      const athlete = await client.getAthlete({ athleteId });
      const runSettings = athlete.sportSettings.find((s) => s.types.includes("Run")) ?? athlete.sportSettings[0];
      const sports = athlete.sportSettings.map(buildSportZones);
      const running = runSettings ? buildSportZones(runSettings) : null;
      return {
        lthr: runSettings?.lthr ?? null,
        max_hr: runSettings?.max_hr ?? null,
        resting_hr: athlete.icu_resting_hr ?? null,
        weight_kg: r(athlete.icu_weight, 1),
        threshold_pace_mps: runSettings?.threshold_pace ?? null,
        threshold_pace_min_per_km: paceMinPerKm(runSettings?.threshold_pace ?? null),
        threshold_pace_per_mi: paceStr(runSettings?.threshold_pace ?? null, "mi"),
        hr_zones: runSettings?.hr_zones ?? [],
        pace_zones: runSettings?.pace_zones ?? [],
        running,
        sports,
      };
    },

    async getBestEfforts({ sport = "Run", period = "90d" }: { sport?: string; period?: string } = {}) {
      const [pace, hr, power] = await Promise.allSettled([
        client.getPaceCurves({ athleteId, type: sport, curves: period }),
        client.getHrCurves({ athleteId, type: sport, curves: period }),
        client.getPowerCurves({ athleteId, type: sport, curves: period }),
      ]);

      const paceCurve = pace.status === "fulfilled" ? pace.value.list?.[0] : undefined;
      const paceBests = paceCurve
        ? KEY_DISTANCES.flatMap(([label, meters]) => {
            const i = paceCurve.distance.findIndex((d) => Math.abs(d - meters) / meters < 0.005);
            if (i < 0 || paceCurve.values[i] == null) return [];
            const secs = paceCurve.values[i];
            return [
              {
                distance: label,
                time: hms(secs),
                pace_per_mi: paceStr(meters / secs, "mi"),
                pace_per_km: paceStr(meters / secs, "km"),
                activity_id: paceCurve.activity_id?.[i] ?? null,
              },
            ];
          })
        : [];
      const cs = (paceCurve?.paceModels ?? []).find((m) => (m as { type?: string }).type === "CS") as
        | { criticalSpeed?: number; dPrime?: number }
        | undefined;

      const durBests = (
        res: PromiseSettledResult<{ list: { secs: number[]; values: number[]; activity_id?: string[] }[] }>,
        unit: string
      ) => {
        const c = res.status === "fulfilled" ? res.value.list?.[0] : undefined;
        if (!c?.secs?.length) return [];
        return KEY_DURATIONS.flatMap(([label, secs]) => {
          const i = c.secs.indexOf(secs);
          if (i < 0 || c.values[i] == null || c.values[i] === 0) return [];
          return [{ duration: label, [unit]: c.values[i], activity_id: c.activity_id?.[i] ?? null }];
        });
      };

      return {
        sport,
        period: paceCurve?.label ?? period,
        start: paceCurve?.start_date_local?.slice(0, 10) ?? null,
        end: paceCurve?.end_date_local?.slice(0, 10) ?? null,
        pace_bests: paceBests,
        critical_speed: cs?.criticalSpeed
          ? {
              pace_per_mi: paceStr(cs.criticalSpeed, "mi"),
              pace_per_km: paceStr(cs.criticalSpeed, "km"),
              mps: r(cs.criticalSpeed, 3),
              d_prime_m: r(cs.dPrime, 0),
            }
          : null,
        hr_bests: durBests(hr, "bpm"),
        power_bests: durBests(power, "watts"),
      };
    },

    async getTrainingSummary({ weeks = 8 }: { weeks?: number } = {}) {
      const today = now();
      const rows = await client.getAthleteSummary({
        athleteId,
        start: isoDate(shiftDays(today, -7 * weeks)),
        end: isoDate(today),
      });
      return rows
        .map((w) => {
          const byCat = Array.isArray(w.byCategory) ? (w.byCategory as Record<string, unknown>[]) : [];
          return {
            week_start: w.date ?? null,
            count: w.count ?? 0,
            moving_h: r(numField(w, "moving_time") != null ? numField(w, "moving_time")! / 3600 : null, 1),
            distance_mi: r(numField(w, "distance") != null ? numField(w, "distance")! / MI : null, 1),
            distance_km: r(numField(w, "distance") != null ? numField(w, "distance")! / 1000 : null, 1),
            elevation_m: r(numField(w, "total_elevation_gain"), 0),
            load: w.training_load ?? null,
            srpe: w.srpe ?? null,
            calories: w.calories ?? null,
            fitness_ctl: r(numField(w, "fitness"), 1),
            fatigue_atl: r(numField(w, "fatigue"), 1),
            form_tsb: r(numField(w, "form"), 1),
            ramp_rate: r(numField(w, "rampRate"), 2),
            weight_kg: r(numField(w, "weight"), 1),
            time_in_zones_min: Array.isArray(w.timeInZones)
              ? (w.timeInZones as number[]).map((s) => r(s / 60, 0))
              : null,
            by_sport: byCat
              .filter((c) => (c.count as number) > 0)
              .map((c) => ({
                sport: c.category,
                count: c.count,
                moving_h: r(numField(c, "moving_time") != null ? numField(c, "moving_time")! / 3600 : null, 1),
                distance_mi: r(numField(c, "distance") != null ? numField(c, "distance")! / MI : null, 1),
                elevation_m: r(numField(c, "total_elevation_gain"), 0),
                load: c.training_load ?? null,
              })),
          };
        })
        .sort((a, b) => String(a.week_start).localeCompare(String(b.week_start)));
    },

    async getGear({ include_retired = false }: { include_retired?: boolean } = {}) {
      const gear = await client.getGear({ athleteId });
      return gear
        .filter((g) => !g.component && (include_retired || !g.retired))
        .map((g) =>
          dropEmpty({
            id: g.id,
            type: g.type,
            name: g.name,
            distance_mi: numField(g, "distance") != null ? r(numField(g, "distance")! / MI, 1) : null,
            distance_km: numField(g, "distance") != null ? r(numField(g, "distance")! / 1000, 1) : null,
            hours: numField(g, "time") != null ? r(numField(g, "time")! / 3600, 1) : null,
            activities: g.activities ?? null,
            purchased: g.purchased ?? null,
            retired: g.retired ?? null,
            notes: g.notes ?? null,
            reminders: g.reminders ?? null,
          })
        );
    },

    async searchActivities({
      query,
      limit = 10,
      days = 365,
      start_date,
      end_date,
    }: {
      query: string;
      limit?: number;
      days?: number;
      start_date?: string;
      end_date?: string;
    }): Promise<CoachActivity[]> {
      const today = now();
      const newest = end_date ?? isoDate(today);
      const oldest = start_date ?? isoDate(shiftDays(new Date(`${newest}T00:00:00Z`), -days));
      const acts = (await client.getActivities({ athleteId, oldest, newest })).filter((a) => !isStravaStub(a));
      const q = query.toLowerCase();
      return acts
        .filter(
          (a) =>
            (a.name ?? "").toLowerCase().includes(q) ||
            (a.description ?? "").toLowerCase().includes(q) ||
            (a.tags ?? []).some((t) => t.toLowerCase().includes(q))
        )
        .slice(0, limit)
        .map(toCoachActivity);
    },
  };
}

export type IntervalsTools = ReturnType<typeof makeIntervalsTools>;
