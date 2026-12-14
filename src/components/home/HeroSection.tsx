import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { SiteNav } from "@/components/site/SiteNav";
import PromptPill from "./PromptPill";
import { BeginButton, OutlineButton } from "./BeginButton";
import BuilderMock from "./BuilderMock";

const FADE =
  "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.06) 42%, rgba(255,255,255,0.9) 74%, #ffffff 94%, #ffffff 100%)";

// Only load the Rive pill when its .riv has been published into /public (see rive/README.md).
const HAS_PILL_RIV = existsSync(path.join(process.cwd(), "public", "rive", "prompt-pill.riv"));

export function HeroSection() {
  return (
    <section className="relative overflow-x-clip bg-white">
      {/* Photo, fading to white */}
      <div className="absolute inset-x-0 top-0 h-[620px] md:h-[940px] [mask-image:linear-gradient(to_bottom,#000_80%,transparent_98%)]">
        <Image
          src="/2.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[58%_30%] md:object-[50%_35%]"
        />
        <div className="absolute inset-0" style={{ background: FADE }} />
      </div>

      <SiteNav variant="overlay" />

      <div className="relative flex flex-col items-center px-5 pt-[272px] text-center md:pt-[396px]">
        <div className="flex h-[36px] items-end md:h-[47px] md:items-center">
          <PromptPill rive={HAS_PILL_RIV} className="origin-bottom scale-[.92] md:origin-center md:scale-[1.15]" />
        </div>

        <h1 className="heading-xl mt-[14px] text-[40px] !leading-[0.95] text-neutral-950 md:mt-[22px] md:text-[80px] lg:text-[104px]">
          The dream is
          <br />
          the easy part.
        </h1>
      </div>

      {/* Product: the builder, rising out of the fade. Native 1120×520, scaled per breakpoint. */}
      <div className="relative mt-[37px] pb-[40px] md:mt-[73px] md:pb-0">
        <div className="relative ml-5 h-[260px] w-[560px] md:mx-auto md:overflow-y-clip md:h-[292px] md:w-[694px] lg:h-[400px] lg:w-[952px] xl:h-[468px] xl:w-[1120px]">
          <div className="absolute left-0 top-0 origin-top-left scale-50 md:scale-[.62] lg:scale-[.85] xl:scale-100" aria-hidden>
            <BuilderMock />
          </div>
        </div>
        {/* Dissolve the bottom of the browser into white */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[60px] md:h-[150px]"
          style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.35) 45%, #fff 100%)" }}
        />
      </div>

      {/* What's happening above */}
      <div className="relative flex flex-col items-center px-5 pb-[8px] pt-[12px] text-center md:pt-[56px]">
        <div className="label-uppercase !text-[11px] text-neutral-600">The planner</div>
        <p className="mt-[14px] max-w-[340px] text-[18px] leading-[27px] text-neutral-700 md:mt-[18px] md:max-w-[640px] md:text-[24px] md:leading-[34px]">
          Wake up and chase it. Vertigo writes your plan for you. Every interval, every easy morning, synced to Intervals.icu
          and pushed to your watch.
        </p>
        <div className="mt-[24px] flex gap-[10px] md:mt-[30px]">
          <BeginButton className="h-[46px] px-[22px] text-[15px] md:h-[51px] md:px-[28px] md:text-[17px]" />
          <OutlineButton href="/connect" className="h-[46px] px-[22px] text-[15px] md:h-[51px] md:px-[28px] md:text-[17px]">
            Connect Claude
          </OutlineButton>
        </div>
      </div>
    </section>
  );
}
