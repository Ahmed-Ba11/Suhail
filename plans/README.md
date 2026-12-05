# Animation plans (improve-animations, quick audit before deploy, 2026-12-06)

| # | Plan | Severity | Status |
|---|---|---|---|
| 001 | Cap the results stagger | MEDIUM | DONE |
| 002 | Filter button collapse under reduced motion | LOW | DONE |
| 003 | Splash exit uses the project curve | LOW | DONE |

The plans have no dependencies on each other, so they can run in any order.

## Checked and cleared
- **Tokens:** `--out` and `--spring` are both ease-out curves. There is no `ease-in` on UI and no `transition: all`.
- **No `scale(0)`:** the smallest starting scale is `.2`, on the splash core, which runs once.
- **Press feedback:** a 150ms scale on every button and card.
- **Reduced motion:** a global keyframe kill, plus per-block transition kills.
- **Blur:** the largest animated blur is 6px (welcome slot).

## Kept by design
- `.controls` keeps a permanent `will-change`. It moves on every focus of the search bar.
- `.lc .more` animates `grid-template-rows`. This is the standard height-reveal pattern, and reduced motion is covered.
- `.w2-ph img` animates scale from 1.02 to 1 under the crossfade. This is a settle, not travel.
