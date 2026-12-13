import Link from "next/link";
import { Wordmark } from "./brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-7 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="text-neutral-900 hover:opacity-70 transition-opacity">
          <Wordmark size={18} />
        </Link>
        <span className="label-uppercase">P.ositive M.ental A.ttitude</span>
        <a
          href="https://www.brianokarski.com"
          target="_blank"
          rel="noopener noreferrer"
          className="label-uppercase hover:text-neutral-900 transition-colors"
        >
          B.O.S(S.)
        </a>
      </div>
    </footer>
  );
}
