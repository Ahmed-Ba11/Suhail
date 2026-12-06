/**
 * AG for the Artifact: the same glass, computed after the screen is up (decision 2026-12-06).
 * Each AG paints at once as a light glass (tint + blur from the --ag-* tokens), then joins a queue that upgrades a few
 * at a time to the full glisse Glass while the page is idle. Measured cost of mounting all of a screen's glisse glass
 * at once: 0.2–1s per navigation. A glass holding focus is never swapped (typing is not interrupted).
 */
import { Glass } from "glisse";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";

const NAVY = "#1D1F42";
export type AGKind = "photo" | "surface" | "primary";

type Props = Omit<ComponentProps<typeof Glass>, "variant" | "tint" | "interactive"> & {
  kind?: AGKind;
  still?: boolean;
  over?: string;
  children?: ReactNode;
};

/* the idle queue: a few upgrades per idle slice, so no single task blocks a tap */
const queue: Array<() => void> = [];
let scheduled = false;
const idle: (cb: (d: { timeRemaining(): number }) => void) => void =
  typeof requestIdleCallback === "function"
    ? (cb) => requestIdleCallback(cb, { timeout: 700 })
    : (cb) => setTimeout(() => cb({ timeRemaining: () => 8 }), 120);
function pump() {
  scheduled = true;
  idle((d) => {
    let n = 0;
    while (queue.length && (n < 2 || d.timeRemaining() > 6) && n < 6) { queue.shift()!(); n++; }
    if (queue.length) pump(); else scheduled = false;
  });
}
function enqueue(f: () => void) { queue.push(f); if (!scheduled) pump(); }

export function AG({ kind = "surface", still, over, className = "", children, ...p }: Props) {
  const [full, setFull] = useState(false);
  const lite = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (full) return;
    let live = true;
    const tryUp = () => {
      if (!live) return;
      const el = lite.current;
      if (el && el.contains(document.activeElement)) { setTimeout(() => enqueue(tryUp), 400); return; } // never swap under the caret
      setFull(true);
    };
    enqueue(tryUp);
    return () => { live = false; };
  }, [full]);

  if (!full) {
    const { style, ...rest } = p as { style?: React.CSSProperties } & Record<string, unknown>;
    return (
      <div ref={lite} {...(rest as object)} style={style} className={className + " ag-lite"} data-ag={kind} data-ag-over={over}>
        {children}
      </div>
    );
  }
  return (
    <Glass
      interactive={!still}
      className={className + " ag-in"}
      variant={kind === "primary" ? "regular" : "clear"}
      data-ag={kind}
      data-ag-over={over}
      {...(kind === "primary" ? { tint: NAVY } : {})}
      {...p}
    >
      {children}
    </Glass>
  );
}
