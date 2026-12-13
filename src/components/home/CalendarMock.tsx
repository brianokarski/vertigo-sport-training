"use client";

import { m } from "framer-motion";
import { BrowserFrame } from "./BrowserFrame";

/**
 * "Protocol Schedule" calendar, native 1120×620. Must be rendered inside <LazyMotion>.
 * When `play` flips true: workout notes cascade Mon → Sun, rest days fade to grey, race day flips red last.
 */

type Cell =
  | { rest: true }
  | { date: string; title: string; dist: string; note: string[] }
  | { race: true; date: string };

const HR = (d: string) => `- ${d} 65-75% HR`;
const ROWS: { w: string; mi: string; days: Cell[] }[] = [
  {
    w: "W1",
    mi: "21mi",
    days: [
      { date: "01-04", title: "Cross Train", dist: "30 min", note: [HR("30m")] },
      { date: "01-05", title: "Easy Run", dist: "3mi", note: ["Run", HR("3mi")] },
      { date: "01-06", title: "Easy Run", dist: "4mi", note: ["Run", HR("4mi")] },
      { date: "01-07", title: "Easy Run", dist: "3mi", note: ["Run", HR("3mi")] },
      { rest: true },
      { date: "01-09", title: "Easy Run", dist: "3mi", note: ["Run", HR("3mi")] },
      { date: "01-10", title: "Long Run", dist: "4mi", note: ["Run", HR("4mi")] },
    ],
  },
  {
    w: "W2",
    mi: "25mi",
    days: [
      { date: "01-11", title: "Cross Train", dist: "30 min", note: [HR("30m")] },
      { date: "01-12", title: "Easy Run", dist: "3mi", note: ["Run", HR("3mi")] },
      { date: "01-13", title: "Pace Run", dist: "5.5mi", note: ["Warmup", HR("10m"), "Pace", "- 4mi 9:00-9:10/mi"] },
      { date: "01-14", title: "Easy Run", dist: "3mi", note: ["Run", HR("3mi")] },
      { rest: true },
      { date: "01-16", title: "Pace Run", dist: "4.5mi", note: ["Pace", "- 3mi 9:00-9:10/mi"] },
      { date: "01-17", title: "Long Run", dist: "5mi", note: ["Run", HR("5mi")] },
    ],
  },
  {
    w: "W12",
    mi: "26mi",
    days: [
      { rest: true },
      { date: "03-23", title: "Easy Run", dist: "4mi", note: ["Run", HR("4mi")] },
      { date: "03-24", title: "Pace Run", dist: "5.5mi", note: ["Pace", "- 4mi 9:00-9:10/mi"] },
      { date: "03-25", title: "Easy Run", dist: "2mi", note: ["Run", HR("2mi")] },
      { rest: true },
      { rest: true },
      { race: true, date: "03-28" },
    ],
  },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const ease = [0.2, 0.8, 0.2, 1] as const;

export default function CalendarMock({ play, reduce }: { play: boolean; reduce: boolean }) {
  const t = (delay: number, duration = 0.35) => (reduce ? { duration: 0 } : { duration, delay: play ? delay : 0, ease });
  const shown = play || reduce;

  return (
    <BrowserFrame className="shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
      <div className="h-[579px] px-[25px] pt-[26px]">
        <div className="flex items-start justify-between">
          <div>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-neutral-500">
              Hal Higdon · Half marathon · Intermediate 1
            </div>
            <div className="heading-lg mt-[6px] text-[19px]">Protocol Schedule</div>
          </div>
          <div className="flex gap-[8px]">
            <span className="flex h-[31px] items-center border border-neutral-200 px-[13px] heading-lg text-[11px]">CSV</span>
            <span className="flex h-[31px] items-center border border-neutral-200 px-[13px] heading-lg text-[11px]">Calendar (.ics)</span>
            <span className="flex h-[31px] items-center bg-neutral-950 px-[13px] heading-lg text-[11px] text-white">Sync to Intervals.icu</span>
          </div>
        </div>

        <div className="mt-[16px] grid grid-cols-[127px_repeat(7,1fr)] gap-x-[8px] font-mono text-[8.5px] uppercase tracking-[0.08em] text-neutral-500">
          <span>Week</span>
          {DAYS.map((d) => (
            <span key={d} className="text-center">
              {d}
            </span>
          ))}
        </div>

        <div className="mt-[10px] grid grid-cols-[127px_repeat(7,1fr)] gap-[8px]">
          {ROWS.map((row, r) => (
            <div key={row.w} className="contents">
              <div className="h-[149px] border border-neutral-200 p-[11px]">
                <div className="heading-lg text-[15px]">{row.w}</div>
                <div className="heading-lg text-[14px] text-neutral-400">{row.mi}</div>
              </div>
              {row.days.map((c, d) => {
                const delay = 0.25 + d * 0.12 + r * 0.06;
                if ("rest" in c) {
                  return (
                    <m.div
                      key={d}
                      className="h-[149px] border border-neutral-200 p-[11px]"
                      initial={false}
                      animate={{ backgroundColor: shown ? "#f4f4f3" : "#ffffff" }}
                      transition={t(delay, 0.5)}
                    >
                      <div className="heading-lg text-[12.5px]">Rest</div>
                    </m.div>
                  );
                }
                if ("race" in c) {
                  return (
                    <div key={d} className="relative h-[149px] [perspective:600px]">
                      <div className="absolute inset-0 border border-neutral-200 bg-white p-[11px]">
                        <div className="font-mono text-[8px] text-neutral-400">{c.date}</div>
                        <div className="heading-lg mt-[5px] text-[12.5px] leading-[1.6]">Race Day</div>
                        <div className="heading-lg text-[12.5px] leading-[1.6]">13.1mi</div>
                      </div>
                      <m.div
                        className="absolute inset-0 origin-top border border-[#f6a5a5] bg-[#fdeeee] p-[11px] text-[#dc2626]"
                        initial={reduce ? false : { rotateX: -90, opacity: 0 }}
                        animate={shown ? { rotateX: 0, opacity: 1 } : { rotateX: -90, opacity: 0 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.55, delay: play ? 1.45 : 0, ease: [0.34, 1.3, 0.64, 1] }}
                      >
                        <div className="font-mono text-[8px] text-[#ef8a8a]">{c.date}</div>
                        <div className="heading-lg mt-[5px] text-[12.5px] leading-[1.6]">Race Day</div>
                        <div className="heading-lg text-[12.5px] leading-[1.6]">13.1mi</div>
                        <div className="mt-[6px] border border-[#f6a5a5] bg-[#fcdcdc] py-[7px] text-center heading-lg text-[9.5px] leading-[1.35]">
                          GOOD LUCK
                          <br />
                          HAVE FUN
                          <br />
                          DON&apos;T DIE
                        </div>
                      </m.div>
                    </div>
                  );
                }
                return (
                  <div key={d} className="h-[149px] border border-neutral-200 p-[11px]">
                    <div className="font-mono text-[8px] text-neutral-400">{c.date}</div>
                    <div className="heading-lg mt-[5px] text-[12.5px] leading-[1.6]">{c.title}</div>
                    <div className="heading-lg text-[12.5px] leading-[1.6]">{c.dist}</div>
                    <m.div
                      className="mt-[6px] border border-[#f5e08e] bg-[#fffbe8] px-[7px] py-[6px] font-mono text-[7.5px] leading-[1.45] text-[#c05f0c]"
                      initial={reduce ? false : { opacity: 0, y: 5 }}
                      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                      transition={t(delay)}
                    >
                      {c.note.map((n, i) => (
                        <div key={i} className="whitespace-nowrap">
                          {n}
                        </div>
                      ))}
                    </m.div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </BrowserFrame>
  );
}
