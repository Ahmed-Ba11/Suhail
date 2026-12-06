# D1 Demo Restore Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** `demo/index.html` = baseline v24 (tag `demo-baseline-v24`) + approved D1 matrix items, no prototype shell, published as a private Claude Artifact.
**Architecture:** `demo/` holds a copy of `src-v24` sources. `demo/build.py` runs the v24 build verbatim into memory, then applies ordered, asserted D1 patches (one function per matrix ID, each copying literally from its reference), and writes `demo/index.html` (single file, assets inlined) + `demo/img/` as needed.
**Tech Stack:** Python build script, vanilla HTML/CSS/JS (no new libraries). Tests: node/playwright WebKit scripts in `demo/tests/`.
**Spec:** `docs/briefs/hackathon-prototype-recovery-v4.md`, `DEMO-APPROVAL-MATRIX.md`, `DEMO-STATUS.md` (D1 card).

## Global Constraints
- No edits to `src/`, `artifact/`, `design/prototype/index.html`. No new libraries, no real GPS, no backend, no deferred glass, no Khutak, no brain layer.
- Items with status «تجربة» (A05, A07) are NOT implemented. A19 unchanged. A21 is D2.
- Literal port from references: src-v25 `app.html`/`app-core.js` (A01–A03), `cards-v2-preview.html`/`app-core-v2.js` card A only (A06).
- Smoothness gates: tap <100ms, transitions ≈300ms with baseline motions, glass stable from first frame, search bar 10 cycles no jump, every button has a destination, back restores context, RTL, width 360–430 no horizontal scroll.

## Review Focus
- Search bar open/close repeated 10× inside the Artifact iframe (visualViewport differs from local).
- Back after detail returns to the same list scroll position and filters.
- Empty fact fields (no hours/price) leave no empty container.
- Narrow 360px width: hero title with kashida not clipped.
- Returning user (saved city) skips welcome and still lands on a working home.

## Tasks (one commit per batch, `D1: ...`)
- [ ] **T1 A23 shell removal:** copy src-v24 → demo/, build, strip `.index` aside, `.phone` frame, `.island`, demo notes; `.screen` fills viewport (100dvh). Test: no `.index/.phone/.island` in DOM; screen width == viewport width at 390 and 360.
- [ ] **T2 A01+A02+A03 hero & search:** port hero-r3 + search-r2 + `barY()` from src-v25/app.html. Test: 10 focus/blur cycles, bar top delta ≤1px at rest; results ≤3 unique.
- [ ] **T3 A04+A06+A08 categories, card A, facts:** port card A from cards-v2. Test: equal card heights; empty fact hidden.
- [ ] **T4 A09+A10+A18 place page & links.** Test: no action tiles; «دلّني» href is google maps; tel:/target=_blank.
- [ ] **T5 A11+A12+A13+A14+A15+A16 glass, filter sheet, city sheet, welcome order, demo location, tab bar.**
- [ ] **T6 A17+A20+A22 back/context, map, motion audit.**
- [ ] **T7 Publish + browser verification, fill matrix evidence + DEMO-REGRESSION D1 column, push.**
