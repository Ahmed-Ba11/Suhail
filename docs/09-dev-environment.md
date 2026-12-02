# ٩. بيئة التطوير وجودة الكود

> المحرر: **VS Code** — افتح مجلد المشروع كاملاً (`nmkkn-سهيل`)، وكود التطبيق في `app/`.

## ١. بنية المجلدات
```
nmkkn-سهيل/
├─ app/                      ← تطبيق Next.js (كل الكود)
│  ├─ src/
│  │  ├─ app/                ← الصفحات والمسارات (App Router)
│  │  │  ├─ (onboarding)/    ← السبلاش، أهلاً، الترحيب
│  │  │  ├─ p/[placeId]/     ← صفحة المكان
│  │  │  ├─ khataak/ map/ suhail/ me/
│  │  │  └─ api/             ← واجهات الخادم (places, routes, suhail, confirm, events, nbhd)
│  │  ├─ features/           ← كل ميزة في مجلدها: مكوناتها + منطقها + اختباراتها
│  │  │  ├─ recommend/  place/  continue-trip/  khataak/  suhail/  privacy/  location/
│  │  ├─ ui/                 ← مكونات مشتركة (زجاج، بطاقة مكان، كبسولة، ورقة)
│  │  ├─ lib/                ← أدوات مشتركة بلا واجهة (google/, gemini/, db/, geo.ts, schema/)
│  │  └─ styles/             ← tokens.css من DESIGN.md
│  ├─ public/                ← الخطوط، الأيقونات، manifest
│  ├─ supabase/              ← migrations/, tests/, seed.sql
│  ├─ tests/e2e/ tests/evals/
│  ├─ scripts/               ← import-places.ts
│  └─ README.md
├─ data/places/              ← ملفات الأماكن المنتقاة JSON + REPORT.md
├─ design/  docs/  memory/  content/
└─ .vscode/                  ← إعدادات وإضافات موصى بها
```
القاعدة: **قسّم حسب الميزة لا حسب الطبقة**؛ الملف بمسؤولية واحدة؛ ما يُستعمل في ميزتين ينتقل لـ `ui/` أو `lib/` (لا نسخ).

## ٢. السكربتات (`app/package.json`)
| الأمر | الوظيفة |
|---|---|
| `pnpm dev` | تشغيل محلي على http://localhost:3000 |
| `pnpm build` / `pnpm start` | بناء وتشغيل الإنتاج |
| `pnpm lint` / `pnpm format` | ESLint / Prettier |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` / `pnpm test:e2e` | Vitest / Playwright |
| `pnpm db:start` / `pnpm db:test` | Supabase محلي / اختبارات RLS |
| `pnpm data:import` | استيراد `data/places/*.json` بعد التحقق |
| `pnpm check` | **البوابة الكاملة:** lint + typecheck + test + jscpd + knip — تُشغَّل قبل كل ادعاء إنجاز |

## ٣. إعدادات VS Code
`.vscode/extensions.json` (يقترحها VS Code تلقائياً عند فتح المجلد):
`dbaeumer.vscode-eslint` · `esbenp.prettier-vscode` · `bradlc.vscode-tailwindcss` · `vitest.explorer` · `ms-playwright.playwright` · `supabase.vscode-supabase-extension` · `eamodio.gitlens` · `usernamehw.errorlens` · `yoavbls.pretty-ts-errors`

`.vscode/settings.json`: التنسيق عند الحفظ بـ Prettier، إصلاح ESLint عند الحفظ، `typescript.tsdk` من المشروع، `files.eol: "\n"`، استثناء `.next` و`node_modules` من البحث.

## ٤. README
`app/README.md` بالعربي: وش هو سهيل (سطران) · المتطلبات (Node 22، pnpm) · التشغيل بثلاث خطوات (`pnpm i` ← انسخ `.env.example` إلى `.env.local` ← `pnpm dev`) · السكربتات · البنية · روابط `docs/`. لا أسرار فيه.

## ٥. ضوابط جودة الكود (إلزامية)
| المبدأ | التطبيق | الأداة |
|---|---|---|
| صحيح | TypeScript strict، لا `any`، Zod على كل حدود خارجية | tsc، ESLint |
| لا تكرار (DRY) | مخطط/ثابت/مكوّن واحد لكل مفهوم؛ النصوص في `features/*/copy.ts` | jscpd ≤ 3٪ |
| لا كود زائد (YAGNI) | لا ميزة أو خيار أو تجريد خارج `docs/01`؛ لا كود معلّق | knip = 0 |
| أسماء واضحة | إنجليزية للكود بالمصطلحات: `Place`, `CuratedPlace`, `Origin`, `nextStop`, `Khataak`; الدوال أفعال؛ لا اختصارات | مراجعة |
| اختبار أولاً | كل منطق في `lib/` و`features/*/logic` يبدأ باختبار فاشل | Vitest |
| تحقق قبل الادعاء | لا «تم» إلا بعد `pnpm check` + فتح الشاشة فعلاً | — |
| مراجعة | مراجعة كود لكل مرحلة قبل الدمج | انظر `docs/06` §٥ |
| أمان | لا أسرار في الكود؛ مفاتيح الخادم فقط في Route Handlers | gitleaks، ESLint `no-restricted-imports` لمنع استيراد `lib/server` في الواجهة |
| Git | commit صغير لكل خطوة خضراء، رسالة واضحة (`feat:`/`fix:`/`test:`)، push بعد كل إنجاز | lefthook |
