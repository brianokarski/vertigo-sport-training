import { existsSync } from "node:fs";
import path from "node:path";
import { SiteNav } from "@/components/site/SiteNav";
import PromptPill from "./PromptPill";
import Image from "next/image";

export const WARM_BLACK = "#14120f";

// Only load the Rive pill when its .riv has been published into /public (see rive/README.md).
const HAS_PILL_RIV = existsSync(
  path.join(process.cwd(), "public", "rive", "prompt-pill.riv"),
);

/** Full-viewport photo. Prompt pill sits dead centre, headline at the bottom, fading into the warm-black planner below. */
export function HeroSection() {
  return (
    <section
      className="relative -mb-px h-[100lvh] min-h-[600px] overflow-hidden"
      style={{ background: WARM_BLACK }}
    >
      {/* peak sits at ~47% across: keep it centred on narrow screens */}
      <Image src="/2.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[46%_30%] md:object-[50%_35%]" />
      {/* top: a little shade for the nav · bottom: dissolve into warm black */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 22%, rgba(20,18,15,0) 45%, rgba(20,18,15,0.72) 74%, ${WARM_BLACK} 93%, ${WARM_BLACK} 100%)`,
        }}
      />

      <SiteNav variant="overlay" />

      {/* Section is 100lvh (iOS draws the page under its floating toolbar), content box is the visible 100svh. */}
      <div className="absolute inset-x-0 top-0 h-[100svh] min-h-[600px]">
        {/* the agent, typing: dead centre of the photo */}
        <div className="absolute inset-0 flex items-center justify-center px-5">
          <PromptPill
            rive={HAS_PILL_RIV}
            className="scale-[.92] md:scale-[1.15]"
          />
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-[3.5svh] text-center md:pb-[6svh]">
          <h1 className="heading-xl text-[40px] !leading-[0.95] text-white md:text-[80px] lg:text-[104px]">
            {/* phone breaks after "just", desktop after "is" */}
            The dream is <br className="hidden md:inline" />
            just <br className="md:hidden" />
            the beginning.
          </h1>
        </div>
      </div>
    </section>
  );
}
