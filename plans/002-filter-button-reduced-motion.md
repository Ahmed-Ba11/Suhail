# 002 — Filter button collapse under reduced motion

- Severity: LOW (accessibility) · Commit: 0462959 · Status: DONE

## Problem
`src/components/blocks/home/home.css:46`

```css
.flt { … transition: opacity var(--dur-fast), width var(--dur-base) var(--spring), margin var(--dur-base) var(--spring); }
```

When typing starts, the filter button's width and margin spring shut, and the ask bar slides wider. That is travel. The `prefers-reduced-motion: reduce` block at line 94 lists `.controls, .home .screen, .calm, .res, .sugg`, but `.flt` is missing from it.

## Change
Add `.flt` to that selector list:

```css
.controls, .home .screen, .calm, .res, .sugg, .flt { transition-duration: .01s !important; }
```

## Verify
Run the WebKit check with `reducedMotion: "reduce"`. The computed `transition-duration` of `.flt` should be `0.01s` for every property.
