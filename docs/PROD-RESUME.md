# استئناف الموقع الإنتاجي بعد الهاكاثون (موقوف 2026-12-06)

قرار صاحبة المشروع: أُوقف بناء وإصلاح Next.js. لا يُدمج شيء منه في الديمو.

| الفرع | آخر commit | الحالة |
|---|---|---|
| `worktree-ui-build` | `0bc9a88` | البناء الكامل (345 unit، WebKit E2E) + موجز QA |
| `claude/fix-shell-nav-0412fe` (B1) | `9b900cc` | §5 §6 §9 منجزة ومدفوعة؛ معلّق: رجوع الإيماءة فوق النوافذ (قرار: تقفل النافذة)، الفنادق مؤجلة |
| `claude/fix-suhail-search-f402c8` (B2) | `0bc9a88` | أُوقفت قبل أي تعديل |
| `claude/fix-ui-cards-map-eeb533` (B3) | `0bc9a88` | أُوقفت قبل أي تعديل |
| `claude/qa-review-49d970` (R) | `2a1b5a8` | `docs/audit/*`: الفلو، المصفوفة، الأسباب، الأداء قبل |
| `claude/artifact-build-56cd4e` | `8d31892` | محاولة Artifact (Vanilla + SPA) — مرجع لتكامل Claude فقط |

للاستئناف: المراجعة R لفرع B1 ثم B2 ثم B3 حسب `docs/briefs/post-build-qa-work-split.md`، ثم النشر على Vercel.
