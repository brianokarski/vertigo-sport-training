import Image from "next/image";
import { BeginButton } from "./BeginButton";

export function StartTodaySection() {
  return (
    <section className="relative overflow-hidden bg-neutral-950 px-5 py-[96px] text-center text-white md:py-[140px]">
      <Image src="/1.jpg" alt="" fill sizes="100vw" className="object-cover object-[50%_45%]" />
      {/* black → transparent from the top of the module, so it flows out of the dark Say hey section */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#08080a] via-[#08080a]/55 to-transparent" />
      <div className="relative flex flex-col items-center">
        <h2 className="heading-xl text-[44px] !leading-[1] md:text-[88px]">Start today.</h2>
        <BeginButton className="mt-[24px] h-[46px] px-[22px] text-[15px] md:mt-[30px] md:h-[51px] md:px-[28px] md:text-[17px] bg-white! text-neutral-950!" />
      </div>
    </section>
  );
}
