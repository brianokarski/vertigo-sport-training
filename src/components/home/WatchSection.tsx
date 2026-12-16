import Image from "next/image";
import FadeUp from "./FadeUp";
import { WARM_BLACK } from "./HeroSection";

const REPO = "https://github.com/brianokarski/vertigo-facemaker";

// What each row on the face shows (matches the face in public/watch/watch.webp).
const ROWS: [string, string][] = [
  ["Today", "Today's run. An × once it's done."],
  ["Tomorrow", "What's coming."],
  ["Weekly mi.", "Miles so far, against the plan."],
  ["Load · RHR", "Training load and resting heart rate."],
  ["HRV", "Last night, with a status."],
];

/**
 * Vertigo Face: the plan, on a Garmin. Warm black, so it carries straight on from the planner above.
 * Watch render + mountain line art come from the vertigo-facemaker repo (scripts/mockup.py → make_watch).
 */
export function WatchSection() {
  return (
    <section className="relative -mt-px overflow-hidden px-5 pb-[64px] pt-[48px] text-white md:px-12 md:pb-[104px] md:pt-[72px]" style={{ background: WARM_BLACK }}>
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-x-[64px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto]">
        {/* copy */}
        <div className="text-center lg:col-start-1 lg:row-start-1 lg:self-end lg:text-left">
          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50 md:text-[11px]">Vertigo Face · Garmin</div>
          <h2 className="heading-xl mt-[14px] text-[52px] !leading-[1] md:mt-[18px] md:text-[80px] xl:text-[96px]">Look down.</h2>
          <p className="mx-auto mt-[12px] max-w-[440px] text-[16px] leading-[24px] text-white/75 md:mt-[18px] md:text-[20px] md:leading-[30px] lg:mx-0">
            Your plan lives on your wrist. Today&apos;s run, tomorrow&apos;s, and how the week is going, pulled from Intervals.icu every
            few minutes.
          </p>
        </div>

        {/* the watch, over the mountain from the face, drawn as line art */}
        <FadeUp className="relative mx-auto mt-[28px] h-[440px] w-full max-w-[420px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:h-[640px] lg:max-w-none">
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 h-[118%] w-[125%] -translate-x-[42%] -translate-y-[48%] bg-white/[0.13]"
            style={{
              maskImage: "url(/watch/art.webp)",
              WebkitMaskImage: "url(/watch/art.webp)",
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskPosition: "center",
              WebkitMaskPosition: "center",
            }}
          />
          {/* strap ends dissolve into the section */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              maskImage: "linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)",
            }}
          >
            <Image
              src="/watch/watch.webp"
              alt="The Vertigo watch face on a Garmin Forerunner 965: today's run, tomorrow's, weekly miles, load, resting HR and HRV"
              width={969}
              height={1346}
              sizes="(min-width: 1024px) 460px, 320px"
              className="h-full w-auto drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)]"
            />
          </div>
        </FadeUp>

        {/* what's on it + CTA */}
        <div className="mt-[20px] lg:col-start-1 lg:row-start-2 lg:mt-[36px] lg:self-start">
          <dl className="mx-auto max-w-[440px] border-t border-white/10 lg:mx-0">
            {ROWS.map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-[16px] border-b border-white/10 py-[11px]">
                <dt className="w-[96px] shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-white md:w-[110px] md:text-[12px]">
                  {k}
                </dt>
                <dd className="text-[14px] leading-[20px] text-white/65 md:text-[15px]">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-[24px] flex flex-col items-center gap-[12px] lg:flex-row lg:items-center lg:gap-[18px]">
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[46px] shrink-0 items-center whitespace-nowrap bg-white px-[22px] heading-lg text-[15px] text-neutral-950 transition-opacity hover:opacity-85 md:h-[51px] md:px-[28px] md:text-[17px]"
            >
              Make your own
            </a>
            <span className="text-center font-mono text-[10px] uppercase tracking-[0.08em] text-white/45 md:text-[11px] lg:text-left">
              Forerunner 965 · open source
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
