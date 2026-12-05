/**
 * Suhail design tokens — the one source. scripts/emit-tokens.ts writes them to the `:root` block of
 * src/app/tokens.css (npm run tokens); tests/design/tokens.test.ts fails if the two drift. Screens never write raw values: they use var(--name)
 * through src/components/ui (enforced by tests/design/audit.test.ts).
 */
export const cssVars = {
  // colour
  bg: "#F4EFE6",
  ground: "#E8E2D6",
  surf: "#FFFDF9",
  white: "#FFFFFF",
  navy: "#1D1F42",
  "navy-2": "#2B2E5C",
  ink: "#1F1D1A",
  muted: "#6E6A62",
  muted2: "#5A564E",
  faint: "#8A857C",
  line: "rgba(31,29,26,.1)",
  ok: "#3F9A55",
  "ok-text": "#2F6B3D",
  crit: "#C8783A",
  "soon-text": "#8A4B16",
  gold: "#F2B544",
  indigo: "#40458F",
  "navy-deep": "#17193A",
  /** photo placeholder while an image loads, and its skeleton shimmer */
  "photo-wait": "#E9E2D6",
  skel: "#EEE8DE",
  "skel-hi": "#F6F2EB",
  /** category card behind its photo */
  "cat-bg": "#2A241E",
  /** empty radio ring */
  "check-ring": "#C9C4BA",
  scrim: "rgba(20,18,30,.3)",
  "photo-fade": "linear-gradient(180deg,rgba(14,12,10,0) 40%,rgba(14,12,10,.62))",
  // spacing scale
  s1: "4px",
  s2: "8px",
  s3: "12px",
  s4: "16px",
  s5: "20px",
  s6: "24px",
  s7: "32px",
  s8: "40px",
  gut: "20px",
  "gap-card": "12px",
  "pad-card": "6px",
  "pad-in": "14px",
  "sp-in": "10px",
  "sp-sec": "32px",
  "top-inset": "58px",
  "content-bottom": "124px",
  // sizes
  hit: "44px",
  "hit-lg": "52px",
  /** tall option row (city sheet) */
  "row-tall": "64px",
  "cta-h": "54px",
  "thumb": "40px",
  "hero-h": "392px",
  "media-list": "148px",
  "media-result": "176px",
  "gallery-h": "300px",
  "rail-card": "min(310px,calc(100vw - 72px))",
  "cat-card-w": "clamp(150px,43vw,172px)",
  "cat-card-h": "176px",
  // radii
  "r-sm": "12px",
  "r-md": "20px",
  "r-photo": "22px",
  "r-cat": "24px",
  "r-card": "26px",
  "r-result": "28px",
  "r-sheet": "30px",
  "r-hero": "34px",
  "r-pill": "999px",
  // type
  "font-sans": "var(--font-thmanyah-sans),system-ui,sans-serif",
  "font-serif": "var(--font-thmanyah-serif),serif",
  "fs-xs": ".75rem",
  "fs-sm": ".8125rem",
  "fs-base": ".9375rem",
  "fs-body": "1rem",
  "fs-md": "1.0625rem",
  "fs-lg": "1.25rem",
  "fs-xl": "1.3125rem",
  "fs-2xl": "1.875rem",
  "fs-hero": "2.75rem",
  "fs-word": "min(clamp(2rem,9.2vw,2.25rem),36px)",
  // elevation
  rim: "inset 0 1px 0 rgba(255,255,255,.95),inset 0 0 0 .5px rgba(31,29,26,.08)",
  "sh-card":
    "inset 0 1px 0 rgba(255,255,255,.95),inset 0 0 0 1px rgba(255,255,255,.55),0 0 0 .5px rgba(31,29,26,.1),0 14px 30px -18px rgba(31,29,26,.38),0 2px 6px -3px rgba(31,29,26,.1)",
  "sh-hero": "0 14px 30px -18px rgba(31,29,26,.35)",
  "sh-result": "0 12px 30px -14px rgba(31,29,26,.18)",
  "sh-text-photo": "0 1px 22px rgba(6,10,30,.28)",
  // adaptive glass (AG)
  "ag-blur": "10px",
  "ag-surface": "color-mix(in srgb,#FFFDF9 56%,transparent)",
  "ag-sheet": "color-mix(in srgb,#FFFDF9 97%,transparent)",
  "ag-smoke": "rgba(96,92,88,.42)",
  // motion (mirrors src/lib/motion)
  "dur-press": "150ms",
  "dur-fast": "200ms",
  "dur-base": "250ms",
  "dur-panel": "420ms",
  "dur-exit": "150ms",
  /** «عرض المزيد» height (grid rows) and its fade; chevron turn; skeleton shimmer loop */
  "dur-expand": "340ms",
  "dur-reveal": "240ms",
  "dur-turn": "300ms",
  "dur-shimmer": "1.3s",
  out: "cubic-bezier(.23,1,.32,1)",
  spring: "cubic-bezier(.32,.72,0,1)",
  "press-btn": "0.96",
  "press-card": "0.98",
} as const;

export type TokenName = keyof typeof cssVars;
/** `v("navy")` → `"var(--navy)"` — typed access for inline style props. */
export const v = (name: TokenName) => `var(--${name})`;
