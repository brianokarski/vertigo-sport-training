import type { IntervalsClient } from "../../intervals/client";

type Deps = {
  client: IntervalsClient;
  athleteId: string;
  now?: () => Date;
};

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function shiftDays(d: Date, deltaDays: number): Date {
  const out = new Date(d);
  out.setUTCDate(out.getUTCDate() + deltaDays);
  return out;
}

export type CoachActivity = {
  id: number;
  date: string;
  type: string | null | undefined;
  title: string | null | undefined;
  duration_min: number | null;
  distance_km: number | null;
  elevation_gain_m: number | null;
  hr_avg: number | null;
  hr_max: number | null;
  pace_avg_min_per_km: number | null;
  gap_min_per_km: number | null;
  power_avg: number | null;
  tss: number | null;
  intensity: number | null;
  rpe: number | null;
  notes: string | null;
};

function paceMinPerKm(metersPerSec: number | null | undefined): number | null {
  if (!metersPerSec || metersPerSec <= 0) return null;
  // sec per km / 60 = min per km
  return Math.round((1000 / metersPerSec / 60) * 100) / 100;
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
};

export type CoachFitnessForm = {
  ctl: number | null;
  atl: number | null;
  tsb: number | null;
  ramp_rate: number | null;
  last_updated: string | null;
  series_90d: { date: string; ctl: number | null; atl: number | null; tsb: number | null }[];
};

export type CoachPlannedWorkout = {
  id: number;
  date: string;
  name: string | null | undefined;
  type: string | null | undefined;
  description: string | null | undefined;
};

export type CoachAthleteZones = {
  lthr: number | null;
  max_hr: number | null;
  threshold_pace_mps: number | null;
  threshold_pace_min_per_km: number | null;
  hr_zones: number[];
  pace_zones: number[];
};

export function makeIntervalsTools({ client, athleteId, now = () => new Date() }: Deps) {
  return {
    async getRecentActivities({ days = 14 }: { days?: number } = {}): Promise<CoachActivity[]> {
      const today = now();
      const oldest = isoDate(shiftDays(today, -days));
      const newest = isoDate(today);
      const acts = await client.getActivities({ athleteId, oldest, newest });
      return acts.map((a) => ({
        id: a.id,
        date: a.start_date_local.slice(0, 10),
        type: a.type,
        title: a.name,
        duration_min: a.moving_time != null ? Math.round((a.moving_time / 60) * 10) / 10 : null,
        distance_km: a.distance != null ? Math.round((a.distance / 1000) * 100) / 100 : null,
        elevation_gain_m: a.total_elevation_gain ?? null,
        hr_avg: a.average_heartrate ?? null,
        hr_max: a.max_heartrate ?? null,
        pace_avg_min_per_km: paceMinPerKm(a.icu_pace),
        gap_min_per_km: paceMinPerKm(a.gap),
        power_avg: a.icu_average_watts ?? null,
        tss: a.icu_training_load ?? null,
        intensity: a.icu_intensity ?? null,
        rpe: a.rpe ?? null,
        notes: a.description ?? null,
      }));
    },

    async getActivityDetail({ activity_id }: { activity_id: string }) {
      const a = await client.getActivity({ activityId: activity_id });
      return {
        id: a.id,
        date: a.start_date_local.slice(0, 10),
        type: a.type,
        title: a.name,
        duration_min: a.moving_time != null ? Math.round((a.moving_time / 60) * 10) / 10 : null,
        distance_km: a.distance != null ? Math.round((a.distance / 1000) * 100) / 100 : null,
        elevation_gain_m: a.total_elevation_gain ?? null,
        hr_avg: a.average_heartrate ?? null,
        hr_max: a.max_heartrate ?? null,
        pace_avg_min_per_km: paceMinPerKm(a.icu_pace),
        gap_min_per_km: paceMinPerKm(a.gap),
        power_avg: a.icu_average_watts ?? null,
        tss: a.icu_training_load ?? null,
        intensity: a.icu_intensity ?? null,
        rpe: a.rpe ?? null,
        notes: a.description ?? null,
        time_in_zones_sec: a.icu_hr_zone_times ?? null,
      };
    },

    async getWellness({ days = 30 }: { days?: number } = {}): Promise<CoachWellness[]> {
      const today = now();
      const oldest = isoDate(shiftDays(today, -days));
      const newest = isoDate(today);
      const records = await client.getWellness({ athleteId, oldest, newest });
      return records.map((w) => ({
        date: w.id,
        sleep_h: w.sleepSecs != null ? Math.round((w.sleepSecs / 3600) * 10) / 10 : null,
        sleep_score: w.sleepScore ?? null,
        hrv: w.hrv ?? null,
        rhr: w.restingHR ?? null,
        weight_kg: w.weight ?? null,
        mood: w.mood ?? null,
        fatigue: w.fatigue ?? null,
        soreness: w.soreness ?? null,
        vo2max: w.vo2max ?? null,
      }));
    },

    async getFitnessForm(): Promise<CoachFitnessForm> {
      const today = now();
      const oldest = isoDate(shiftDays(today, -90));
      const newest = isoDate(today);
      const records = await client.getWellness({ athleteId, oldest, newest });
      const sorted = [...records].sort((a, b) => a.id.localeCompare(b.id));
      const latest = sorted[sorted.length - 1];
      const ctl = latest?.ctl ?? null;
      const atl = latest?.atl ?? null;
      const tsb = ctl != null && atl != null ? Math.round((ctl - atl) * 10) / 10 : null;
      return {
        ctl,
        atl,
        tsb,
        ramp_rate: latest?.rampRate ?? null,
        last_updated: latest?.id ?? null,
        series_90d: sorted.map((w) => ({
          date: w.id,
          ctl: w.ctl ?? null,
          atl: w.atl ?? null,
          tsb: w.ctl != null && w.atl != null ? Math.round((w.ctl - w.atl) * 10) / 10 : null,
        })),
      };
    },

    async getPlannedWorkouts({ days_ahead = 14 }: { days_ahead?: number } = {}): Promise<CoachPlannedWorkout[]> {
      const today = now();
      const oldest = isoDate(today);
      const newest = isoDate(shiftDays(today, days_ahead));
      const events = await client.getEvents({ athleteId, oldest, newest });
      return events.map((e) => ({
        id: e.id,
        date: e.start_date_local.slice(0, 10),
        name: e.name,
        type: e.type,
        description: e.description ?? null,
      }));
    },

    async getAthleteZones(): Promise<CoachAthleteZones> {
      const athlete = await client.getAthlete({ athleteId });
      const run = athlete.sportSettings.find((s) => s.types.includes("Run")) ?? athlete.sportSettings[0];
      return {
        lthr: run?.lthr ?? null,
        max_hr: run?.maxHr ?? null,
        threshold_pace_mps: run?.thresholdPace ?? null,
        threshold_pace_min_per_km: paceMinPerKm(run?.thresholdPace ?? null),
        hr_zones: run?.hrZones ?? [],
        pace_zones: run?.paceZones ?? [],
      };
    },

    async searchActivities({ query, limit = 10 }: { query: string; limit?: number }): Promise<CoachActivity[]> {
      const today = now();
      const oldest = isoDate(shiftDays(today, -365));
      const newest = isoDate(today);
      const acts = await client.getActivities({ athleteId, oldest, newest });
      const q = query.toLowerCase();
      const matches = acts.filter(
        (a) =>
          (a.name ?? "").toLowerCase().includes(q) ||
          (a.description ?? "").toLowerCase().includes(q)
      );
      return matches.slice(0, limit).map((a) => ({
        id: a.id,
        date: a.start_date_local.slice(0, 10),
        type: a.type,
        title: a.name,
        duration_min: a.moving_time != null ? Math.round((a.moving_time / 60) * 10) / 10 : null,
        distance_km: a.distance != null ? Math.round((a.distance / 1000) * 100) / 100 : null,
        elevation_gain_m: a.total_elevation_gain ?? null,
        hr_avg: a.average_heartrate ?? null,
        hr_max: a.max_heartrate ?? null,
        pace_avg_min_per_km: paceMinPerKm(a.icu_pace),
        gap_min_per_km: paceMinPerKm(a.gap),
        power_avg: a.icu_average_watts ?? null,
        tss: a.icu_training_load ?? null,
        intensity: a.icu_intensity ?? null,
        rpe: a.rpe ?? null,
        notes: a.description ?? null,
      }));
    },
  };
}

export type IntervalsTools = ReturnType<typeof makeIntervalsTools>;
