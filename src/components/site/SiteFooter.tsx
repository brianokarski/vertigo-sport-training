import Link from "next/link";
import { Wordmark } from "./brand";

/**
 * Mobile: wordmark centered on top, PMA left + B.O.S(S.) right on one line.
 * md+: wordmark left · PMA center · B.O.S(S.) right.
 * `dark`: warm black with white type (home, where it continues the Start today band).
 */
export function SiteFooter({ dark = false }: { dark?: boolean }) {
  return (
    <footer className={dark ? "border-t border-white/10 bg-[#14120f] text-white" : "border-t border-neutral-200 bg-white"}>
      <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_auto] items-center gap-x-4 gap-y-5 px-5 py-7 md:grid-cols-3 md:px-12">
        <Link
          href="/"
          className={`col-span-2 justify-self-center ${dark ? "text-white" : "text-neutral-900"} transition-opacity hover:opacity-70 md:col-span-1 md:justify-self-start`}
        >
          <Wordmark size={18} />
        </Link>
        <span className={`label-uppercase whitespace-nowrap justify-self-start md:justify-self-center ${dark ? "!text-white/60" : ""}`}>
          <span className="md:hidden">P.M.A.</span>
          <span className="hidden md:inline">P.ositive M.ental A.ttitude</span>
        </span>
        <a
          href="https://www.brianokarski.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`label-uppercase whitespace-nowrap justify-self-end transition-colors ${dark ? "!text-white/60 hover:!text-white" : "hover:text-neutral-900"}`}
        >
          B.O.S(S.)
        </a>
      </div>
    </footer>
  );
}
