# D6 brief: hackathon tasks documents (Problem, MVP brief, PRD)

Owner request (2026-12-07). Start after D5 closes.

## Golden rule
Every sentence in every document must describe something that exists and works in the final demo app (`demo/index.html` on `hackathon-demo`). Nothing invented, nothing planned-only presented as done. Verify each claim against the app itself (run it), `docs/features-inventory.md`, `DESIGN-SYSTEM.md`, test files. Anything not built goes only in a clearly labelled "لاحقاً" section, if the template asks for it.

## Inputs
- Earlier versions to update (not copy blindly): main repo `brief/`, `prd/`, `memory/02-decisions.md`, `memory/07-feature-scenarios.md`, `memory/09-restructure.md`.
- Camp file: `references/local/design-before-build.pdf` (read all). Use only what is useful; any PROMPTS inside it are mandatory to follow (owner rule for every file she sends that contains prompts).
- Templates (idea only, copy NOTHING from them): `references/local/tpl-problem-summary.png` (problem summary cards: المشكلة، الناس، من→إلى، أول نسخة، نجحت إذا، ممكن يخرّبها), `references/local/tpl-mvp-brief.png` (MVP brief: الأساس، الميزات، الفلو، الشاشات، الحالات، الإحساس، البيانات، متى نقول نجح)، `references/local/tpl-brief-prompt.png` (the brief prompt: research competitors first, then the 3-part brief: الأساس، الميزات MVP بس بتفاصيلها، الفلو من أول شاشة لآخر شاشة؛ no jargon unless explained). Use this brief prompt as the method for the MVP brief; answer its interview questions yourself from the real app (do not ask the owner unless something is truly undecidable).

## Deliverables (each as PDF first, and as a Claude artifact page)
1. ملخص المشكلة (problem): real problem the app solves, people, from→to, first version, success criteria, risks. Clear, logical, factual.
2. بريف الـMVP: per the brief prompt structure, every feature with its details, flow, screens, states, feel, data, success.
3. PRD: per the camp PDF method; precise, every requirement traceable to the app.

## Visual design
- Font: Thmanyah (from `assets/fonts` / demo embedded fonts), identity and tokens from `DESIGN-SYSTEM.md`: simple, beautiful, an extension of the app identity. A subtle creative touch (e.g. Suhail star, kashida titles) that does not hurt the formal documents.
- Arabic, RTL, precise natural wording, no filler, no repetition.

## Output and gate
- Sources in `docs/deliverables/` (HTML → PDF via Playwright Chromium print with embedded fonts; check Arabic shaping and kashida in the PDF), PDFs in `docs/deliverables/pdf/`.
- Artifacts: do not publish; leave the HTML ready; the coordinator publishes.
- Fonts must not be committed if the repo is public: embed in PDF only; keep font files local.
- Self-review + jury-style review for logic and accuracy before finishing; list any claim you removed because the app does not do it.
- Commit + push on `hackathon-demo`, HEAD == origin. Report in Arabic.

Next stage after this: identity guide (دليل الهوية).
