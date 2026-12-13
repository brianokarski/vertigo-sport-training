import Image from "next/image";
import Link from "next/link";
import FadeUp from "./FadeUp";

const SCHOOLS = [
  { name: "Hal Higdon", meta: "Half · marathon", line: "The long run is the whole point.", photo: "/1.jpg" },
  { name: "Pfitzinger", meta: "Heart rate", line: "Heart rate. Patience. Miles.", photo: "/2.jpg" },
  { name: "SWAP", meta: "Trail · ultra", line: "For the ones who go up mountains.", photo: "/3.jpg" },
  { name: "Daniels", meta: "VDOT pace", line: "Pace, spoken fluently.", photo: "/4.jpg" },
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
            Four ways to get faster. None of them new. All of them work.
          </p>
        </FadeUp>

        <div className="mt-[46px] grid grid-cols-1 gap-[13px] md:mt-[72px] md:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {SCHOOLS.map((s, i) => (
            <FadeUp key={s.name} delay={i * 0.08}>
              <Link
                href="/build"
                className="group flex h-[113px] border border-neutral-200 bg-white transition-colors hover:border-neutral-900 md:h-auto md:flex-col"
              >
                <div className="relative w-[100px] shrink-0 overflow-hidden md:h-[220px] md:w-full">
                  <Image
                    src={s.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 336px, (min-width: 768px) 50vw, 100px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-col justify-center px-[14px] md:block md:px-[22px] md:pb-[24px] md:pt-[24px]">
                  <div className="font-mono text-[9px] uppercase tracking-[0.08em] text-neutral-500">{s.meta}</div>
                  <h3 className="heading-lg mt-[6px] text-[18px] md:mt-[10px] md:text-[21px]">{s.name}</h3>
                  <p className="mt-[5px] text-[13.5px] leading-[20px] text-neutral-500 md:mt-[8px] md:text-[15px]">{s.line}</p>
                </div>
              </Link>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
