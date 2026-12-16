import { BeginButton } from "./BeginButton";
import FadeUp from "./FadeUp";
import { WARM_BLACK } from "./HeroSection";
import WatchPicker from "./WatchPicker";
import { LiveWatch, WatchFieldsProvider } from "./WatchFace";

/**
 * Vertigo on your wrist: the plan, how you're doing and how you're progressing, live on a Garmin.
 * Warm black, so it carries straight on from the planner above.
 * Watch render + mountain line art come from the vertigo-facemaker repo (scripts/mockup.py → make_watch).
 */
export function WatchSection() {
  return (
    <section
      className="relative -mt-px overflow-hidden px-5 pb-[64px] pt-[48px] text-white md:px-12 md:pb-[104px] md:pt-[72px]"
      style={{ background: WARM_BLACK }}
    >
      <WatchFieldsProvider>
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-x-[64px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto]">
          {/* copy */}
          <div className="text-center lg:col-start-1 lg:row-start-1 lg:self-end lg:text-left">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50 md:text-[11px]">
              Vertigo on your wrist
            </div>
            <h2 className="heading-xl mt-[14px] text-[52px] !leading-[1] md:mt-[18px] md:text-[80px] xl:text-[96px]">
              Look down.
            </h2>
            <p className="mx-auto mt-[12px] max-w-[440px] text-[16px] leading-[24px] text-white/75 md:mt-[18px] md:text-[20px] md:leading-[30px] lg:mx-0">
              Everything Vertigo knows, live on your watch. What&apos;s planned,
              how you&apos;re doing, and how you&apos;re getting faster. You
              pick what it shows.
            </p>
          </div>

          {/* the watch, live, over the mountain from the face drawn as line art */}
          <FadeUp className="relative mx-auto mt-[28px] flex h-[440px] w-full max-w-[420px] items-center justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:h-[640px] lg:max-w-none">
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
              className="relative h-full drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)]"
              style={{
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)",
              }}
            >
              <LiveWatch className="h-full" />
            </div>
          </FadeUp>

          {/* what's on it + CTA */}
          <div className="mt-[20px] lg:col-start-1 lg:row-start-2 lg:mt-[36px] lg:self-start">
            <WatchPicker />
            <div className="mt-[24px] flex flex-col items-center gap-[12px] lg:flex-row lg:items-center lg:gap-[18px]">
              <BeginButton className="h-[46px] shrink-0 px-[22px] text-[15px] md:h-[51px] md:px-[28px] md:text-[17px] bg-white! text-neutral-950!" />
              <span className="text-center font-mono text-[10px] uppercase tracking-[0.08em] text-white/45 md:text-[11px] lg:text-left">
                Garmin · Connect IQ soon
              </span>
            </div>
          </div>
        </div>
      </WatchFieldsProvider>
    </section>
  );
}
