"use client";

import { FIELDS, useWatchFields } from "./WatchFace";

/** Chips that drive the live face: tap one to put it on the watch or take it off. */
export default function WatchPicker() {
  const { on, toggle } = useWatchFields();
  return (
    <div className="mx-auto flex max-w-[440px] flex-wrap justify-center gap-[6px] lg:mx-0 lg:justify-start">
      {FIELDS.map((f) => {
        const active = on.includes(f.key);
        return (
          <button
            key={f.key}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(f.key)}
            className={`flex items-center gap-[8px] border px-[11px] py-[8px] font-mono text-[10.5px] uppercase tracking-[0.06em] transition-colors duration-200 md:text-[11px] ${
              active ? "border-white/35 text-white/85" : "border-white/15 text-white/45 hover:border-white/35 hover:text-white/70"
            }`}
          >
            <span className={`h-[6px] w-[6px] transition-colors duration-200 ${active ? "bg-[#f09360]" : "border border-white/30"}`} />
            {f.label}
          </button>
        );
      })}
    </div>
  );
}
