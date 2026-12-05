# 001 — Cap the results stagger

- Severity: MEDIUM (purpose & frequency) · Commit: 0462959 · Status: DONE

## Problem
`src/components/blocks/home/home.css:92`

```css
.cards > * { animation: rise .35s var(--out) both; animation-delay: calc(var(--i) * 120ms); }
```

Suhail's result cards appear after every search, and that happens often. The delay has no cap. With 120ms per card, the 6th card waits 600ms before its 350ms rise even starts. People who search again and again end up waiting for motion.

## Change
Cap the index at 3, and use 60ms per step. The last card then starts at 180ms at most:

```css
.cards > * { animation: rise .35s var(--out) both; animation-delay: calc(min(var(--i), 3) * 60ms); }
```

## Scope
Change only this one line. Leave the `rise` keyframes, the `.35s` duration and the reduced-motion block as they are.

## Verify
- WebKit: run `e2e/home.e2e.spec.ts`.
- Feel check: in the Animations panel at 10%, the cards should read as a quick sequence rather than a queue.
