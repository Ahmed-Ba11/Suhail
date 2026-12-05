/**
 * Suhail motion system — the one place for durations, curves, springs and press response.
 * Mirrored in tokens.css (--dur-*, --out, --spring, --press-*) and checked by tests/design/tokens.test.ts.
 * Rule: no motion ever delays an action. Updates run first; motion decorates them.
 */
import { flushSync } from "react-dom";

export const motion = {
  /** ms. Exits are shorter than enters. */
  dur: { press: 150, fast: 200, base: 250, panel: 420, exit: 150 },
  ease: {
    /** enters, exits, state changes */
    out: "cubic-bezier(.23,1,.32,1)",
    /** iOS sheet curve: sheets, panels, shared element */
    spring: "cubic-bezier(.32,.72,0,1)",
  },
  /** Motion (motion.dev) springs: duration + no bounce, except after a fling. */
  springs: {
    ui: { type: "spring", duration: 0.3, bounce: 0 },
    panel: { type: "spring", duration: 0.45, bounce: 0 },
    fling: { type: "spring", duration: 0.45, bounce: 0.2 },
  },
  press: { button: 0.96, card: 0.98 },
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type VTDocument = Document & { startViewTransition?: (cb: () => void) => unknown };

/**
 * Runs `update` inside a View Transition when the browser supports it and motion is allowed;
 * otherwise runs it immediately. Never defers the update.
 * The browser snapshots the new state when the callback returns, so React state set in `update` is committed
 * synchronously (flushSync). A route change (router.push) commits later: it needs its own hand-off, not this.
 */
export function withViewTransition(update: () => void): void {
  const doc = (typeof document === "undefined" ? undefined : document) as VTDocument | undefined;
  if (!doc?.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }
  doc.startViewTransition(() => flushSync(update));
}
