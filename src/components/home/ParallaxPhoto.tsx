"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Hero photo in two layers: the mountain/sky (back) drifts slower than the trees (front) while you scroll.
 * Back layer: trees painted out (public/hero/2-bg.jpg). Front: trees cut out with alpha (public/hero/2-fg.webp).
 * Both share the same box + crop so they line up exactly at rest. Reduced motion: static.
 */
const SPEED = 0.2; // back layer moves this fraction of scroll — any revealed gap stays above the fold

export default function ParallaxPhoto({ className = "" }: { className?: string }) {
  const back = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.min(window.scrollY, window.innerHeight * 1.2);
      if (back.current) back.current.style.transform = `translate3d(0, ${y * SPEED}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const crop = `object-cover object-[58%_30%] md:object-[50%_35%] ${className}`;
  return (
    <>
      <div ref={back} className="absolute inset-0 will-change-transform">
        <Image src="/hero/2-bg.jpg" alt="" fill priority sizes="100vw" className={crop} />
      </div>
      <div className="absolute inset-0">
        <Image src="/hero/2-fg.webp" alt="" fill priority sizes="100vw" className={crop} />
      </div>
    </>
  );
}
