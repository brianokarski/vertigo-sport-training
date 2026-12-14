/**
 * The Vertigo mark, raw: a 5×5 pixel grid. At rest it spells a V over a faint grid.
 * Sending: every pixel fires. Thinking: a tail chases clockwise round the outer ring,
 * the inner ring runs the other way and the centre blinks. Pure CSS (keyframes in globals.css).
 */
export type MarkState = "idle" | "sending" | "thinking";

const V = new Set(["0,0", "0,4", "1,0", "1,4", "2,1", "2,3", "3,1", "3,3", "4,2"]);
const OUTER = [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [3, 0], [2, 0], [1, 0]];
const INNER = [[1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3]]; // counter-clockwise
const OUTER_S = 1.4;
const INNER_S = 1.05;

function thinkingStyle(r: number, c: number): React.CSSProperties {
  const o = OUTER.findIndex(([y, x]) => y === r && x === c);
  if (o >= 0) return { animation: `vg-tail ${OUTER_S}s linear ${(o / OUTER.length - 1) * OUTER_S}s infinite` };
  const i = INNER.findIndex(([y, x]) => y === r && x === c);
  if (i >= 0) return { animation: `vg-tail ${INNER_S}s linear ${(i / INNER.length - 1) * INNER_S}s infinite` };
  return { animation: "vg-blink 0.7s steps(2, jump-none) infinite" };
}

export default function PixelMark({ state = "idle", className = "" }: { state?: MarkState; className?: string }) {
  const cells = [];
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 5; c++) {
      const on = V.has(`${r},${c}`);
      const style: React.CSSProperties =
        state === "thinking" ? thinkingStyle(r, c) : { opacity: state === "sending" ? 1 : on ? 1 : 0.14 };
      cells.push(<span key={`${r}${c}`} className="h-[3px] w-[3px] bg-current transition-opacity duration-200 motion-reduce:!animate-none" style={style} />);
    }
  return (
    <span aria-hidden className={`grid h-[23px] w-[23px] shrink-0 grid-cols-5 content-center justify-center gap-[2px] ${className}`}>
      {cells}
    </span>
  );
}
