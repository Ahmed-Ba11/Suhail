# Suhail v1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** بناء سهيل v1 (PWA عربي RTL) يغطي متطلبات P0 في `docs/01-srs.md` ثم P1 حسب الوقت، ومنشور على Vercel قبل الأحد 2026-12-06 11:59 م.

**Constraints update (2026-12-03):** Maps Demo Key (بلا مراجعات ولا صور)، Gemini مجاني بلا Grounding، الوصف الحي عبر Maps Grounding Lite — انظر `docs/02` §٠.

**Architecture:** Next.js (App Router) واحد في `app/`: الواجهة + Route Handlers تحفظ المفاتيح وتمرّر الطلبات إلى Google Places/Routes وGemini. Supabase يحمل بياناتنا العامة (90 مكاناً منتقى، فعاليات، أحياء) وسجلات مجهولة فقط. **لا حسابات**: بيانات المستخدم في IndexedDB على جهازه.

**Tech Stack:** `docs/08-tech-stack.md` (TypeScript strict · Next.js 15 · glisse · Tailwind v4 · Motion · Zod · Zustand · idb-keyval · Serwist · Supabase · @google/genai · Vitest/MSW · Playwright/axe · pnpm · Vercel).

**Spec:** `docs/01-srs.md` · `docs/02-architecture.md` · `docs/03-data-schema.md` · `docs/05-test-plan.md` · `docs/09-dev-environment.md` · المرجع البصري: البروتوتايب النهائي في `design/prototype/` + `DESIGN.md`.

## Global Constraints
- `<html lang="ar" dir="rtl">`؛ خصائص CSS منطقية فقط؛ أرقام 0-9؛ السعر «≈ 45 ر.س» (وفي صفحة المكان «للشخص»).
- لا عمود ولا ملف يخزّن محتوى قوقل؛ المسموح: `place_id` دائماً، الإحداثيات في `places_geo_cache` ≤ 29 يوماً.
- الموقع يُقرّب إلى 3 خانات عشرية قبل مغادرة الجهاز؛ لا `watchPosition`؛ لا تخزين للموقع في أي مكان.
- لا تسجيل دخول ولا Supabase Auth ولا جدول فيه معرّف مستخدم.
- المفاتيح غير `NEXT_PUBLIC_*` تُقرأ فقط في `src/lib/server/**`؛ ESLint يمنع استيرادها من الواجهة.
- كل مدخل خادم ومخرج Gemini يمر بـ Zod؛ الأخطاء `{ error: { code, message_ar } }`.
- حد الطلبات: 60/دقيقة للمسارات الخفيفة، `/api/suhail` 10/دقيقة و100/يوم لكل عميل.
- إسناد في كل عرض: شعار/نص Google Maps + googleMapsUri + إسناد Grounding Lite؛ صورنا بمصدرها ومصوّرها ورخصتها. (سابقاً: كتّاب المراجعات، المصورون، `googleMapsUri`.
- أهداف لمس ≥ 44px؛ الحركة transform/opacity فقط وتحترم `prefers-reduced-motion`.
- البوابة قبل أي ادعاء إنجاز: `pnpm check` أخضر.

## Review Focus
1. مكان بلا `priceRange` في قوقل ولا سعر منتقى → يظهر «السعر غير معروف» ولا يدخل «الأوفر» (اختبار في Task 5).
2. مدخل حي بأحرف/مسافات غريبة أو فارغ («  العتيبيه ») → تطبيع وقص قبل المطابقة (اختبار في Task 4).
3. انقطاع الإنترنت أثناء رد سهيل → يتوقف البث برسالة بصوت سهيل ويبقى نص المستخدم (اختبار في Task 9).
4. سفاري الخاص/IndexedDB مرفوض → التطبيق يعمل بذاكرة الجلسة ويقول إن خطاك ما راح ينحفظ (اختبار في Task 7).
5. استيراد نسخة خطاك تالفة أو من إصدار آخر → رفض واضح بلا مسح البيانات الحالية (اختبار في Task 7).

---

### Task 1: الأساس (scaffold + tokens + CI + security headers)
**Files:** Create `app/` (Next.js TS) · `app/src/styles/tokens.css` · `app/src/app/layout.tsx` · `app/next.config.ts` (headers) · `app/eslint.config.mjs` · `app/lefthook.yml` · `.github/workflows/ci.yml` · `.vscode/{settings,extensions}.json` · `app/README.md` · `app/.env.example`
**Interfaces:** Produces: سكربتات `docs/09` §٢؛ متغيرات CSS بأسماء `DESIGN.md`؛ رؤوس CSP/HSTS من `docs/02` §٩.
- [ ] Step 1: اختبار Playwright `tests/e2e/shell.spec.ts`: الصفحة `/` لها `dir="rtl"` و`lang="ar"`، ورأس `content-security-policy` يحوي `frame-ancestors 'none'`، و axe بلا مخالفات critical.
- [ ] Step 2: شغّل `pnpm test:e2e shell` → FAIL.
- [ ] Step 3: أنشئ المشروع، tokens من `DESIGN.md`، خط ثمانية بـ `next/font/local`، الرؤوس، ESLint (`no-restricted-imports` لـ `@/lib/server/*` في `src/app/**/page.tsx` و`src/features/**/ui/**`)، lefthook (lint-staged + gitleaks)، CI.
- [ ] Step 4: `pnpm check && pnpm test:e2e shell` → PASS؛ نشر preview على Vercel (dxb1).
- [ ] Step 5: commit `chore: scaffold app with tokens, headers, CI`.

### Task 2: قاعدة البيانات + RLS + الاستيراد
**Files:** `app/supabase/migrations/0001_init.sql` · `app/supabase/tests/rls.test.sql` · `app/src/lib/schema/curated-place.ts` · `app/scripts/import-places.ts`
**Interfaces:** Produces: `CuratedPlaceSchema` (Zod، أعمدة `docs/03`)؛ عرض `v_curated_public`؛ `importPlaces(city: CityId): Promise<{inserted:number; rejected:{place_id:string; reason:string}[]}>`؛ `type CityId = 'riyadh'|'jeddah'|'makkah'`.
- [ ] Step 1: pgTAP: anon يقرأ `v_curated_public` حيث `status='published'` فقط؛ anon لا يقرأ ولا يكتب `price_confirmations`, `usage_events`, `rate_buckets`, `places_geo_cache`؛ إدراج `published` مع `confidence='uncertain'` يفشل.
- [ ] Step 2: Vitest `import-places.test.ts`: صف بلا `sources` مرفوض بسبب `sources_required`؛ `price_min > price_max` مرفوض.
- [ ] Step 3: `pnpm db:test && pnpm test import` → FAIL.
- [ ] Step 4: الهجرة (+ pg_cron يحذف `places_geo_cache` المنتهي ويمسح `rate_buckets` الأقدم من 24 ساعة) والمخطط والسكربت.
- [ ] Step 5: PASS؛ `pnpm data:import` على ملفات `data/places/` → 90 صفاً.
- [ ] Step 6: commit.

### Task 3: أدوات الخادم المشتركة (geo, rate limit, errors, google client)
**Files:** `src/lib/geo.ts` · `src/lib/server/rate-limit.ts` · `src/lib/server/http.ts` · `src/lib/server/google/places.ts` · `src/lib/server/google/routes.ts` + اختباراتها
**Interfaces:** Produces:
- `roundOrigin(o:{lat:number;lng:number}): {lat:number;lng:number}` (3 خانات)
- `rateLimit(req:Request, route:string, limits:{perMin:number; perDay?:number}): Promise<void>` يرمي `HttpError(429,'rate_limited')`
- `apiHandler(schema:ZodType, fn)` يغلّف التحقق والأخطاء الموحدة
- `getPlace(id:string, mask:'card'|'full'): Promise<LivePlace>` · `nearby(origin, category, limit): Promise<string[]>` (ids) · `routeMatrix(origin, ids:string[], mode:'drive'|'walk'): Promise<Record<string,number>>` (دقائق)
- [ ] Step 1: اختبارات: `roundOrigin({lat:21.42251,lng:39.82617})` = `{lat:21.423,lng:39.826}`؛ الطلب 61 في دقيقة يرمي 429؛ مفتاح الحد = SHA-256 وليس IP خام؛ `getPlace` يرسل `X-Goog-FieldMask` المطابق للقناع (MSW)؛ مهلة 8 ث ترمي `upstream_timeout`.
- [ ] Step 2: FAIL → Step 3: تنفيذ → Step 4: PASS → Step 5: commit.

### Task 4: الأحياء وتحديد المدينة على الجهاز
**Files:** `src/features/location/{normalize.ts,city-of.ts,use-origin.ts}` · `src/app/api/nbhd/route.ts`
**Interfaces:** Produces: `normalizeAr(s:string): string` · `cityOf(p:{lat;lng}, cities:City[]): CityId|null` · `useOrigin(): {origin:Origin|null; source:'gps'|'hotel'|'nbhd'|null; request():Promise<void>}` (قراءة واحدة، إعادة بعد ≥ 15 د).
- [ ] Step 1: `normalizeAr('  العتيبيه ')` = `normalizeAr('عتيبية')`؛ `أ/إ/آ→ا، ة→ه، ى→ي`؛ `cityOf` لنقطة في مكة = `'makkah'` بلا طلب شبكة؛ grep في الاختبار: لا `watchPosition` في `src/`.
- [ ] Step 2–5: FAIL → تنفيذ → PASS → commit.

### Task 5: محرك الاقتراح (الأنسب/الأقرب/الأوفر + يمديك؟)
**Files:** `src/features/recommend/{rank.ts,can-make-it.ts,why.ts}` + `src/app/api/places/feed/route.ts`
**Interfaces:** Consumes Task 3. Produces: `type Card = { placeId; curated?: CuratedPublic; live: LivePlace; etaMin:number|null; price:{min:number;max:number;basis:'google'|'curated'|'visitors'}|null; confidence:'confirmed'|'estimated' }` · `pickThree(cards:Card[], ctx:{vibes:string[]; budget?:number; now:Date}): {best:Card; nearest:Card; cheapest:Card|null}` · `canMakeIt(card, kind:'coffee'|'meal', arriveAt:Date): 'ok'|'warn'|'closed'` (45/60 د) · `whyLine(card, ctx): string`.
- [ ] Step 1: الثلاثة مختلفة دائماً (حتى لو best = nearest يأخذ nearest التالي)؛ مكان يقفل بعد 30 د من الوصول = `'warn'` وغائب عن الثلاثة؛ مكان بلا سعر لا يكون `cheapest`؛ المنتقى يتقدم على غير المنتقى عند التساوي؛ `whyLine` لا يذكر سعراً إن كان `price=null`.
- [ ] Step 2: تكامل `/api/places/feed` (MSW): مدخل بلا `city` → 400 `invalid_input`؛ فشل Places → بطاقات منتقاة بلا حقول حية + `degraded:true`.
- [ ] Step 3–5: FAIL → تنفيذ → PASS → commit.

### Task 6: صفحة المكان + الإسناد + الصور
**Files:** `src/app/api/places/[id]/route.ts` · `src/lib/server/google/grounding-lite.ts` (`describePlace(query:string, origin?): Promise<{summary:string; placeId?:string; attributions:Attribution[]}>`) · `src/features/place/**` · `src/app/p/[placeId]/page.tsx` · `src/ui/attribution.tsx`
**Interfaces:** Produces: `<Attribution live={LivePlace} />` (يُستعمل في كل عرض لبيانات قوقل)؛ `<PlaceCard variant='large'|'small'|'row' card={Card} />`.
- [ ] Step 1: E2E: صفحة مكان بلا `websiteUri` لا تعرض «الموقع الرسمي»؛ الإسناد ظاهر؛ «دلّني» href يحوي `destination_place_id=`؛ لا `key=` في HTML عدا سكربت الخريطة؛ الصور من `curated_places.photos` مع إسنادها؛ مكان غير منتقى يعرض الشكل البديل؛ ملخص Grounding Lite يظهر بإسناده ولا يُكتب في أي جدول (MSW).
- [ ] Step 2–5: FAIL → تنفيذ (زجاج glisse للأزرار فوق الصور) → PASS → commit.

### Task 7: تخزين الجهاز وخطاك
**Files:** `src/features/khataak/{store.ts,backup.ts,summary.ts}` · `src/app/khataak/page.tsx` · `src/features/privacy/wipe.ts`
**Interfaces:** Produces: `khataak.addVisit({placeId, goneAt:Date})` · `khataak.setPaid(placeId, amount:number|null, gone:boolean)` · `khataak.pending(now:Date): Visit[]` (≥ 20 د) · `summarize(trip): {total:number; places:number; byDay:Day[]; vsBudget:number|null}` · `exportBackup(): Blob` · `importBackup(file:File): Promise<'ok'|'invalid'|'version'>` · `wipeAll(): Promise<void>` · `requestPersist(): Promise<boolean>`.
- [ ] Step 1: `pending` يرجع الزيارة بعد 20 د لا قبلها؛ `summarize` بلا ميزانية → `vsBudget=null`؛ `importBackup` لملف تالف → `'invalid'` والبيانات السابقة باقية؛ تصدير ثم استيراد = نفس البيانات؛ `wipeAll` يفرغ IndexedDB وlocalStorage وCache Storage؛ IndexedDB مرفوض → store في الذاكرة + `persistent:false`.
- [ ] Step 2–5: FAIL → تنفيذ → PASS → commit.

### Task 8: التأكيد المجهول والقياس
**Files:** `src/app/api/confirm/route.ts` · `src/lib/server/usage.ts` · `src/features/khataak/ui/did-you-go.tsx`
**Interfaces:** Produces: `POST /api/confirm {place_id, amount_bucket, matched}` → 204؛ `track(kind:'open'|'pick'|'go'|'continue'|'confirm')` بمعرّف جلسة عشوائي في الذاكرة.
- [ ] Step 1: الصف المحفوظ بلا IP ولا user ولا وقت (تاريخ فقط)؛ `place_price_stats` لا يعيد صفاً حين n < 3؛ E2E: «رحت لـ X؟» بطاقة داخل الصفحة لا نافذة منبثقة.
- [ ] Step 2–5: FAIL → تنفيذ → PASS → commit.

### Task 9: وكيل سهيل
**Files:** `src/lib/server/gemini/{agent.ts,tools.ts,prompt.ts,schema.ts}` · `src/app/api/suhail/route.ts` · `.../ask-place/route.ts` · `src/features/suhail/**` · `tests/evals/suhail.jsonl`
**Interfaces:** Consumes Tasks 3, 5. Produces: SSE أحداث `{type:'status', value:'understanding'|'searching'|'reading'|'done'|'none'}` · `{type:'text', delta}` · `{type:'cards', best:Card, alts:Card[], constraints:Constraints}` · `{type:'sources', items:{url,title}[]}` · `{type:'actions', items:{type:'open_link'; kind:'booking'|'menu'|'website'|'call'; url:string; label_ar:string}[]}`؛ `filterActions(actions, trustedUrls:Set<string>): Action[]` (مطابقة حرفية + `https:`/`tel:` فقط)؛ `runAgent(messages, ctx, signal:AbortSignal)`.
- [ ] Step 1: Evals أولاً (20 جملة لهجة + 10 حقن) مع سكربت `pnpm eval`؛ وحدة: الخادم يحذف أي `placeId` لم يرجع من أداة في نفس الطلب؛ `filterActions` يحذف رابطاً ليس في `trustedUrls` ويحذف `javascript:`/`http:`/`data:` ويُبقي `tel:+966…` المرجَع من `get_place_links`؛ E2E: «يقبل حجز؟» يعرض زراً يفتح `reservation_url` في تبويب جديد (T-18–T-20)؛ الحد 4 جولات أدوات؛ مخرج غير مطابق لـ Zod → رسالة «ما أنا متأكد».
- [ ] Step 2: FAIL → Step 3: تنفيذ (النموذج من env `GEMINI_MODEL`، وعند 429 `GEMINI_MODEL_FALLBACK`؛ أداة `describe_place` بدل Grounding) → Step 4: وحدة PASS + `pnpm eval` ≥ 17/20 فهم، 0 اختلاق، 10/10 حقن → Step 5: E2E إيقاف ≤ 500ms + انقطاع شبكة → commit.

### Task 10: الرحلة الأولى والرئيسية وكمّل مشوارك (الواجهة P0)
**Files:** `src/app/(onboarding)/**` · `src/app/page.tsx` · `src/features/continue-trip/**` · `src/features/privacy/ui/**` · `public/manifest.webmanifest` · Serwist
**Interfaces:** Consumes Tasks 4–9. `nextStop(prev:{placeId; category; at:Date}, origin): Promise<{next:Card; alt:Card|null}>`.
- [ ] Step 1: E2E كاملة `journey.spec.ts` (WebKit + Chromium، iPhone 15): أول فتح ← الرياض ← رفض الموقع ← حيّ «العليا» ← الأنسب ← صفحة ← دلّني ← (ساعة مزيفة +25 د) ← «رحت؟ إيه 45» ← كمّل مشوارك يقترح غير قهوة؛ الفتح الثاني يدخل الرئيسية مباشرة؛ «امسح كل بياناتي» يعيد أول فتح؛ axe لكل شاشة.
- [ ] Step 2–5: FAIL → تنفيذ (شرائح `docs/06` §٣) → PASS → commit لكل شريحة.

### Task 10c: الخريطة (FR-2.4، P0)
**Files:** `src/app/map/page.tsx` · `src/features/map/**` (`@vis.gl/react-google-maps`، المفتاح `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY`، `NEXT_PUBLIC_MAP_ID`)
- [ ] Step 1: E2E: الضغط على دبوس يحرّك الدوّار للبطاقة نفسها والعكس؛ دبوس يعرض السعر «≈ 45»؛ فلاتر الخريطة تغيّر الدبابيس؛ لا بيانات Places على غير خريطة قوقل؛ فشل تحميل الخريطة → قائمة بطاقات بدلها.
- [ ] Step 2–5: FAIL → تنفيذ → PASS → commit.

### Task 10b: PWA كامل (FR-6)
**Files:** `src/app/manifest.ts` · `src/app/sw.ts` (Serwist) · `src/app/offline/page.tsx` · `src/features/pwa/{install-prompt.tsx,update-banner.tsx,ios-hint.tsx}` · `public/icons/*` · `public/splash/*` (pwa-asset-generator) · `layout.tsx` (meta iOS، `viewport-fit=cover`)
**Interfaces:** `useInstall(): {canPrompt:boolean; prompt():Promise<'accepted'|'dismissed'>; isStandalone:boolean; isIOS:boolean}` · `useSwUpdate(): {waiting:boolean; apply():void}`.
- [ ] Step 1: E2E `pwa.spec.ts`: manifest فيه `dir:'rtl'`, `display:'standalone'`, أيقونات 192/512/maskable؛ بعد زيارة + `setOffline(true)` الرئيسية تعرض آخر البطاقات وشريط بدون إنترنت؛ مسار جديد offline → `/offline`؛ `/api/suhail` غير موجود في Cache Storage؛ SW جديد → شريط التحديث، `apply()` يعيد التحميل والبيانات المحلية باقية.
- [ ] Step 2: FAIL → Step 3: تنفيذ (مهارة `mobile-native`) → Step 4: PASS + DevTools Installability بلا أخطاء + تثبيت يدوي على آيفون وأندرويد → Step 5: commit.

### Task 11+ (P1 بالترتيب، كل منها بنفس الدورة)
أبرز المدينة (`/api/events`) ← شبيه مكانك (pgvector على نصنا) ← جهّز مشواري ← الترتيب والتصفية. كل مهمة تبدأ باختبار FR المقابل في `docs/01`.

### Task الأخير: الأمان والإصدار
`docs/05` §٣–٥ كاملة + تقييد مفتاح الخريطة بنطاق Vercel إن سمح المفتاح التجريبي (`docs/07` ج-8): ZAP، gitleaks، رؤوس A، Lighthouse ≥ 85، آيفون حقيقي، ثم production. Skills: `security-and-hardening`, `verification-before-completion`, `finishing-a-development-branch`.
