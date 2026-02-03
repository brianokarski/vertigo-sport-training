"use client";

import { cn } from "@/lib/utils";

export function GridBackground({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative min-h-screen w-full bg-zinc-950 bg-grid-white/[0.03]",
        className
      )}
    >
      {/* Radial gradient overlay */}
      <div className="pointer-events-none absolute inset-0 bg-zinc-950 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
