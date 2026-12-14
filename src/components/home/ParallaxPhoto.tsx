"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Hero photo, one layer. It drifts down at a fraction of scroll speed, so it lags behind the page.
 * The gap it opens is always above the fold, and the section clips the overflow. Reduced motion: static.
 */
const SPEED = 0.22;

export default function ParallaxPhoto({ src = "/2.jpg", className = "" }: { src?: string; className?: string }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.min(window.scrollY, window.innerHeight * 1.2);
      if (layer.current) layer.current.style.transform = `translate3d(0, ${y * SPEED}px, 0)`;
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

  return (
    <div ref={layer} className="absolute inset-0 will-change-transform">
      {/* peak sits at ~47% across: keep it centred on narrow screens */}
      <Image src={src} alt="" fill priority sizes="100vw" className={`object-cover object-[46%_30%] md:object-[50%_35%] ${className}`} />
    </div>
  );
}
