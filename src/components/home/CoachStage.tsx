"use client";

import Image from "next/image";
import { LazyMotion, domAnimation, m, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import CalendarMock from "./CalendarMock";
import PhoneMock from "./PhoneMock";

/**
 * Say-hey stage: photo, calendar + phone, hard-cropped by the section's bottom edge,
 * with floating "noticed" chips. Everything is laid out on a fixed design canvas
 * (mobile 390×550, desktop 1440×616) that is centered and scaled per breakpoint.
 */

function Chip({
  children,
  amber = false,
  desktopOnly = false,
  delay,
  play,
  reduce,
  className = "",
}: {
  children: React.ReactNode;
  amber?: boolean;
  desktopOnly?: boolean;
  delay: number;
  play: boolean;
  reduce: boolean;
  className?: string;
}) {
  const shown = play || reduce;
  return (
    <m.div
      className={`absolute z-30 ${desktopOnly ? "hidden md:flex" : "flex"} items-center gap-[10px] whitespace-nowrap bg-white px-[12px] py-[8px] font-mono text-[10px] uppercase leading-none tracking-[0.08em] text-neutral-900 shadow-[0_10px_30px_rgba(0,0,0,0.28)] md:gap-[9px] md:px-[14px] md:py-[11px] md:text-[11px] ${className}`}
      initial={reduce ? false : { opacity: 0, scale: 0.92 }}
      animate={shown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 14, mass: 0.7, delay: play ? delay : 0 }}
    >
      <m.span
        className={`h-[6px] w-[6px] shrink-0 rounded-full md:h-[5px] md:w-[5px] ${amber ? "bg-[#c2620a]" : "bg-neutral-950"}`}
        initial={false}
        animate={play && !reduce ? { scale: [1, 1.9, 1] } : { scale: 1 }}
        transition={{ duration: 0.5, delay: play ? delay + 0.15 : 0 }}
      />
      {children}
    </m.div>
  );
}

export default function CoachStage() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduce = !!useReducedMotion();
  const play = inView && !reduce;

  return (
    <LazyMotion features={domAnimation}>
      <div
        ref={ref}
        className="relative h-[572px] overflow-hidden md:h-[424px] lg:h-[513px] xl:h-[607px] min-[90rem]:h-[684px]"
      >
        {/* Photo, fading in from the section's black and back down at the bottom */}
        <div className="absolute inset-x-0 bottom-0 top-[30px] md:top-[10px] lg:top-[12px] xl:top-[14px] min-[90rem]:top-[16px]">
          <Image src="/4.jpg" alt="" fill sizes="100vw" className="object-cover object-[50%_35%] opacity-90" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, #08080a 0%, rgba(8,8,10,0.55) 22%, rgba(8,8,10,0.15) 45%, rgba(20,18,15,0.25) 62%, rgba(20,18,15,0.72) 82%, #14120f 97%, #14120f 100%)",
            }}
          />
        </div>

        {/* Design canvas */}
        <div className="absolute left-1/2 top-0 h-[572px] w-[390px] -translate-x-1/2 origin-top md:h-[684px] md:w-[1440px] md:scale-[.62] lg:scale-75 xl:scale-[.889] min-[90rem]:scale-100">
          <div className="absolute left-[153px] top-0 z-10 origin-top-left scale-[.91] md:left-[170px] md:top-[64px] md:scale-[.82]" aria-hidden>
            <CalendarMock play={play} reduce={reduce} />
          </div>

          <div className="absolute left-[26px] top-[20px] z-20 origin-top-left scale-[.8] md:left-[930px] md:top-0 md:scale-100" aria-hidden>
            <PhoneMock play={play} reduce={reduce} />
          </div>

          <Chip play={play} reduce={reduce} delay={0.55} className="left-[329px] top-[448px] md:left-[146px] md:top-[298px]">
            Tomorrow&apos;s going to hurt
          </Chip>
          <Chip play={play} reduce={reduce} delay={0.85} className="left-[14px] top-[377px] md:left-[814px] md:top-[519px]">
            HRV 66 • Looking good
          </Chip>
          <Chip play={play} reduce={reduce} delay={1.55} amber desktopOnly className="md:left-[690px] md:top-[49px]">
            Z2 6mi + strides today
          </Chip>
        </div>
      </div>
    </LazyMotion>
  );
}
