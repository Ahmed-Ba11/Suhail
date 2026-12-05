// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { motion, prefersReducedMotion, withViewTransition } from "@/lib/motion";

afterEach(() => {
  delete (document as { startViewTransition?: unknown }).startViewTransition;
  vi.restoreAllMocks();
});

describe("motion tokens", () => {
  it("exits are shorter than enters; press scales are the system ones", () => {
    expect(motion.dur.exit).toBeLessThan(motion.dur.panel);
    expect(motion.press.button).toBe(0.96);
    expect(motion.press.card).toBe(0.98);
  });
});

describe("withViewTransition", () => {
  it("runs the update at once when the browser has no View Transitions (the action is never delayed)", () => {
    const update = vi.fn();
    withViewTransition(update);
    expect(update).toHaveBeenCalledTimes(1);
  });
  it("uses document.startViewTransition when available", () => {
    const start = vi.fn((cb: () => void) => { cb(); return {}; });
    (document as unknown as { startViewTransition: typeof start }).startViewTransition = start;
    const update = vi.fn();
    withViewTransition(update);
    expect(start).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
  });
  it("skips the transition under reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const start = vi.fn();
    (document as unknown as { startViewTransition: typeof start }).startViewTransition = start;
    const update = vi.fn();
    expect(prefersReducedMotion()).toBe(true);
    withViewTransition(update);
    expect(start).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledTimes(1);
  });
});
