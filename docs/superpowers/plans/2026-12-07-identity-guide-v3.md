# Identity Guide V3 — Prototype Plan

**Goal:** limited interactive prototype (brief §8 step 4) for owner approval.
**Spec:** `references/local/v3/Suhail-Brand-Guidelines-Redesign-v3.md` (local, git-ignored).
**Architecture:** one long fluid RTL page (not scaled plates). New source `v3.src.html` + `v3.css` + `v3.js` built by the existing `build.py` pipeline; v2 stays untouched until approval. Backup: `references/local/v3/backup-v2/`.

## Global constraints
- Approved posters, mockups, icon dock image, logo, star, screens: used unmodified (display-size copies only), never committed.
- `icon-dock-mockup-FINAL.webp` replaces `06-app-icon.png`.
- Posters and mockups labelled as ChatGPT-generated scenes; screens are real captures.
- Tokens and copy from the app and `DESIGN-SYSTEM.md`. Motion 160–360ms, once, off under reduced motion.
- No women, no religious landmarks.

## Prototype scope
Cover, brand story, typography, screens, mockups, posters; sidebar (search, collapse, scroll-spy, hash links, mobile drawer); lightbox. Other index entries are listed and marked «قيد الإكمال».

## Tasks
1. `tools/test_v3.py` (Chromium desktop + WebKit 390): nav/ARIA, scroll-spy, deep link + back, search (Arabic normalisation, English, empty, Escape), collapse persists, drawer focus return, lightbox Escape, no horizontal scroll, reduced motion shows all content. Run, see it fail.
2. `build.py --v3`: `{{v3:path|width}}` assets, output `build/suhail-identity-v3.html`.
3. `v3.src.html`, `v3.css`, `v3.js` until tests pass.
4. Screenshots + short screen recording into `references/local/v3/review/`.

## Review focus
Hash opened directly (content visible, not hidden by reveal); search with kashida/hamza variants; collapse keeps reading position; drawer on 360px; lazy images causing wrong scroll targets (set width/height).
