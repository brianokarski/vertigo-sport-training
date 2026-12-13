"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { NAV_LINKS, Wordmark } from "./brand";

export { NAV_LINKS, Wordmark };

/**
 * Site-wide nav. `overlay` = transparent with white type, absolutely positioned over a dark hero photo.
 */
export function SiteNav({ variant = "default" }: { variant?: "default" | "overlay" }) {
  const [open, setOpen] = useState(false);
  // Page was scrolled when the menu opened: pin the header (and give the overlay a solid bar) so the close button stays reachable.
  const [scrolledOnOpen, setScrolledOnOpen] = useState(false);
  const overlay = variant === "overlay";
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const ink = overlay ? "text-white" : "text-neutral-900";
  const pinned = open && scrolledOnOpen;
  const position = pinned ? "fixed inset-x-0 top-0 z-50" : overlay ? "absolute inset-x-0 top-0 z-50" : "relative z-50";
  const skin = overlay ? (pinned ? "bg-neutral-950" : "") : "bg-white border-b border-neutral-200";
  return (
    <header className={`${position} ${skin}`}>
      <div className="mx-auto flex h-16 md:h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-12">
        <Link href="/" aria-label="Vertigo Sport home" className={`${ink} hover:opacity-70 transition-opacity`}>
          <Wordmark size={20} className="md:text-[22px]" />
        </Link>

        <nav className="hidden lg:flex items-center gap-9">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`whitespace-nowrap text-[15px] ${ink} hover:opacity-60 transition-opacity`}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/connect"
            className={`hidden lg:inline-flex whitespace-nowrap heading-lg text-[13px] px-4 py-2.5 border transition-all ${
              overlay
                ? "border-white/40 text-white hover:bg-white hover:text-neutral-900"
                : "border-neutral-200 text-neutral-900 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
            }`}
          >
            Meet the coach
          </Link>
          <Link
            href="/build"
            className={`heading-lg text-[12px] md:text-[13px] px-3.5 md:px-[18px] py-2 md:py-2.5 transition-opacity hover:opacity-85 ${
              overlay ? "bg-white text-neutral-900" : "bg-neutral-900 text-white"
            }`}
          >
            Begin
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => {
              if (!open) setScrolledOnOpen(window.scrollY > 0);
              setOpen(!open);
            }}
            className={`lg:hidden ml-1 flex h-9 w-9 flex-col items-center justify-center gap-[5px] ${ink}`}
          >
            <span className={`block h-[2px] w-5 bg-current transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
            <span className={`block h-[2px] w-5 bg-current transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 top-16 md:top-[76px] z-40 bg-white px-5 pt-6 pb-10 flex flex-col">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="heading-lg text-[34px] leading-tight py-3 border-b border-neutral-100 text-neutral-900"
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-auto flex flex-col gap-3">
            <Link href="/connect" onClick={() => setOpen(false)} className="heading-lg text-center text-[15px] py-4 border border-neutral-200">
              Meet the coach
            </Link>
            <Link href="/build" onClick={() => setOpen(false)} className="heading-lg text-center text-[15px] py-4 bg-neutral-900 text-white">
              Begin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
