import Image from "next/image";
import { BeginButton } from "./BeginButton";

export function StartTodaySection() {
  return (
    <section className="relative overflow-hidden bg-neutral-100 px-5 py-[96px] text-center md:py-[140px]">
      <Image
        src="/3.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-[50%_40%]"
        style={{ filter: "grayscale(1) contrast(1.1) brightness(1.1)" }}
      />
      <div className="absolute inset-0 bg-white/45" />
      <div className="relative flex flex-col items-center">
        <h2 className="heading-xl text-[44px] !leading-[1] md:text-[88px]">Start today.</h2>
        <BeginButton className="mt-[24px] h-[46px] px-[22px] text-[15px] md:mt-[30px] md:h-[51px] md:px-[28px] md:text-[17px]" />
      </div>
    </section>
  );
}
