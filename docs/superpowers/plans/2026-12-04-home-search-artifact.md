# Home + Search Prototype (artifact) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** One full-screen prototype merging hero A (blur `l`) and search model A, with the section-5 fixes, published as a claude.ai artifact.

**Architecture:** Pure logic (bar position, search intent/ranking/reply, suggestion matching) lives in `app-core.js` and is unit-tested with `node --test`. `app.html` is the React+htm UI that imports it; the bar position is written straight to the DOM in one rAF loop (no setState per viewport event). `_build-artifact.mjs` copies the page and its assets into a scratch folder with flat `assets/` paths for `publish_files`.

**Tech Stack:** React 18.3.1 + htm (jsDelivr `+esm`, allowed by the artifact CSP), glisse 1.0.2 shipped as an artifact file (MIT) via an import map, Node test runner.

**Spec:** `docs/briefs/home-hero-search-approved.md` (§3, §4, §5, §6).

## Global Constraints
- Thmanyah fonts only; Gulf/Saudi copy exactly as in the spec.
- Inputs ≥16px; no `maximum-scale`; `viewport-fit=cover` + `env(safe-area-inset-*)`.
- Motion: `transform`/`opacity` only; `prefers-reduced-motion` → instant.
- Hero photos (`hero-photos/soft/*-l.jpg`) go only into the artifact upload, never into git.
- No star inside the bar; back button light glass.

## Review Focus
1. Keyboard open while the user had scrolled home → bar must start from its real on-screen spot and cancel returns to the same scroll. (test: `barY home uses heroY - scrollTop`)
2. iOS 26 `offsetTop` stuck >0 after blur → bar must not float mid-screen. (test: `barY closed keyboard ignores stale offsetTop`)
3. Tiny keyboard deltas (Safari toolbar ±50px) must not count as keyboard. (test: `kbHeight under 120 counts as closed`)
4. Suggestion tap while keyboard is open → acts on first tap (pointerdown preventDefault; manual browser check).
5. Stale result after quick re-query → ignored (request id; manual check).

---

### Task 1: `app-core.js` logic + tests
**Files:** Create `design/prototype/src-v25/app-core.js`, `design/prototype/src-v25/app-core.test.mjs`
**Produces:** `kbHeight(innerH, vv) -> number`, `barY({view, frameH, barH, heroY, scrollTop, kb, vvTop, vvH, safe}) -> number`, plus `intent`, `rank`, `reply`, `why`, `spend`, `mins`, `suggest(q, city)` moved from `search-r2.html` unchanged in behaviour.
- [ ] Tests: home → `heroY - scrollTop`; keyboard open → `vvTop + vvH - 10 - barH`; closed (search/results) → `frameH - safe - barH` even when `vvTop` stale; `kbHeight` <120 → 0; rank returns ≤3 unique places with labels الأنسب/الأقرب/الأوفر; name search returns المطابق first.
- [ ] Run `node --test design/prototype/src-v25/app-core.test.mjs` → FAIL, implement, → PASS.

### Task 2: `app.html` UI
**Files:** Create `design/prototype/src-v25/app.html`
- [ ] Full-screen on touch or `?full`, phone frame on desktop with the drawn keyboard (review only).
- [ ] Bar: one `place()` function reads `visualViewport`, computes `barY`, writes `transform` in rAF; class `kbmove` (short 0.22s) for keyboard-driven moves, view changes use the 0.44s spring; re-measure on `blur`/`focusout` (+ 300ms).
- [ ] Suggestions/ideas/follow-ups: `onPointerDown=preventDefault`, action on `click`; `touch-action:manipulation`; rows ≥52.
- [ ] Transitions both ways: home fades (opacity) while the bar travels; cancel keeps home `scrollTop`.
- [ ] Verify in browser at 390×844: open/close ×10, first-tap suggestions, results, place page, cancel.

### Task 3: Build + publish + record
**Files:** Create `design/prototype/src-v25/_build-artifact.mjs`; modify `memory/01-progress.md`, `02-decisions.md`, `05-decision-log.md`, `memory/06-deliverables.md`.
- [ ] Build to scratch folder, `publish_files`, open the published URL at mobile size.
- [ ] Commit (no photos), merge to main, push.
