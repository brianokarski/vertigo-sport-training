import CoachStage from "./CoachStage";

export function SayHeySection() {
  return (
    <section className="relative overflow-hidden bg-[#08080a] text-white">
      <div className="flex flex-col items-center px-5 pb-[98px] pt-[88px] text-center md:pb-[36px] md:pt-[130px]">
        <div className="font-mono text-[10px] uppercase leading-[12px] tracking-[0.08em] text-white/75 md:text-[11px]">
          Vertigo MCP · lives in AI chat
        </div>
        <h2 className="heading-xl mt-[14px] text-[58px] !leading-[1] md:mt-[20px] md:text-[110px]">Say hey.</h2>
        <p className="mt-[12px] max-w-[500px] text-[16px] leading-[24px] text-white/75 md:mt-[16px] md:text-[20px] md:leading-[30px]">
          It&apos;ll tell you how you slept, what you ran, and whether tomorrow should hurt.
        </p>
      </div>
      <CoachStage />
    </section>
  );
}
