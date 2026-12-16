"use client";

import { useState } from "react";

/** What the face can show. The first five are what's on the watch render; tap any to switch it on or off. */
const FIELDS: { key: string; label: string; on: boolean }[] = [
  { key: "today", label: "Today's run", on: true },
  { key: "tomorrow", label: "Tomorrow", on: true },
  { key: "weekly", label: "Weekly miles vs plan", on: true },
  { key: "load", label: "Training load", on: true },
  { key: "hrv", label: "HRV", on: true },
  { key: "rhr", label: "Resting HR", on: true },
  { key: "race", label: "Race countdown", on: false },
  { key: "vo2", label: "VO2 max trend", on: false },
  { key: "sleep", label: "Sleep", on: false },
  { key: "battery", label: "Body Battery", on: false },
];

export default function WatchPicker() {
  const [on, setOn] = useState(() => new Set(FIELDS.filter((f) => f.on).map((f) => f.key)));
  const toggle = (k: string) =>
    setOn((cur) => {
      const next = new Set(cur);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });

  return (
    <div className="mx-auto max-w-[440px] lg:mx-0">
      <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-white/50 md:text-[11px]">
        <span>Pay attention to</span>
        <span className="tabular-nums">{on.size} on</span>
      </div>
      <div className="mt-[12px] flex flex-wrap justify-center gap-[6px] lg:justify-start">
        {FIELDS.map((f) => {
          const active = on.has(f.key);
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(f.key)}
              className={`flex items-center gap-[8px] border px-[11px] py-[8px] font-mono text-[10.5px] uppercase tracking-[0.06em] transition-colors duration-200 md:text-[11px] ${
                active ? "border-white bg-white text-neutral-950" : "border-white/20 text-white/55 hover:border-white/50 hover:text-white"
              }`}
            >
              <span className={`h-[6px] w-[6px] ${active ? "bg-[#c2620a]" : "border border-white/40"}`} />
              {f.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
