import { BeginButton } from "./BeginButton";
import { WARM_BLACK } from "./HeroSection";

/** Plain warm black: the Say hey photo above dissolves into it, and the footer carries it on. */
export function StartTodaySection() {
  return (
    <section className="relative -mt-px px-5 pb-[96px] pt-[72px] text-center text-white md:pb-[140px] md:pt-[100px]" style={{ background: WARM_BLACK }}>
      <div className="flex flex-col items-center">
        <h2 className="heading-xl text-[44px] !leading-[1] md:text-[88px]">Start today.</h2>
        <BeginButton className="mt-[24px] h-[46px] px-[22px] text-[15px] md:mt-[30px] md:h-[51px] md:px-[28px] md:text-[17px] bg-white! text-neutral-950!" />
      </div>
    </section>
  );
}
