import Link from "next/link";
import { Wordmark } from "./brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-7 grid grid-cols-1 gap-3 md:grid-cols-3 md:items-center">
        <Link href="/" className="justify-self-start text-neutral-900 hover:opacity-70 transition-opacity">
          <Wordmark size={18} />
        </Link>
        <span className="label-uppercase md:justify-self-center">P.ositive M.ental A.ttitude</span>
        <a
          href="https://www.brianokarski.com"
          target="_blank"
          rel="noopener noreferrer"
          className="label-uppercase md:justify-self-end hover:text-neutral-900 transition-colors"
        >
          B.O.S(S.)
        </a>
      </div>
    </footer>
  );
}
