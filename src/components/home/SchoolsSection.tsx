import Image from "next/image";
import Link from "next/link";
import FadeUp from "./FadeUp";

/* ── UI snapshots that rise out of each photo (cropped by the bottom edge) ── */

const mono = "font-mono uppercase tracking-[0.08em]";

function Snap({ title, value, children }: { title: string; value: string; children: React.ReactNode }) {
  return (
    <div className="absolute inset-x-[10%] top-[17%] border border-neutral-200 bg-white px-[14px] pb-[40px] pt-[13px] text-neutral-900 shadow-[0_18px_44px_-10px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-[8px]">
      <div className="flex items-baseline justify-between gap-2">
        <span className={`${mono} text-[8px] text-neutral-500`}>{title}</span>
        <span className="heading-lg text-[13px] leading-none">{value}</span>
      </div>
      {children}
    </div>
  );
}

/** Pfitzinger: % max-HR zones, LT highlighted, then the session. */
function PfitzSnap() {
  const zones: [string, string, number, number, boolean?][] = [
    ["Recovery", "70–76%", 0, 30],
    ["GA", "70–81%", 0, 55],
    ["Endurance", "74–84%", 15, 70],
    ["LT", "80–91%", 40, 100, true],
    ["VO2max", "94–98%", 80, 100],
  ];
  return (
    <Snap title="% Max HR · 185" value="LT · 8mi">
      <div className="mt-[12px] flex flex-col gap-[7px]">
        {zones.map(([n, pct, a, b, on]) => (
          <div key={n} className="flex items-center gap-[8px]">
            <span className={`${mono} w-[58px] text-[7.5px] ${on ? "text-neutral-900" : "text-neutral-500"}`}>{n}</span>
            <span className="relative h-[6px] flex-1 bg-neutral-100">
              <span className={`absolute inset-y-0 ${on ? "bg-[#dc2626]" : "bg-neutral-900"}`} style={{ left: `${a}%`, width: `${b - a}%` }} />
            </span>
            <span className={`${mono} w-[40px] text-right text-[7.5px] ${on ? "text-neutral-900" : "text-neutral-400"}`}>{pct}</span>
          </div>
        ))}
      </div>
      <div className="mt-[12px] border-t border-neutral-100 pt-[10px]">
        <div className="heading-lg text-[12px]">Lactate Threshold</div>
        <div className={`${mono} mt-[4px] text-[7.5px] text-amber-700`}>2mi warm · 4mi @ 80–91% · 2mi cool</div>
      </div>
    </Snap>
  );
}

/** Daniels: VDOT pace table, then the quality session. */
function DanielsSnap() {
  const paces: [string, string, string][] = [
    ["E", "Easy", "8:14"],
    ["M", "Mara", "7:12"],
    ["T", "Thresh", "6:32"],
    ["I", "Int", "6:00"],
    ["R", "Rep", "5:40"],
  ];
  return (
    <Snap title="VDOT · from a 20:30 5K" value="50">
      <div className="mt-[12px] grid grid-cols-5 gap-[4px]">
        {paces.map(([k, n, p]) => (
          <div key={k} className={`flex flex-col items-center border py-[8px] ${k === "T" ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200"}`}>
            <span className="heading-lg text-[13px] leading-none">{k}</span>
            <span className="mt-[5px] text-[10px] font-medium leading-none">{p}</span>
            <span className={`${mono} mt-[4px] text-[6px] ${k === "T" ? "text-white/70" : "text-neutral-400"}`}>{n}</span>
          </div>
        ))}
      </div>
      <div className="mt-[12px] border-t border-neutral-100 pt-[10px]">
        <div className="heading-lg text-[12px]">Q1 · Cruise intervals</div>
        <div className={`${mono} mt-[4px] text-[7.5px] text-amber-700`}>3 × 1mi @ 6:32/mi · 60s jog</div>
      </div>
    </Snap>
  );
}

/** Hal Higdon: the long run builds, step-backs, 20 mile peak. */
function HigdonSnap() {
  const lr = [6, 7, 5, 9, 10, 7, 12, 13, 10, 15, 16, 12, 18, 14, 20, 12, 8, 26];
  const step = [2, 5, 8, 11, 13, 15, 16];
  return (
    <Snap title="Long run · 18 weeks" value="20mi peak">
      <div className="mt-[12px] flex h-[78px] items-end gap-[3px]">
        {lr.map((v, i) => (
          <span
            key={i}
            className={`flex-1 ${i === lr.length - 1 ? "bg-[#dc2626]" : v === 20 ? "bg-neutral-900" : step.includes(i) ? "bg-neutral-300" : "bg-neutral-700"}`}
            style={{ height: `${(Math.min(v, 22) / 22) * 100}%` }}
          />
        ))}
      </div>
      <div className="mt-[6px] flex justify-between">
        <span className={`${mono} text-[7px] text-neutral-400`}>Step back every 3rd week</span>
        <span className={`${mono} text-[7px] text-[#dc2626]`}>Race</span>
      </div>
      <div className="mt-[10px] border-t border-neutral-100 pt-[10px]">
        <div className="heading-lg text-[12px]">Sat · Long Run 18mi</div>
        <div className={`${mono} mt-[4px] text-[7.5px] text-amber-700`}>Conversational · 30–90s/mi slower than goal</div>
      </div>
    </Snap>
  );
}

/** 80/20: intensity split + a week of easy / hard days. */
function EightyTwentySnap() {
  const week: [string, number, string][] = [
    ["M", 0, "Rest"],
    ["T", 1, "Z2 · 45m"],
    ["W", 2, "Z4 · 5×4m"],
    ["T", 1, "Z1 · 30m"],
    ["F", 0, "Rest"],
    ["S", 2, "Z3 · tempo"],
    ["S", 1, "Z2 · 90m"],
  ];
  return (
    <Snap title="Time in zone · this week" value="80 / 20">
      <div className="mt-[12px] flex h-[22px]">
        <span className="flex w-[80%] items-center bg-neutral-900 pl-[8px] text-[10px] font-medium text-white">80% easy</span>
        <span className="flex w-[20%] items-center justify-center bg-[#dc2626] text-[10px] font-medium text-white">20%</span>
      </div>
      <div className="mt-[12px] grid grid-cols-7 gap-[4px]">
        {week.map(([d, k], i) => (
          <div key={i} className="flex flex-col items-center gap-[4px]">
            <span className={`h-[26px] w-full ${k === 0 ? "border border-neutral-200 bg-neutral-50" : k === 1 ? "bg-neutral-900" : "bg-[#dc2626]"}`} />
            <span className={`${mono} text-[7px] text-neutral-400`}>{d}</span>
          </div>
        ))}
      </div>
      <div className="mt-[10px] border-t border-neutral-100 pt-[10px]">
        <div className="heading-lg text-[12px]">Wed · Intervals</div>
        <div className={`${mono} mt-[4px] text-[7.5px] text-amber-700`}>5 × 4min @ 95–100% LTHR</div>
      </div>
    </Snap>
  );
}

const SCHOOLS = [
  { name: "Pfitzinger", meta: "Heart rate", line: "Heart rate. Patience. Miles.", photo: "/2.jpg", href: "/build", Snap: PfitzSnap },
  { name: "Daniels", meta: "VDOT pace", line: "Pace, spoken fluently.", photo: "/4.jpg", href: "/build", Snap: DanielsSnap },
  { name: "Hal Higdon", meta: "Half · marathon", line: "The long run is the whole point.", photo: "/1.jpg", href: "/build", Snap: HigdonSnap },
  { name: "80/20", meta: "Polarized", line: "Mostly easy. Occasionally brutal.", photo: "/3.jpg", href: "/knowledge", Snap: EightyTwentySnap },
];

export function SchoolsSection() {
  return (
    <section className="bg-white px-5 pb-[72px] pt-[100px] md:px-12 md:pb-[130px] md:pt-[150px]">
      <div className="mx-auto max-w-[1344px]">
        <FadeUp>
          <div className="label-uppercase !text-[11px] text-neutral-600">The schools</div>
          <h2 className="heading-xl mt-[14px] text-[38px] !leading-[0.95] md:mt-[26px] md:text-[64px]">
            Borrowed from
            <br />
            the greats.
          </h2>
          <p className="mt-[16px] text-[16px] leading-[24px] text-neutral-500 md:mt-[30px] md:text-[20px] md:leading-[28px]">
            Pick your poison.
          </p>
        </FadeUp>

        <div className="mt-[46px] grid grid-cols-1 gap-[13px] sm:grid-cols-2 md:mt-[72px] md:gap-4 lg:grid-cols-4">
          {SCHOOLS.map(({ Snap: S, ...s }, i) => (
            <FadeUp key={s.name} delay={i * 0.08}>
              <Link
                href={s.href}
                className="group flex h-full flex-col border border-neutral-200 bg-white transition-colors hover:border-neutral-900"
              >
                <div className="relative h-[230px] w-full shrink-0 overflow-hidden md:h-[260px]">
                  <Image
                    src={s.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 336px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <S />
                  {/* slight black fade up from the cropped bottom edge */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-black/35 to-transparent" />
                </div>
                <div className="px-[18px] pb-[20px] pt-[18px] md:px-[22px] md:pb-[24px] md:pt-[22px]">
                  <div className="font-mono text-[9px] uppercase tracking-[0.08em] text-neutral-500">{s.meta}</div>
                  <h3 className="heading-lg mt-[8px] text-[19px] md:mt-[10px] md:text-[21px]">{s.name}</h3>
                  <p className="mt-[5px] text-[14px] leading-[20px] text-neutral-500 md:mt-[8px] md:text-[15px]">{s.line}</p>
                </div>
              </Link>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
