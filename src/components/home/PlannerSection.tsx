import { BeginButton, OutlineButton } from "./BeginButton";
import BuilderMock from "./BuilderMock";
import BuilderMockMobile from "./BuilderMockMobile";
import { WARM_BLACK } from "./HeroSection";

// Eased (not linear) fade so the white UI melts into warm black without a visible start line.
const FADE_MASK =
  "linear-gradient(to bottom, #000 0%, #000 74%, rgba(0,0,0,0.96) 79%, rgba(0,0,0,0.86) 84%, rgba(0,0,0,0.7) 88%, rgba(0,0,0,0.48) 92%, rgba(0,0,0,0.24) 96%, rgba(0,0,0,0.06) 98%, transparent 100%)";

/** Full-viewport, warm black: what Vertigo does, the live builder demo, then the CTAs. */
export function PlannerSection() {
  return (
    <section
      className="relative flex min-h-[100svh] flex-col justify-center overflow-x-clip pb-[56px] pt-[64px] text-white md:pb-[56px] md:pt-[56px]"
      style={{ background: WARM_BLACK }}
    >
      <div className="flex flex-col items-center px-5 text-center">
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/50">The planner</div>
        <p className="mt-[14px] max-w-[330px] text-[17px] leading-[26px] text-white/80 md:mt-[18px] md:max-w-[640px] md:text-[22px] md:leading-[33px]">
          Wake up and get it. Pick your race date and your plan, and Vertigo writes it for you, synced straight to Intervals.icu. Then
          connect Vertigo MCP for daily check-ins and more.
        </p>
      </div>

      {/* Phone: the builder restacked into one column, whole and at real size. */}
      <div className="mx-auto mt-[32px] w-full max-w-[420px] px-5 md:hidden">
        <BuilderMockMobile />
      </div>

      {/* Desktop: live builder demo. Native 1120×600, scaled per breakpoint, bottom dissolves into the section. */}
      <div className="relative mt-[36px] hidden md:block">
        <div
          style={{ maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK }}
          className="relative mx-auto overflow-y-clip md:h-[372px] md:w-[694px] lg:h-[510px] lg:w-[952px] xl:h-[600px] xl:w-[1120px] 2xl:h-[690px] 2xl:w-[1288px]">
          <div className="absolute left-0 top-0 origin-top-left md:scale-[.62] lg:scale-[.85] xl:scale-100 2xl:scale-[1.15]" aria-hidden>
            <BuilderMock />
          </div>
        </div>
      </div>

      <div className="relative mt-[24px] flex justify-center gap-[10px] px-5 md:mt-[12px]">
        <BeginButton className="h-[46px] px-[22px] text-[15px] md:h-[51px] md:px-[28px] md:text-[17px] bg-white! text-neutral-950!" />
        <OutlineButton
          href="/connect"
          className="h-[46px] px-[22px] text-[15px] md:h-[51px] md:px-[28px] md:text-[17px] border-white/30! bg-transparent! text-white! hover:bg-white! hover:text-neutral-950! hover:border-white!"
        >
          Connect AI
        </OutlineButton>
      </div>
    </section>
  );
}
