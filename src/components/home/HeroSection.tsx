import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { SiteNav } from "@/components/site/SiteNav";
import PromptPill from "./PromptPill";

export const WARM_BLACK = "#14120f";

// Only load the Rive pill when its .riv has been published into /public (see rive/README.md).
const HAS_PILL_RIV = existsSync(path.join(process.cwd(), "public", "rive", "prompt-pill.riv"));

/** Full-viewport photo. Prompt pill + headline sit at the bottom, fading into the warm-black planner below. */
export function HeroSection() {
  return (
    <section className="relative h-[100svh] min-h-[600px] overflow-hidden" style={{ background: WARM_BLACK }}>
      <Image src="/2.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[58%_30%] md:object-[50%_35%]" />
      {/* top: a little shade for the nav · bottom: dissolve into warm black */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 22%, rgba(20,18,15,0) 45%, rgba(20,18,15,0.72) 74%, ${WARM_BLACK} 96%)`,
        }}
      />

      <SiteNav variant="overlay" />

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-[11svh] text-center md:pb-[12svh]">
        <div className="flex h-[36px] items-end md:h-[47px] md:items-center">
          <PromptPill rive={HAS_PILL_RIV} className="origin-bottom scale-[.92] md:origin-center md:scale-[1.15]" />
        </div>
        <h1 className="heading-xl mt-[16px] text-[44px] !leading-[0.95] text-white md:mt-[24px] md:text-[80px] lg:text-[104px]">
          The dream is
          <br />
          the easy part.
        </h1>
      </div>
    </section>
  );
}
