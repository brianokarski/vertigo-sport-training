import * as Papa from "papaparse";
import type { CoachDropbox } from "../dropbox";

type Deps = {
  dbx: CoachDropbox;
  now?: () => Date;
};

type RawRow = {
  Date: string;
  Workout?: string;
  Exercise: string;
  "Set Order"?: string;
  Weight?: string;
  Reps?: string;
  Notes?: string;
};

export type LiftSet = {
  reps: number;
  weight_lbs: number;
  note?: string;
};

export type LiftSession = {
  date: string;
  workout?: string;
  exercise: string;
  sets: LiftSet[];
};

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function shiftDays(d: Date, deltaDays: number): Date {
  const out = new Date(d);
  out.setUTCDate(out.getUTCDate() + deltaDays);
  return out;
}

async function loadAllSessions(dbx: CoachDropbox): Promise<LiftSession[]> {
  const folder = `${dbx.coachRoot}/lifting`;
  const names = await dbx.listFolder(folder);
  const csvNames = names.filter((n) => n.toLowerCase().endsWith(".csv"));
  if (csvNames.length === 0) return [];

  const sessions = new Map<string, LiftSession>();
  for (const name of csvNames) {
    const content = await dbx.download(`${folder}/${name}`);
    const parsed = Papa.parse<RawRow>(content, {
      header: true,
      skipEmptyLines: true,
    });
    for (const row of parsed.data) {
      if (!row.Date || !row.Exercise || !row.Weight || !row.Reps) continue;
      const key = `${row.Date}::${row.Exercise}`;
      let session = sessions.get(key);
      if (!session) {
        session = { date: row.Date, workout: row.Workout, exercise: row.Exercise, sets: [] };
        sessions.set(key, session);
      }
      const set: LiftSet = {
        reps: Number(row.Reps),
        weight_lbs: Number(row.Weight),
      };
      if (row.Notes && row.Notes.trim()) set.note = row.Notes.trim();
      session.sets.push(set);
    }
  }
  return Array.from(sessions.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function makeLiftsTools({ dbx, now = () => new Date() }: Deps) {
  return {
    async getRecentLifts({ days = 30 }: { days?: number } = {}): Promise<LiftSession[]> {
      const all = await loadAllSessions(dbx);
      const oldest = isoDate(shiftDays(now(), -days));
      return all.filter((s) => s.date >= oldest);
    },

    async getPrHistory({ exercise }: { exercise: string }) {
      const all = await loadAllSessions(dbx);
      const matches = all.filter((s) => s.exercise.toLowerCase() === exercise.toLowerCase());
      const history = matches.map((s) => {
        const heaviest = Math.max(...s.sets.map((set) => set.weight_lbs));
        const heaviestSet = s.sets.find((set) => set.weight_lbs === heaviest)!;
        return { date: s.date, weight_lbs: heaviest, reps: heaviestSet.reps };
      });
      const all_time_max_lbs = history.length ? Math.max(...history.map((h) => h.weight_lbs)) : 0;
      const last = matches[matches.length - 1];
      const current_working_weight_lbs = last ? Math.max(...last.sets.map((set) => set.weight_lbs)) : 0;
      // Epley 1RM estimate using best (weight, reps) ever
      let estimated_1rm_lbs = 0;
      for (const h of history) {
        const epley = h.weight_lbs * (1 + h.reps / 30);
        if (epley > estimated_1rm_lbs) estimated_1rm_lbs = epley;
      }
      return {
        exercise,
        all_time_max_lbs,
        current_working_weight_lbs,
        estimated_1rm_lbs: Math.round(estimated_1rm_lbs * 10) / 10,
        history,
      };
    },

    async getProgramSummary() {
      const all = await loadAllSessions(dbx);
      if (all.length === 0) {
        return {
          program_name: null,
          last_session_date: null,
          session_count_30d: 0,
          unique_dates_30d: [] as string[],
        };
      }
      const programs = new Set(all.map((s) => s.workout).filter(Boolean));
      const dates = Array.from(new Set(all.map((s) => s.date))).sort();
      const last_session_date = dates[dates.length - 1];
      const oldest = isoDate(shiftDays(now(), -30));
      const recent = dates.filter((d) => d >= oldest);
      return {
        program_name: programs.size === 1 ? Array.from(programs)[0] : null,
        last_session_date,
        session_count_30d: recent.length,
        unique_dates_30d: recent,
      };
    },
  };
}

export type LiftsTools = ReturnType<typeof makeLiftsTools>;
