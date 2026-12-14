import Image from "next/image";
import Link from "next/link";
import FadeUp from "./FadeUp";

/* ── Little UI snapshots that sit on each photo ───────────────────────── */

const mono = "font-mono uppercase tracking-[0.08em]";

function Snap({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`absolute bottom-[14px] left-[14px] w-[196px] border border-neutral-200 bg-white/95 p-[11px] text-neutral-900 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.35)] backdrop-blur-sm transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-[4px] ${className}`}
    >
      {children}
    </div>
  );
}

/** Pfitzinger: % max-HR zones, LT highlighted. */
function PfitzSnap() {
  const zones: [string, string, number, number, boolean?][] = [
    ["Recovery", "70–76%", 0, 30],
    ["GA", "70–81%", 0, 55],
    ["Endurance", "74–84%", 15, 70],
    ["LT", "80–91%", 40, 100, true],
    ["VO2max", "94–98%", 80, 100],
  ];
  return (
    <Snap>
      <div className="flex items-baseline justify-between">
        <span className={`${mono} text-[7px] text-neutral-500`}>% Max HR · 185</span>
        <span className="heading-lg text-[10px]">LT · 8mi</span>
      </div>
      <div className="mt-[8px] flex flex-col gap-[5px]">
        {zones.map(([n, pct, a, b, on]) => (
          <div key={n} className="flex items-center gap-[6px]">
            <span className={`${mono} w-[50px] text-[6.5px] ${on ? "text-neutral-900" : "text-neutral-500"}`}>{n}</span>
            <span className="relative h-[5px] flex-1 bg-neutral-100">
              <span className={`absolute inset-y-0 ${on ? "bg-[#dc2626]" : "bg-neutral-900"}`} style={{ left: `${a}%`, width: `${b - a}%` }} />
            </span>
            <span className={`${mono} w-[34px] text-right text-[6.5px] ${on ? "text-neutral-900" : "text-neutral-400"}`}>{pct}</span>
          </div>
        ))}
      </div>
    </Snap>
  );
}

/** Daniels: VDOT pace table. */
function DanielsSnap() {
  const paces: [string, string, string][] = [
    ["E", "Easy", "8:14"],
    ["M", "Marathon", "7:12"],
    ["T", "Threshold", "6:32"],
    ["I", "Interval", "6:00"],
    ["R", "Repetition", "5:40"],
  ];
  return (
    <Snap>
      <div className="flex items-end justify-between">
        <span className={`${mono} text-[7px] text-neutral-500`}>VDOT</span>
        <span className="heading-lg text-[20px] leading-none">50</span>
      </div>
      <div className="mt-[7px] grid grid-cols-5 gap-[3px]">
        {paces.map(([k, n, p]) => (
          <div key={k} className={`flex flex-col items-center border py-[5px] ${k === "T" ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200"}`}>
            <span className="heading-lg text-[10px] leading-none">{k}</span>
            <span className="mt-[3px] text-[8.5px] font-medium leading-none">{p}</span>
            <span className={`${mono} mt-[3px] text-[5px] ${k === "T" ? "text-white/70" : "text-neutral-400"}`}>{n.slice(0, 5)}</span>
          </div>
        ))}
      </div>
      <div className={`${mono} mt-[7px] text-[6.5px] text-neutral-500`}>Q1 · T 3×1mi @ 6:32/mi</div>
    </Snap>
  );
}

/** Hal Higdon: the long run builds, step-backs, 20 mile peak. */
function HigdonSnap() {
  const lr = [6, 7, 5, 9, 10, 7, 12, 13, 10, 15, 16, 12, 18, 14, 20, 12, 8, 26];
  return (
    <Snap>
      <div className="flex items-baseline justify-between">
        <span className={`${mono} text-[7px] text-neutral-500`}>Long run · 18 wk</span>
        <span className="heading-lg text-[10px]">20mi peak</span>
      </div>
      <div className="mt-[8px] flex h-[46px] items-end gap-[2px]">
        {lr.map((v, i) => (
          <span
            key={i}
            className={`flex-1 ${i === lr.length - 1 ? "bg-[#dc2626]" : v === 20 ? "bg-neutral-900" : [2, 5, 8, 11, 13, 15, 16].includes(i) ? "bg-neutral-300" : "bg-neutral-700"}`}
            style={{ height: `${(Math.min(v, 22) / 22) * 100}%` }}
          />
        ))}
      </div>
      <div className="mt-[6px] flex justify-between">
        <span className={`${mono} text-[6.5px] text-neutral-400`}>Step back every 3rd</span>
        <span className={`${mono} text-[6.5px] text-[#dc2626]`}>Race</span>
      </div>
    </Snap>
  );
}

/** 80/20: intensity split. */
function EightyTwentySnap() {
  const week: [string, number][] = [
    ["M", 0],
    ["T", 1],
    ["W", 1],
    ["T", 2],
    ["F", 0],
    ["S", 1],
    ["S", 1],
  ];
  return (
    <Snap>
      <div className="flex items-baseline justify-between">
        <span className={`${mono} text-[7px] text-neutral-500`}>Time in zone · week</span>
        <span className="heading-lg text-[10px]">80 / 20</span>
      </div>
      <div className="mt-[8px] flex h-[16px]">
        <span className="flex w-[80%] items-center bg-neutral-900 pl-[6px] text-[8px] font-medium text-white">80% easy</span>
        <span className="flex w-[20%] items-center justify-center bg-[#dc2626] text-[8px] font-medium text-white">20%</span>
      </div>
      <div className="mt-[8px] grid grid-cols-7 gap-[3px]">
        {week.map(([d, k], i) => (
          <div key={i} className="flex flex-col items-center gap-[3px]">
            <span className={`h-[14px] w-full ${k === 0 ? "bg-neutral-100" : k === 1 ? "bg-neutral-900" : "bg-[#dc2626]"}`} />
            <span className={`${mono} text-[6px] text-neutral-400`}>{d}</span>
          </div>
        ))}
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
                <div className="relative h-[210px] w-full shrink-0 overflow-hidden md:h-[240px]">
                  <Image
                    src={s.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 336px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                  <S />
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
