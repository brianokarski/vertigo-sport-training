// Server-safe shared nav data + wordmark (no "use client" — importable from server and client components).

export const NAV_LINKS = [
  { href: "/build", label: "Training Planner" },
  { href: "/knowledge", label: "Methods" },
  { href: "/connect", label: "Connect Claude" },
] as const;

/** Right-hand nav button. */
export const SAMPLE_LINK = { href: "/2026-training-plan", label: "Sample plan" } as const;

export function Wordmark({ className = "", size = 22 }: { className?: string; size?: number }) {
  return (
    <span className={`inline-flex items-center tracking-tight ${className}`} style={{ fontSize: size }}>
      <span className="heading-lg leading-none">VERTIGO</span>
      <span className="inline-block" style={{ width: size * 0.7 }} />
      <span className="leading-none" style={{ fontFamily: "'Van Dijk', serif", fontWeight: 400, fontStyle: "italic" }}>
        sport
      </span>
    </span>
  );
}
