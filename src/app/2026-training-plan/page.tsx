"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PFITZ_BASE_60_PLAN } from "@/data/training-plans/pfitz-base-60";
import { SADDLES_2026_PLAN } from "@/data/training-plans/saddles-2026";
import type { Week, Workout, Phase, WorkoutType, TrainingPlan } from "@/data/training-plans/types";

// ── Workout type colors ──
const workoutColors: Record<WorkoutType, { bg: string; text: string; border: string }> = {
  rest:             { bg: 'bg-neutral-50',  text: 'text-neutral-400', border: 'border-neutral-200' },
  recovery:         { bg: 'bg-neutral-100', text: 'text-neutral-600', border: 'border-neutral-200' },
  ga:               { bg: 'bg-blue-50',     text: 'text-blue-700',    border: 'border-blue-200' },
  'ga-strides':     { bg: 'bg-blue-50',     text: 'text-blue-700',    border: 'border-blue-200' },
  endurance:        { bg: 'bg-green-50',    text: 'text-green-700',   border: 'border-green-200' },
  lt:               { bg: 'bg-amber-50',    text: 'text-amber-700',   border: 'border-amber-200' },
  vo2max:           { bg: 'bg-red-50',      text: 'text-red-700',     border: 'border-red-200' },
  mp:               { bg: 'bg-orange-50',   text: 'text-orange-700',  border: 'border-orange-200' },
  'medium-long':    { bg: 'bg-emerald-50',  text: 'text-emerald-700', border: 'border-emerald-200' },
  long:             { bg: 'bg-teal-50',     text: 'text-teal-700',    border: 'border-teal-200' },
  'trail-long':     { bg: 'bg-lime-50',     text: 'text-lime-800',    border: 'border-lime-300' },
  race:             { bg: 'bg-purple-50',   text: 'text-purple-700',  border: 'border-purple-300' },
  'tune-up':        { bg: 'bg-violet-50',   text: 'text-violet-700',  border: 'border-violet-200' },
  'dress-rehearsal':{ bg: 'bg-fuchsia-50',  text: 'text-fuchsia-700', border: 'border-fuchsia-200' },
};

const workoutLabels: Record<WorkoutType, string> = {
  rest: 'REST',
  recovery: 'RECOVERY',
  ga: 'GA',
  'ga-strides': 'GA+STRIDES',
  endurance: 'ENDURANCE',
  lt: 'LT',
  vo2max: 'VO2MAX',
  mp: 'MP',
  'medium-long': 'MED-LONG',
  long: 'LONG',
  'trail-long': 'TRAIL',
  race: 'RACE',
  'tune-up': 'TUNE-UP',
  'dress-rehearsal': 'DRESS REH.',
};

// ── Phase colors ──
const phaseColors: Record<string, { bg: string; text: string; border: string }> = {
  'Base':                { bg: 'bg-sky-100',    text: 'text-sky-800',    border: 'border-sky-300' },
  'Build':               { bg: 'bg-amber-100',  text: 'text-amber-800',  border: 'border-amber-300' },
  'Peak':                { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' },
  'Extended Endurance':  { bg: 'bg-sky-100',    text: 'text-sky-800',    border: 'border-sky-300' },
  'Endurance':           { bg: 'bg-green-100',  text: 'text-green-800',  border: 'border-green-300' },
  'LT + Endurance':      { bg: 'bg-amber-100',  text: 'text-amber-800',  border: 'border-amber-300' },
  'Race Prep':           { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' },
  'Taper':               { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300' },
};

// ── Plan progress helper ──
type PlanProgress = {
  currentIndex: number | null; // week in progress today, if any
  completedWeeks: number;
  status: 'upcoming' | 'active' | 'complete';
};

function getPlanProgress(allWeeks: { dateRange: string; year: number }[]): PlanProgress {
  const today = new Date();
  let completedWeeks = 0;

  for (let i = 0; i < allWeeks.length; i++) {
    const { dateRange, year } = allWeeks[i];
    const [startStr, endStr] = dateRange.split(' – ');
    const startDate = new Date(`${startStr}, ${year}`);
    const endDate = new Date(`${endStr}, ${year}`);
    endDate.setHours(23, 59, 59, 999);

    if (today >= startDate && today <= endDate) {
      return { currentIndex: i, completedWeeks: i, status: 'active' };
    }
    if (today > endDate) completedWeeks = i + 1;
  }
  if (completedWeeks === allWeeks.length) return { currentIndex: null, completedWeeks, status: 'complete' };
  return { currentIndex: null, completedWeeks, status: completedWeeks > 0 ? 'active' : 'upcoming' };
}

function WorkoutBadge({ type }: { type: WorkoutType }) {
  const c = workoutColors[type];
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 text-[9px] font-medium tracking-wide border ${c.bg} ${c.text} ${c.border}`}
      style={{ fontFamily: 'var(--font-mono)' }}>
      {workoutLabels[type]}
    </span>
  );
}

function WorkoutRow({ workout }: { workout: Workout }) {
  const isRest = workout.type === 'rest';
  return (
    <div className={`py-3 ${isRest ? 'opacity-40' : ''}`}>
      <div className="flex items-start gap-3">
        <div className="w-8 shrink-0 text-[11px] text-neutral-400 pt-0.5" style={{ fontFamily: 'var(--font-mono)' }}>
          {workout.day}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <WorkoutBadge type={workout.type} />
            {workout.distance && (
              <span className="text-[11px] text-neutral-500" style={{ fontFamily: 'var(--font-mono)' }}>
                {workout.distance}mi
              </span>
            )}
          </div>
          <div className="text-sm text-neutral-900">{workout.title}</div>
          {workout.description && (
            <div className="text-[12px] text-neutral-500 mt-0.5">{workout.description}</div>
          )}
        </div>
      </div>

      {/* Trail spec */}
      {workout.trail && (
        <div className="ml-11 mt-2 p-3 bg-lime-50 border border-lime-200">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] font-medium tracking-wide text-lime-800 uppercase" style={{ fontFamily: 'var(--font-mono)' }}>
              Trail Specs
            </span>
            <span className="text-[11px] font-medium text-lime-900" style={{ fontFamily: 'var(--font-mono)' }}>
              {workout.trail.vertTarget.toLocaleString()}ft vert
            </span>
          </div>
          <div className="text-[12px] text-neutral-700">{workout.trail.terrain}</div>
          {workout.trail.notes && (
            <div className="text-[12px] text-neutral-500 mt-1 italic">{workout.trail.notes}</div>
          )}
        </div>
      )}
    </div>
  );
}

function WeekCard({ week, isCurrent, isPast, scrollRef }: { week: Week; isCurrent: boolean; isPast: boolean; scrollRef?: React.RefObject<HTMLDivElement | null> }) {
  const [open, setOpen] = useState(isCurrent);
  const pc = phaseColors[week.phase] ?? { bg: 'bg-neutral-100', text: 'text-neutral-800', border: 'border-neutral-300' };
  const runDays = week.workouts.filter(w => w.type !== 'rest');
  const trailRun = week.workouts.find(w => w.trail);

  return (
    <div
      ref={isCurrent ? scrollRef : undefined}
      className={`border transition-colors scroll-mt-24 ${
      isCurrent
        ? 'border-neutral-900 ring-2 ring-neutral-900'
        : isPast
          ? 'border-neutral-200 bg-neutral-50/50'
          : 'border-neutral-200 hover:border-neutral-400'
    }`}>
      {/* Collapsed header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left p-4 md:p-5 flex items-center gap-4 cursor-pointer"
      >
        {/* Week number */}
        <div className={`shrink-0 w-10 h-10 flex items-center justify-center border ${
          isCurrent ? 'border-neutral-900 bg-neutral-900' : 'border-neutral-200'
        }`}>
          <span className={`heading-lg text-lg ${isCurrent ? 'text-white' : ''}`}>{week.weekNumber}</span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-medium tracking-wide border ${pc.bg} ${pc.text} ${pc.border}`}
              style={{ fontFamily: 'var(--font-mono)' }}>
              {week.phase.toUpperCase()}
            </span>
            <span className="text-[12px] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
              {week.dateRange}
            </span>
            {isCurrent && (
              <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-medium tracking-wide bg-neutral-900 text-white"
                style={{ fontFamily: 'var(--font-mono)' }}>
                CURRENT WEEK
              </span>
            )}
            {isPast && (
              <span className="text-[10px] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
                ✓
              </span>
            )}
          </div>
          {/* Quick summary on desktop */}
          <div className="hidden md:flex items-center gap-3 mt-1.5">
            {runDays.slice(0, 4).map((w, i) => (
              <WorkoutBadge key={i} type={w.type} />
            ))}
            {runDays.length > 4 && (
              <span className="text-[10px] text-neutral-400">+{runDays.length - 4} more</span>
            )}
          </div>
        </div>

        {/* Miles + vert */}
        <div className="shrink-0 text-right">
          <div className="heading-lg text-lg">{week.targetMiles}</div>
          <div className="label-uppercase">miles</div>
        </div>
        {trailRun?.trail && (
          <div className="shrink-0 text-right hidden sm:block">
            <div className="heading-lg text-lg text-lime-700">{trailRun.trail.vertTarget.toLocaleString()}</div>
            <div className="label-uppercase">ft vert</div>
          </div>
        )}

        {/* Chevron */}
        <div className="shrink-0 text-neutral-400 ml-1">
          <svg
            className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {/* Expanded content */}
      {open && (
        <div className="border-t border-neutral-200 px-4 md:px-5 pb-4 md:pb-5">
          <div className="divide-y divide-neutral-100">
            {week.workouts.map((w, i) => (
              <WorkoutRow key={i} workout={w} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Progress bar ──
function ProgressBar({ completedWeeks, totalWeeks, complete, raceLabel }: {
  completedWeeks: number;
  totalWeeks: number;
  complete: boolean;
  raceLabel: string;
}) {
  const pct = Math.round((completedWeeks / totalWeeks) * 100);

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-2">
        <div className="label-uppercase">Progress</div>
        <div className="text-[12px] text-neutral-500" style={{ fontFamily: 'var(--font-mono)' }}>
          {complete
            ? `Plan complete — ${raceLabel}`
            : `${completedWeeks}/${totalWeeks} weeks completed (${pct}%)`}
        </div>
      </div>
      <div className="h-2 bg-neutral-100 w-full">
        <div
          className="h-2 bg-neutral-900 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// ── Plan section ──
function PlanSection({ plan, label, globalOffset, currentGlobalIndex, completedWeeks, scrollRef }: {
  plan: TrainingPlan;
  label: string;
  globalOffset: number;
  currentGlobalIndex: number | null;
  completedWeeks: number;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const totalMiles = plan.weeks.reduce((sum, w) => sum + w.targetMiles, 0);
  const peakMiles = Math.max(...plan.weeks.map(w => w.targetMiles));
  const peakVert = Math.max(
    ...plan.weeks.map(w => {
      const trail = w.workouts.find(wo => wo.trail);
      return trail?.trail?.vertTarget ?? 0;
    })
  );

  // Build phase timeline from the plan's actual phases
  const phaseGroups: { phase: string; startWk: number; endWk: number }[] = [];
  for (const week of plan.weeks) {
    const last = phaseGroups[phaseGroups.length - 1];
    if (last && last.phase === week.phase) {
      last.endWk = week.weekNumber;
    } else {
      phaseGroups.push({ phase: week.phase, startWk: week.weekNumber, endWk: week.weekNumber });
    }
  }

  return (
    <div className="mb-16">
      {/* Section header */}
      <div className="mb-8">
        <div className="label-uppercase mb-2">{label}</div>
        <h2 className="heading-xl text-3xl md:text-4xl mb-3">{plan.name}</h2>
        <div className="text-sm text-neutral-500 mb-4" style={{ fontFamily: 'var(--font-mono)' }}>
          {plan.weeks[0]?.dateRange.split(' – ')[0]} – {plan.weeks[plan.weeks.length - 1]?.dateRange.split(' – ')[1]}
          {plan.race && ` • ${plan.race.name} (${plan.race.distance})`}
        </div>
        <div className="flex flex-wrap gap-6 text-center">
          <div>
            <div className="heading-lg text-xl">{plan.weeks.length}</div>
            <div className="label-uppercase">Weeks</div>
          </div>
          <div className="h-8 w-px bg-neutral-200" />
          <div>
            <div className="heading-lg text-xl">{totalMiles.toLocaleString()}</div>
            <div className="label-uppercase">Miles</div>
          </div>
          <div className="h-8 w-px bg-neutral-200" />
          <div>
            <div className="heading-lg text-xl">{peakMiles}</div>
            <div className="label-uppercase">Peak MPW</div>
          </div>
          {peakVert > 0 && (
            <>
              <div className="h-8 w-px bg-neutral-200" />
              <div>
                <div className="heading-lg text-xl text-lime-700">{peakVert.toLocaleString()}</div>
                <div className="label-uppercase">Peak Vert</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Phase Timeline */}
      <div className="mb-6">
        <div className="flex gap-1">
          {phaseGroups.map(({ phase, startWk, endWk }) => {
            const pc = phaseColors[phase] ?? { bg: 'bg-neutral-100', text: 'text-neutral-800', border: 'border-neutral-300' };
            const span = endWk - startWk + 1;
            return (
              <div
                key={`${phase}-${startWk}`}
                className={`${pc.bg} ${pc.text} border ${pc.border} px-3 py-2 text-center`}
                style={{ flex: span }}
              >
                <div className="text-[10px] font-medium tracking-wide uppercase truncate" style={{ fontFamily: 'var(--font-mono)' }}>
                  {phase}
                </div>
                <div className="text-[10px] opacity-60" style={{ fontFamily: 'var(--font-mono)' }}>
                  Wk {startWk === endWk ? startWk : `${startWk}–${endWk}`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Week Cards */}
      <div className="space-y-2">
        {plan.weeks.map((week, i) => {
          const globalIndex = globalOffset + i;
          return (
            <WeekCard
              key={week.weekNumber}
              week={week}
              isCurrent={currentGlobalIndex === globalIndex}
              isPast={globalIndex < completedWeeks}
              scrollRef={currentGlobalIndex === globalIndex ? scrollRef : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function BaseBuildingPage() {
  const basePlan = PFITZ_BASE_60_PLAN;
  const racePlan = SADDLES_2026_PLAN;
  const currentWeekRef = useRef<HTMLDivElement>(null);

  const totalWeeks = basePlan.weeks.length + racePlan.weeks.length;
  const totalMiles = basePlan.weeks.reduce((sum, w) => sum + w.targetMiles, 0)
    + racePlan.weeks.reduce((sum, w) => sum + w.targetMiles, 0);

  // Build combined week list for current-week detection
  const allWeeks = [
    ...basePlan.weeks.map(w => ({ dateRange: w.dateRange, year: parseInt(basePlan.startDate.split('-')[0]) })),
    ...racePlan.weeks.map(w => ({ dateRange: w.dateRange, year: parseInt(racePlan.startDate.split('-')[0]) })),
  ];
  const progress = getPlanProgress(allWeeks);
  const currentGlobalIndex = progress.currentIndex;
  const race = racePlan.race ?? { name: 'Race', date: racePlan.startDate };
  const raceDay = new Date(`${race.date}T12:00:00`);
  const raceDayShort = raceDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const raceLabel = `${race.name}, ${raceDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  // Auto-scroll to current week on mount
  useEffect(() => {
    if (currentWeekRef.current) {
      setTimeout(() => {
        currentWeekRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    }
  }, []);

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* Header */}
      <header className="py-6 px-6 border-b border-neutral-200">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-[22px] tracking-tight text-neutral-900 hover:opacity-70 transition-opacity">
            <span className="heading-lg">VERTIGO</span>
            <span className="inline-block w-4"></span>
            <span style={{ fontFamily: "'Van Dijk', serif", fontWeight: 400, fontStyle: "italic" }}>sport</span>
          </Link>
          <Link
            href="/"
            className="heading-lg text-[12px] px-4 py-2 border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all"
          >
            ← Back
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Hero */}
        <div className="py-12 mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="label-uppercase">{basePlan.athlete} — {race.name} Training</div>
            {progress.status === 'complete' && (
              <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide border bg-green-100 text-green-700 border-green-300">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5" />
                Completed
              </span>
            )}
          </div>
          <h1 className="heading-xl text-4xl md:text-5xl lg:text-6xl mb-4">
            Base → Race
          </h1>
          <div className="text-sm text-neutral-500 mb-6" style={{ fontFamily: 'var(--font-mono)' }}>
            {basePlan.weeks[0]?.dateRange.split(' – ')[0]} – {racePlan.weeks[racePlan.weeks.length - 1]?.dateRange.split(' – ')[1]}, 2026
          </div>
          <div className="flex flex-wrap gap-6 text-center">
            <div>
              <div className="heading-lg text-2xl">{totalWeeks}</div>
              <div className="label-uppercase">Weeks</div>
            </div>
            <div className="h-10 w-px bg-neutral-200" />
            <div>
              <div className="heading-lg text-2xl">{totalMiles.toLocaleString()}</div>
              <div className="label-uppercase">Total Miles</div>
            </div>
            <div className="h-10 w-px bg-neutral-200" />
            <div>
              <div className="heading-lg text-2xl">50 mi</div>
              <div className="label-uppercase">Race</div>
            </div>
            <div className="h-10 w-px bg-neutral-200" />
            <div>
              <div className="heading-lg text-2xl">{raceDayShort}</div>
              <div className="label-uppercase">Race Day</div>
            </div>
          </div>
        </div>

        <div className="divider mb-8" />

        {/* Overall Progress */}
        <ProgressBar
          completedWeeks={progress.completedWeeks}
          totalWeeks={totalWeeks}
          complete={progress.status === 'complete'}
          raceLabel={raceLabel}
        />

        {/* Plan 1: Base Building */}
        <PlanSection
          plan={basePlan}
          label="Phase 1 — Base Building"
          globalOffset={0}
          currentGlobalIndex={currentGlobalIndex}
          completedWeeks={progress.completedWeeks}
          scrollRef={currentWeekRef}
        />

        <div className="divider mb-16" />

        {/* Plan 2: Race Training */}
        <PlanSection
          plan={racePlan}
          label="Phase 2 — Race Training"
          globalOffset={basePlan.weeks.length}
          currentGlobalIndex={currentGlobalIndex}
          completedWeeks={progress.completedWeeks}
          scrollRef={currentWeekRef}
        />
      </main>

      {/* Footer */}
      <footer className="mt-16 py-8 border-t border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="text-[22px] tracking-tight text-neutral-900 mb-2">
            <span className="heading-lg">VERTIGO</span>
            <span className="inline-block w-4"></span>
            <span style={{ fontFamily: "'Van Dijk', serif", fontWeight: 400, fontStyle: "italic" }}>sport</span>
          </div>
          <p className="label-uppercase">P.ositive M.ental A.ttitude</p>
        </div>
      </footer>
    </div>
  );
}
