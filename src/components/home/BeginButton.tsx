import Link from "next/link";

/**
 * Black primary "Begin" button. Hover: the label slides up and is replaced by "Begin →"
 * (the arrow nudges while hovered). Press: scale .97. Pure CSS — server component.
 */
export function BeginButton({
  href = "/build",
  label = "Begin",
  className = "",
}: {
  href?: string;
  label?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group relative inline-flex items-center justify-center overflow-hidden bg-neutral-950 text-white heading-lg leading-none transition-transform duration-[80ms] active:scale-[.97] ${className}`}
    >
      <style href="vs-begin-nudge" precedence="default">{`
        @keyframes vs-begin-nudge { 0%,100% { transform: translateX(0) } 50% { transform: translateX(4px) } }
        @media (prefers-reduced-motion: reduce) { .vs-begin-arrow { animation: none !important } }
      `}</style>
      <span className="block transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-[180%] motion-reduce:transition-none">
        {label}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 flex items-center justify-center gap-[0.3em] translate-y-[180%] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-y-0 motion-reduce:transition-none"
      >
        {label}
        <span className="vs-begin-arrow inline-block group-hover:[animation:vs-begin-nudge_900ms_ease-in-out_300ms_infinite]">→</span>
      </span>
    </Link>
  );
}

export function OutlineButton({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center border border-neutral-200 bg-white/50 text-neutral-900 heading-lg leading-none transition-[background-color,color,border-color,transform] duration-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white active:scale-[.97] ${className}`}
    >
      {children}
    </Link>
  );
}
