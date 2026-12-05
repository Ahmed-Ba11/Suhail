# Cards, Lists & Place Details v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (native; delegated session, method given by the coordinator).

**Goal:** Refine the approved v25 prototype (`design/prototype/src-v25/app.html`) with fixed category cards, an R01 home place rail, A/B category lists (compact/expanded) and an R07-style place page.

**Architecture:** Pure logic in `app-core.js` (tested with `node --test`); place details generated from `data/places/suhail-places.json` into `place-data.js` by `_gen-place-data.mjs`; UI in `app.html` (React+htm+glisse, no new library). Native CSS motion only.

**Tech Stack:** React 18 UMD + htm + glisse 1.0.2, node:test, Playwright screenshots via the browser pane.

**Spec:** `docs/briefs/Suhail-Cards-Home-and-Place-Details-Refinement-v2.md`

## Global Constraints
- Hero A, the Suhail bar and search model A stay untouched (HERO_Y=324, bar geometry, search flow).
- Thmanyah + kashida kept; never shrink the font or drop kashida to fix clipping.
- Real data only; unknown → hidden or labelled «غير مؤكد»/«تقديري». No `.example` links.
- Google terms: place_id only stored; no Google details in data files.
- Touch targets ≥ 44px; `prefers-reduced-motion` honoured; A/B switch is prototype-only.

## Review Focus
- Hours strings that are ambiguous (lunch/dinner, «حسب اليوم») → status must be «الدوام غير مؤكد», never a guessed open/closed. Test in Task 1.
- Places missing phone/menu/reservation → those actions absent, no empty slots. Test in Task 1 (`actions`).
- Toggling compact/expanded mid-scroll → the card at the top stays put. Browser check Task 4.
- Long category words with kashida («فعاليـات», «مطاعـم») → no glyph clipped at any width. Browser check Task 3.
- Ask Suhail from a place → opens the same bar/keyboard flow with the place name in the query. Browser check Task 5.

### Task 1: Core logic (TDD)
**Files:** Modify `app-core.js`; Test `app-core.test.mjs`
**Produces:** `hoursToday(text, date) -> {open:number, close:number}|null` (minutes, close may exceed 1440); `openState(text, date) -> {state:"open"|"closed"|"unknown", label:string}`; `actions(d) -> [{k:"call"|"menu"|"reserve"|"web", href, label}]` (drops null and `.example`).
- [ ] Tests: «13:00–23:30؛ الخميس والجمعة حتى 00:30» on a Thursday → close 1470; «السبت–الأربعاء 06:00–00:00؛ …» on Monday 10:00 → open, label «مفتوح · يقفل ١٢:٠٠ ص»; lunch/dinner string → unknown; actions drops `https://x.example`.
- [ ] Run `node --test` → fail, implement, pass, commit.

### Task 2: Place data generator
**Files:** Create `_gen-place-data.mjs`, `place-data.js`; Modify `_build-artifact.mjs` to copy images for its ids.
**Produces:** `export const DETAILS={[id]:{id,city,cat,n,en,addr,desc,about,fit,hours,phone,web,menu,reserve,items,pos,neg,reviewNote,reviewSrc,low,high,spendStatus,checked,img}}` for cafe/restaurant/event/tourism with images.

### Task 3: Category card clipping fix (shared `.wc`)
Card width grows to the word (`min-width:138px`, text in flow, padding-inline 14px, padding-bottom 12px, line-height 1.6). Before/after screenshots.

### Task 4: Home rail (R01) + category list A/B
Home «قريبة منك ومفتوحة الحين» rail (tap body → details, «دلّني» → maps only). Category view: segmented compact/expanded (scroll-anchored), prototype A/B switch, 4–5 real places.

### Task 5: Place page (R07)
Hero + glass back/save, status pill, name, about; quick facts row; fit tags; compact Ask Suhail (star, 3 chips, field → approved bar flow with place context); visitor insights with source link; practical list (hours/address) + icon links; similar places rail reusing the home card; sticky bar: «دلّني» + call/menu only when real.

### Task 6: Tokens in DESIGN.md, verify 390/360/430, review, merge, republish, memory.
