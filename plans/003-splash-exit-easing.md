# 003 — Splash exit uses the project curve

- Severity: LOW (easing & tokens) · Commit: 0462959 · Status: DONE

## Problem
`src/components/blocks/welcome/welcome.css:36`

```css
.wl-splash[data-leaving] .sp-name, .wl-splash[data-leaving] .sp-sub { opacity: 0; translate: 0 -6px; transition: opacity .25s ease, translate .25s ease; }
```

This exit uses the browser's default `ease` with a literal `.25s`. Every other exit uses `--out` (`cubic-bezier(.23,1,.32,1)`) and `--dur-exit` (150ms). Exits should be softer and shorter than enters.

## Change

```css
transition: opacity var(--dur-exit) var(--out), translate var(--dur-exit) var(--out);
```

## Verify
- WebKit: run `e2e/welcome.e2e.spec.ts`.
- Feel check: the splash name should lift away quickly, with no lingering.
