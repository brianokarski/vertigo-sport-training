import Link from "next/link";

/**
 * The scribble from the Vertigo watch face (public/brand/scribble.svg, Figma "Vertigo Watchface" → Vertigo / fr965), centred.
 * Mobile: scribble on top, PMA left + B.O.S(S.) right below. md+: PMA left · scribble · B.O.S(S.) right.
 * `dark`: warm black with white type (home, where it continues the Start today band).
 */
export function SiteFooter({ dark = false }: { dark?: boolean }) {
  return (
    <footer className={dark ? "border-t border-white/10 bg-[#14120f] text-white" : "border-t border-neutral-200 bg-white"}>
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 items-center gap-y-5 px-5 py-8 md:grid-cols-[1fr_auto_1fr] md:py-10 md:px-12">
        {/* the scribble from the watch face, in the watch face's grey (#6f6f6f) via a mask */}
        <Link
          href="/"
          aria-label="Vertigo Sport home"
          className={`col-span-2 justify-self-center transition-colors md:col-span-1 md:col-start-2 md:row-start-1 ${dark ? "text-[#6f6f6f] hover:text-white" : "text-[#6f6f6f] hover:text-neutral-900"}`}
        >
          <span
            aria-hidden
            className="block h-[52px] w-[172px] bg-current md:h-[66px] md:w-[219px]"
            style={{
              maskImage: "url(/brand/scribble.svg)",
              WebkitMaskImage: "url(/brand/scribble.svg)",
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskPosition: "center",
              WebkitMaskPosition: "center",
            }}
          />
        </Link>
        <span className={`label-uppercase whitespace-nowrap justify-self-start md:col-start-1 md:row-start-1 ${dark ? "!text-white/60" : ""}`}>
          <span className="md:hidden">P.M.A.</span>
          <span className="hidden md:inline">P.ositive M.ental A.ttitude</span>
        </span>
        <a
          href="https://www.brianokarski.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`label-uppercase whitespace-nowrap justify-self-end transition-colors md:col-start-3 md:row-start-1 ${dark ? "!text-white/60 hover:!text-white" : "hover:text-neutral-900"}`}
        >
          B.O.S(S.)
        </a>
      </div>
    </footer>
  );
}
