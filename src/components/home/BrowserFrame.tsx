/**
 * Minimal browser window used by the home-page product mockups (native 1120px wide).
 * Plain component — no hooks — so it can live inside server or client trees.
 */
export function BrowserFrame({
  url = "vertigorunning.com/build",
  className = "",
  children,
}: {
  url?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`w-[1120px] overflow-hidden rounded-[8px] border border-neutral-200 bg-white text-neutral-900 ${className}`}>
      <div className="relative flex h-[41px] items-center bg-[#f6f6f6] px-[18px]">
        <div className="flex gap-[8px]">
          <span className="h-[10px] w-[10px] rounded-full bg-[#d9d9d9]" />
          <span className="h-[10px] w-[10px] rounded-full bg-[#d9d9d9]" />
          <span className="h-[10px] w-[10px] rounded-full bg-[#d9d9d9]" />
        </div>
        <div className="absolute left-1/2 top-1/2 flex h-[25px] w-[379px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[5px] border border-neutral-200 bg-white font-mono text-[10.5px] tracking-[0.02em] text-neutral-500">
          {url}
        </div>
      </div>
      {children}
    </div>
  );
}
