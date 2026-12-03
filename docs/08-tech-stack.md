# ٨. التقنيات المعتمدة للبناء (Tech Stack)

> الحالة: 2026-12-03. القاعدة: **YAGNI** — لا تُضاف مكتبة إلا لحاجة في `docs/01-srs.md`. الإصدارات تُثبَّت في `package.json` (بدون `^` للحزم الأساسية) ويُستعمل أحدث إصدار مستقر وقت الإعداد.

| الفئة | التقنية | الغرض | سبب الاختيار | البديل |
|---|---|---|---|---|
| اللغة | **TypeScript** (strict) | كل الكود | أخطاء تُكتشف قبل التشغيل؛ يتقنها الفايب كودينق | JavaScript |
| الإطار | **Next.js 15** (App Router) | الواجهة + واجهات الخادم في مشروع واحد | قرار ق-١؛ المفاتيح في Route Handlers | Vite + React |
| مكتبة الواجهة | **React 19** | المكونات | تأتي مع Next؛ مكتبات الزجاج والحركة React | — |
| Liquid Glass | **glisse** | الأزرار، الشريط السفلي، الأوراق، المبدّلات، القوائم | قرار ق-٢؛ أقرب لـ Apple الرسمي | CSS البروتوتايب (`design/system.css.txt`) |
| التنسيق | **Tailwind CSS v4** + متغيرات CSS من `DESIGN.md` | التخطيط والمسافات والتوكنز | توكنز في مكان واحد؛ خصائص منطقية لـ RTL | CSS Modules |
| مكونات بلا شكل | **Radix UI** (Dialog، Popover فقط حين لا تغطيها glisse) | إتاحة الحوارات والقوائم | ARIA جاهز ومختبر | Base UI |
| الحركة | **Motion** (motion/react) | النوابض، layoutId، السحب | قرار سابق (`03-research`)؛ يحترم تقليل الحركة | CSS transitions |
| الدوّار | **Embla Carousel** | شريط البطايق، عارض المنيو | خفيف، يدعم RTL | CSS scroll-snap |
| الأيقونات | **Lucide** + أيقونات سهيل SVG | أيقونات بخط موحد 1.75 | قرار التصميم | — |
| التنبيهات | **Sonner** | تنبيهات مؤقتة قليلة | خفيف | Radix Toast |
| الخرائط | **Google Maps JS** عبر `@vis.gl/react-google-maps` + Map ID | الخريطة والدبابيس | شرط قوقل: بيانات Places على خريطة قوقل فقط | — |
| بيانات قوقل | **Places API (New)** + **Routes API** (Route Matrix) عبر `fetch` من الخادم | الأماكن الحية وأوقات الوصول | REST بقناع حقول؛ بلا مكتبة إضافية | — |
| الذكاء | **Gemini** `gemini-flash-latest` (احتياطي `gemini-3.5-flash-lite`) عبر `@google/genai` | وكيل سهيل بأدوات (بلا Grounding — غير متاح في المجاني) | مفتاح AI Studio مجاني | `gemini-3-flash-preview` |
| وصف الأماكن الحي | **Maps Grounding Lite** (MCP `https://mapstools.googleapis.com/mcp`، أداة `search_places`) عبر `fetch` JSON-RPC من الخادم | ملخص AI عربي للأجواء ولمن يناسب + إسناد | متاح بمفتاح Demo؛ ≈ 1000/يوم | حقولنا التحريرية فقط |
| التحقق من المدخلات | **Zod** | مدخلات الخادم، مخرجات Gemini، ملفات البيانات | مخطط واحد يُشارك بين الواجهة والخادم (DRY) | Valibot |
| الحالة | **Zustand** | المدينة، نقطة الانطلاق، الملف | صغير بلا Boilerplate | React Context |
| تخزين الجهاز | **IndexedDB** عبر `idb-keyval` + `navigator.storage.persist()` | خطاك، المحفوظات، التفضيلات (لا حسابات) | دائم وسعته أكبر من localStorage | localStorage (للإعدادات الصغيرة فقط) |
| PWA | **Serwist** (`@serwist/next`) + `app/manifest.ts` (Next Metadata) + **pwa-asset-generator** للأيقونات وصور إطلاق iOS | Service Worker (precache، offline، تحديث آمن)، manifest، التثبيت (FR-6) | خليفة next-pwa المدعوم | Service Worker يدوي |
| قاعدة البيانات | **Supabase PostgreSQL** + RLS + pgvector + pg_cron | الأماكن المنتقاة، الفعاليات، السجلات المجهولة | مجاني، SQL، RLS؛ **بدون Auth** | Neon |
| عميل القاعدة | `@supabase/supabase-js` (خادم بـ `SUPABASE_SECRET_KEY`، واجهة بـ `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` للقراءة) | | | |
| الخطوط | `next/font/local` لخط ثمانية woff2 | | تحميل مسبق بلا وميض | — |
| الاختبار: وحدة/تكامل | **Vitest** + **MSW** | المنطق والمسارات | سريع، متوافق مع TS | Jest |
| الاختبار: E2E | **Playwright** (WebKit + Chromium) + **@axe-core/playwright** | الرحلات + الإتاحة | WebKit = سفاري | — |
| الاختبار: القاعدة | **Supabase CLI** (`supabase test db` / pgTAP) | RLS | | |
| الأداء | **Lighthouse CI** | NFR-1..3 | | |
| الفحص | **ESLint** (next + typescript-eslint strict + jsx-a11y) | الأخطاء والإتاحة | | Biome |
| التنسيق | **Prettier** + prettier-plugin-tailwindcss | شكل موحد | | Biome |
| قبل الـ commit | **lefthook** (lint-staged مضمن) + **gitleaks** | فحص الملفات المعدلة والأسرار | خفيف وسريع | husky |
| التكرار | **jscpd** (حد 3٪) | كشف الكود المكرر (DRY) | | — |
| الكود الميت | **knip** | ملفات وتصديرات وحزم غير مستعملة (YAGNI) | | ts-prune |
| الأمان | `pnpm audit` + OWASP ZAP baseline | ثغرات الحزم والرؤوس | | — |
| مدير الحزم | **pnpm** | | أسرع وأصرم في الاعتماديات | npm |
| Node | **Node 22 LTS** | | | |
| CI | **GitHub Actions** | lint + typecheck + test + build لكل push | المستودع على GitHub | — |
| النشر | **Vercel** (منطقة dxb1) | preview لكل فرع، production من main | قرار ق-١/ق-٣ | Netlify |
| المحرر | **VS Code** | انظر `docs/09-dev-environment.md` | اختيار المستخدم | — |

**غير مستعمل عمداً (YAGNI):** Storybook، Redux، React Query (الطلبات قليلة وتكفيها fetch + الحالة)، Supabase Auth، أي أداة تحليلات خارجية.
