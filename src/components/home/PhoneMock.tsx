"use client";

import { AnimatePresence, m } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Claude-style chat on a phone, native 320×660. Must be rendered inside <LazyMotion>.
 * When `play` flips true: "hey" slides up, typing dots for 0.8s, the reply streams in,
 * snapshot rows tick in with numbers counting up, bullets fade in (120ms stagger).
 */

const ease = [0.2, 0.8, 0.2, 1] as const;

function CountUp({ to, decimals = 0, run, delay = 0 }: { to: number; decimals?: number; run: boolean; delay?: number }) {
  const [v, setV] = useState(to);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now() + delay * 1000;
    const dur = 700;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / dur));
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to, delay]);
  const s = Math.abs(v).toFixed(decimals);
  return <>{to < 0 ? `−${s}` : s}</>;
}

const BULLETS = ["Check readiness → go hard, easy or rest", "Debrief runs: laps, zones, HR drift", "Build plans onto your calendar", "Log how you feel"];

export default function PhoneMock({ play, reduce }: { play: boolean; reduce: boolean }) {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (!play || reduce) return;
    const a = setTimeout(() => setTyping(true), 350);
    const b = setTimeout(() => setTyping(false), 1150);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [play, reduce]);

  const shown = play || reduce;
  const count = play && !reduce;
  const fade = (delay: number, y = 6) => ({
    initial: reduce ? false : { opacity: 0, y },
    animate: shown ? { opacity: 1, y: 0 } : { opacity: 0, y },
    transition: reduce ? { duration: 0 } : { duration: 0.4, delay: play ? delay : 0, ease },
  });
  const R = 1.15; // reply starts after the typing dots

  const rows: [string, React.ReactNode][] = [
    [
      "Last run",
      <>
        <CountUp to={10.6} decimals={1} run={count} delay={R + 0.25} />
        mi · 8:56/mi · HR <CountUp to={149} run={count} delay={R + 0.25} />
      </>,
    ],
    [
      "Readiness",
      <>
        Sleep <CountUp to={8.4} decimals={1} run={count} delay={R + 0.4} />h · HRV <CountUp to={66} run={count} delay={R + 0.4} /> · RHR{" "}
        <CountUp to={51} run={count} delay={R + 0.4} />
      </>,
    ],
    [
      "Form",
      <>
        TSB <CountUp to={-13} run={count} delay={R + 0.55} /> · GA 6mi Tue
      </>,
    ],
  ];

  return (
    <div className="relative h-[660px] w-[320px] rounded-[54px] bg-[#0b0b0c] p-[10px] shadow-[0_40px_100px_rgba(0,0,0,0.55)] ring-1 ring-white/10">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[44px] bg-white px-[17px] text-neutral-900">
        {/* status bar */}
        <div className="flex items-center justify-between pl-[10px] pr-[4px] pt-[16px]">
          <span className="heading-lg text-[12.5px]">9:41</span>
          <span className="flex items-center gap-[5px]">
            {/* signal bars */}
            <span className="flex h-[9px] items-end gap-[1.5px]">
              <span className="h-[3.5px] w-[2.5px] rounded-[0.5px] bg-neutral-900" />
              <span className="h-[5px] w-[2.5px] rounded-[0.5px] bg-neutral-900" />
              <span className="h-[7px] w-[2.5px] rounded-[0.5px] bg-neutral-900" />
              <span className="h-[9px] w-[2.5px] rounded-[0.5px] bg-neutral-900" />
            </span>
            <span className="heading-lg text-[12.5px] leading-none">5G</span>
            {/* battery */}
            <span className="relative flex h-[10px] w-[20px] items-center rounded-[3px] border border-neutral-900/40 p-[1.5px]">
              <span className="h-full w-[70%] rounded-[1.5px] bg-neutral-900" />
              <span className="absolute -right-[3px] top-1/2 h-[4px] w-[1.5px] -translate-y-1/2 rounded-r-[1px] bg-neutral-900/40" />
            </span>
          </span>
        </div>

        <div className="mt-[12px] flex justify-center">
          <span className="flex items-center gap-[6px] rounded-full bg-neutral-100 py-[5px] pl-[8px] pr-[11px]">
            <span className="flex h-[14px] w-[14px] items-center justify-center rounded-[3px] bg-neutral-950 heading-lg text-[9px] text-white">V</span>
            <span className="heading-lg text-[12px]">VertigoMCP</span>
          </span>
        </div>

        <m.div className="mt-[14px] self-end rounded-full bg-neutral-100 px-[14px] py-[7px] text-[14px]" {...fade(0, 14)}>
          hey
        </m.div>

        <div className="relative">
          <AnimatePresence>
            {typing && (
              <m.div
                className="absolute left-0 top-[12px] flex gap-[4px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {[0, 1, 2].map((i) => (
                  <m.span
                    key={i}
                    className="h-[6px] w-[6px] rounded-full bg-neutral-400"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </m.div>
            )}
          </AnimatePresence>

          <m.div className="mt-[12px] font-mono text-[8.5px] uppercase tracking-[0.08em] text-neutral-400" {...fade(R, 0)}>
            Used VertigoMCP <span className="ml-[8px]">›</span>
          </m.div>
          <m.p className="mt-[9px] text-[13.5px] leading-[18px]" {...fade(R + 0.05)}>
            Hey Brian — here&apos;s where you stand today.
          </m.p>

          <m.div className="mt-[10px] border border-neutral-200 bg-neutral-50 px-[12px] pb-[10px] pt-[11px]" {...fade(R + 0.15, 4)}>
            <div className="font-mono text-[7.5px] uppercase tracking-[0.08em] text-neutral-500">Snapshot</div>
            <div className="mt-[5px] flex flex-col gap-[4px]">
              {rows.map(([k, v], i) => (
                <m.div key={k} className="flex items-baseline justify-between" {...fade(R + 0.25 + i * 0.15, 3)}>
                  <span className="heading-lg text-[10px]">{k}</span>
                  <span className="font-mono text-[9.5px] text-neutral-500 tabular-nums">{v}</span>
                </m.div>
              ))}
            </div>
          </m.div>

          <m.div className="heading-lg mt-[14px] text-[13px]" {...fade(R + 0.85)}>
            Here&apos;s what I can do
          </m.div>
          <ul className="mt-[7px] flex flex-col gap-[7px]">
            {BULLETS.map((b, i) => (
              <m.li key={b} className="flex items-center gap-[8px] text-[11.5px] leading-[18px]" {...fade(R + 0.95 + i * 0.12, 4)}>
                <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-neutral-950" />
                {b}
              </m.li>
            ))}
          </ul>
        </div>

        {/* composer */}
        <div className="mb-[17px] mt-auto flex h-[46px] items-center justify-between rounded-full border border-neutral-200 pl-[15px] pr-[6px]">
          <span className="text-[12px] text-neutral-400">Reply to VertigoMCP…</span>
          <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full bg-neutral-950 text-[11px] text-white">↑</span>
        </div>
      </div>
    </div>
  );
}
