/** The Suhail bar's one position (prototype app-core.js): from visualViewport, applied as a transform. */
export type VV = { height: number; offsetTop: number };
export type BarGeo = { view: "home" | "search" | "results"; heroY: number; scrollTop: number; frameH: number; barH: number; kb: number; vvTop: number; vvH: number; safe: number };

/** Keyboard height; small deltas (Safari toolbars) are not a keyboard. */
export function kbHeight(innerH: number, vv: VV | null | undefined): number {
  if (!vv) return 0;
  const k = Math.round(innerH - vv.height - vv.offsetTop);
  return k > 120 ? k : 0;
}

/** Bar top in px from the screen top. A closed keyboard ignores vvTop (iOS 26 can leave it stale after blur). */
export function barY({ view, heroY, scrollTop, frameH, barH, kb, vvTop, vvH, safe }: BarGeo): number {
  if (view === "home") return heroY - scrollTop;
  if (kb > 0) return Math.round(vvTop + vvH - 10 - barH);
  return frameH - safe - barH;
}
