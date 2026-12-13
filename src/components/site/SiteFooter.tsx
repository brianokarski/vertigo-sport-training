import Link from "next/link";
import { NAV_LINKS, Wordmark } from "./SiteNav";

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="text-neutral-900">
          <Wordmark size={18} />
        </Link>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-[14px] text-neutral-500 hover:text-neutral-900">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col gap-1 md:items-end">
          <span className="label-uppercase">Made somewhere cold</span>
          <span className="label-uppercase">P.ositive M.ental A.ttitude</span>
        </div>
      </div>
    </footer>
  );
}
