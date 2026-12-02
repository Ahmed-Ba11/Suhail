# ٢. وثيقة المعمارية — سهيل v1

> المرحلة: التصميم المعماري · الحالة: **مسودة للاعتماد** (2026-12-03). القرارات المعلّقة معلّمة **⏳ق-n** وتُحسم بسؤال للمستخدم.

## ١. اختيار الإطار ⏳ق-١
### المعايير (بوزنها)
الوقت حتى الأحد (٣٠٪) · نقل البروتوتايب HTML/CSS/JS والزجاج بأقل فقد (٢٠٪) · جودة الفايب كودينق مع Claude (١٥٪) · PWA وأداء سفاري (١٥٪) · الأمان (مفاتيح على الخادم) (١٠٪) · تكلفة الاستضافة صفر (١٠٪).

| الخيار | الوقت | نقل البروتوتايب | الفايب كودينق | PWA/أداء | الأمان | التكلفة | المجموع /10 |
|---|---|---|---|---|---|---|---|
| **Next.js 15 (App Router) + TypeScript، PWA** | 9 | 9 (مكونات React؛ glisse و Motion و Embla و Radix كلها React) | 10 (أكثر إطار يتقنه النموذج؛ أمثلة Supabase/Gemini رسمية) | 8 | 9 (Route Handlers تحفظ المفاتيح) | 10 (Vercel Hobby) | **9.1** |
| Vite + React SPA + Supabase Edge Functions | 8 | 9 | 9 | 9 | 8 (منطق الخادم في Deno منفصل) | 10 | 8.7 |
| Laravel 11 + Inertia/React | 5 (خادم PHP + بناء أمامي + استضافة PHP) | 7 | 7 | 7 | 9 | 5 (لا استضافة PHP مجانية جيدة؛ Render ينام) | 6.2 |
| HTML/JS خام من البروتوتايب + دوال خادم | 7 | 10 | 5 (يتفكك مع الحجم، لا أنواع) | 7 | 7 | 10 | 7.3 |

**التوصية: Next.js + TypeScript على Vercel.** السبب المختصر: نفس لغة البروتوتايب (JS)، والمكتبات المعتمدة في `03-research` كلها React، والمفاتيح تبقى في Route Handlers بلا خدمة ثانية، ونشر بضغطة. لارافل ممتاز لكنه يضيف طبقة PHP واستضافة غير مجانية في وقت لا يحتملها.

### حزمة الواجهة
Tailwind CSS v4 (التوكنز من `DESIGN.md` كمتغيرات CSS) · Radix UI (الأوراق والحوارات) · Motion (النوابض، layoutId) · Embla (الدوّار والمنيو) · Sonner · Lucide · **glisse** أساس مكونات Liquid Glass (ق-٢ ✅) مع نقل ما لا تغطيه من `design/system.css.txt` · خط ثمانية woff2 محلي (`next/font/local`) · `@vis.gl/react-google-maps` للخريطة.

## ٢. الصورة العامة
```
 جوال (PWA, Next.js client)                     Vercel (Next.js server, region dxb1/bom1)
 ┌──────────────────────────┐   HTTPS/JSON     ┌───────────────────────────────────────┐
 │ واجهة RTL + Service Worker│ ───────────────▶ │ /api/places/*   (بروكسي Places/Routes) │──▶ Google Places API (New)
 │ IndexedDB: خطاك، الملف   │                  │ /api/suhail     (وكيل Gemini، بث SSE)  │──▶ Routes API
 │ Maps JS (مفتاح مقيّد)     │ ◀─────────────── │ /api/confirm    (تأكيد مجهول)          │──▶ Gemini API (+Maps/Search grounding)
 └──────────────────────────┘                  │ /api/events     (VisitSaudi + منتقى)   │──▶ VisitSaudi MCP (عبر HTTP)
                                                │ حد الطلبات + تقريب الموقع + لا سجلات   │
                                                └──────────────┬────────────────────────┘
                                                               ▼ service_role (خادم فقط)
                                                Supabase PostgreSQL + RLS (anon: قراءة الجداول العامة فقط)
```
**مبدأ:** الواجهة لا تكلّم قوقل أو Gemini مباشرة إلا Maps JS (لا بديل له). كل شيء آخر عبر خادمنا.

## ٣. الاستضافة والبيئات
- **Vercel Hobby** للتطبيق. منطقة الدوال: **dxb1 (دبي)** أو bom1 — **لا مناطق أوروبية** لأن Grounding with Google Maps غير متاح في منطقة EEA (يُتحقق يوم الإعداد) ⏳ق-٣.
- **Supabase Free** (Postgres 15، 500MB). المنطقة: أقرب متاح (ap-south-1 مومباي). لا نخزن بيانات شخصية بدون حساب، فنقل البيانات عبر الحدود محدود بحقول تحريرية وتأكيدات مجهولة.
- بيئتان: `preview` (فروع) و`production` (main). متغيرات البيئة في Vercel فقط؛ `.env.local` محلياً ومستثنى في `.gitignore`.
- النطاق: `suhail-*.vercel.app` (لا حاجة لنطاق مدفوع).

## ٤. قاعدة البيانات
**لا تسجيل دخول ولا حسابات (ق-٤):** بيانات المستخدم (خطاك، المحفوظات، التفضيلات) في IndexedDB على جهازه فقط. Supabase يحمل **بياناتنا العامة** (الأماكن المنتقاة، الفعاليات، الأحياء) + سجلات مجهولة فقط؛ لا Supabase Auth.
Supabase PostgreSQL مع RLS على كل جدول. التفاصيل في `docs/03-data-schema.md`. ملخص الصلاحيات:
- `anon`: SELECT على الأماكن المنتقاة المنشورة والفعاليات والأحياء فقط.
- الكتابة (تأكيدات، عدادات) عبر الخادم بـ `service_role` بعد التحقق وحد الطلبات — لا كتابة مباشرة من الواجهة.
- لا جدول يحوي إحداثيات المستخدم أو IP.

## ٥. واجهات الخادم (Route Handlers)
كل مسار: تحقق مدخلات بـ **Zod** · حد طلبات · مهلة 8 ث للخدمات الخارجية · أخطاء موحّدة `{error:{code,message_ar}}` · لا تسجيل للمدخلات.

| المسار | الطريقة | الوظيفة | المدخلات (مختصر) | المخرج |
|---|---|---|---|---|
| `/api/places/feed` | POST | الرئيسية: منتقى المدينة + حي حول نقطة | `city, category, origin?{lat,lng مقرّبة}, filters?` | قائمة بطاقات: place_id + حقول قوقل الحية + حقولنا + `eta` |
| `/api/places/[id]` | GET | تفاصيل حية + حقولنا | `id`, `fields=basic|full` | بطاقة كاملة + الإسناد |
| `/api/places/[id]/photo` | GET | بروكسي صورة Places (يخفي المفتاح) | `name, w` | صورة (Cache-Control قصير، لا تخزين عندنا) |
| `/api/routes/eta` | POST | وقت الوصول لعدة وجهات | `origin, destinations[] (≤10), mode` | دقائق لكل وجهة (Compute Route Matrix) |
| `/api/suhail` | POST (SSE) | الوكيل | `messages[], context{city, origin?, profile_summary}` | بث: حالة ← نص ← بطاقات (JSON) ← مصادر |
| `/api/suhail/ask-place` | POST | «اسألني عن المكان» | `place_id, question` | جواب + ثقة + مصادر |
| `/api/confirm` | POST | تأكيد سعر مجهول | `place_id, amount_bucket, matched:boolean` | 204 |
| `/api/events` | GET | فعاليات المدينة | `city, range` | منتقى + VisitSaudi |
| `/api/nbhd` | GET | قائمة أحياء المدينة (ثابتة، مخزنة) | `city` | أسماء + مراكز تقريبية (بياناتنا) |

**الحد:** 60 طلب/دقيقة للمسارات الخفيفة، 10 طلب/دقيقة و100/يوم لـ `/api/suhail` لكل عميل. المفتاح: بصمة = SHA-256(IP + ملح يومي متجدد) في جدول `rate_buckets` يُمسح كل 24 ساعة؛ لا يُخزّن IP خام.

## ٦. تدفق البيانات الحي من Google Places
1. الواجهة تقرّب الموقع إلى 3 خانات عشرية (~100م) **قبل الإرسال** (والخادم يعيد التقريب احتياطاً).
2. `/api/places/feed` يقرأ place_ids المنتقاة للمدينة والتصنيف من Supabase.
3. يجلب لها **Place Details** بقناع حقول ضيق (FieldMask) حسب الشاشة:
   - البطاقة: `id, displayName, location, rating, userRatingCount, priceRange, currentOpeningHours.openNow, currentOpeningHours.nextCloseTime, photos[0]` (Essentials/Pro).
   - الصفحة: + `regularOpeningHours, websiteUri, nationalPhoneNumber, reservable, reviews, photos, googleMapsUri, allowsDogs…/outdoorSeating/goodForChildren/goodForGroups` (Enterprise — أضيق حد: 1,000/شهر، لذلك فقط عند فتح الصفحة).
4. يكمل بـ **Nearby Search (New)** للأماكن غير المنتقاة عند الحاجة (عرض المزيد/مدينة بلا منتقى) بحقول Essentials.
5. **Compute Route Matrix** لأوقات الوصول (حتى 25 وجهة لكل طلب).
6. يدمج حقولنا التحريرية ويحسب الترتيب (الأنسب/الأقرب/الأوفر، «يمديك؟»).
7. **التخزين المؤقت:** ذاكرة الخادم/`Cache-Control: private, max-age=300` فقط لتقليل الطلبات المكررة خلال الجلسة — لا قاعدة بيانات ولا فهرسة لمحتوى قوقل. الإحداثيات الوحيدة المخزنة: `places_geo_cache` بحد 30 يوماً (للخريطة والترتيب دون استهلاك Details)، تُحدَّث أو تُحذف آلياً.
8. الإسناد يُمرَّر مع كل استجابة: `attributions` للمراجعات والصور + `googleMapsUri`.

## ٧. وكيل سهيل (Gemini)
- **النموذج:** Gemini Flash الأحدث وقت الإعداد (`gemini-flash-latest` أو الإصدار الثابت المكافئ) عبر `@google/genai` على الخادم. احتياطي: Flash-Lite عند تجاوز الحد.
- **نمط التشغيل:** حلقة أدوات (function calling) بحد 4 جولات، ثم رد منظم (JSON schema) يحوّله الخادم لبث SSE.
- **التعليمات الأساسية (System):** شخصية ابن المدينة الخبير؛ لهجة سعودية خفيفة؛ يجاوب **من الأدوات فقط**؛ لا يخترع سعراً أو دواماً أو مكاناً؛ يذكر المصدر؛ يقول «ما أنا متأكد» عند الشك؛ يرجّع place_ids من نتائج الأدوات فقط (الخادم يرفض أي place_id لم يمر عبر أداة في نفس الطلب).

| الأداة | الوصف | التنفيذ |
|---|---|---|
| `parse_request` | (داخلي في النموذج) يحوّل الوصف لشروط | مخرج منظم: category, vibes[], budget, max_minutes, mode, time |
| `search_places` | يبحث في المنتقى + Places الحي بالشروط | Supabase + Nearby/Text Search + Route Matrix |
| `get_place` | تفاصيل مكان + حقولنا | Place Details (قناع حسب الحاجة) |
| `next_stop` | كمّل مشوارك: التالي حسب التسلسل والاتجاه | قواعد التسلسل + search_places من نقطة المكان الحالي |
| `plan_outing` | مشوار ٢–٣ محطات | next_stop متكرر مع فحص الدوام |
| `check_budget` | يقارن بميزانية المستخدم وخطاك | من `context.profile_summary` (يرسله الجهاز) |
| `get_events` | فعاليات المدينة | جدول events + VisitSaudi |
| `similar_places` | شبيه مكانك | تشابه على حقولنا التحريرية (vibes/tags/price) + pgvector على وصفنا التحريري |
| `open_screen` | يفتح شاشة في التطبيق | يعيد أمراً للواجهة فقط |

- **Grounding with Google Maps:** في `ask-place` وملخص «وش يقولون الناس» حسب نوع الطلعة؛ يُعرض للمستخدم الطالب فقط مع الإسناد ونص الإفصاح، ولا يُخزّن.
- **Grounding with Google Search:** لـ«وش قصته؟» والأسئلة العامة؛ تُعرض روابط المصادر.
- **الذاكرة:** بلا حساب، الذاكرة على الجهاز: `profile_summary` (≤ 500 حرف: المدينة، زائر/من أهلها، الميزانية، آخر 10 place_ids زارها مع إعجاب/لا) يُرسل مع كل طلب ولا يُخزّن على الخادم. سجل المحادثة في الجلسة فقط (آخر 12 رسالة).
- **الحماية من حقن التعليمات:** نص المراجعات والويب يُمرَّر كبيانات بعلامات واضحة؛ الأدوات لا تملك كتابة؛ مخرجات النموذج تُتحقق بـ Zod قبل العرض؛ لا HTML من النموذج (نص فقط).
- **الحدود:** 100 طلب/يوم للعميل، وسقف عام في Google Cloud (طلبات/دقيقة) يمنع الفاتورة.

## ٨. إدارة المفاتيح والأسرار
| السر | مكانه | القيود |
|---|---|---|
| `GOOGLE_MAPS_SERVER_KEY` (Places, Routes) | Vercel env (خادم) | تقييد API: Places (New) + Routes فقط؛ سقف يومي لكل API |
| `NEXT_PUBLIC_MAPS_JS_KEY` | الواجهة (لا مفر) | Maps JavaScript API فقط + قيد HTTP referrer على نطاق Vercel وlocalhost |
| `NEXT_PUBLIC_MAP_ID` | الواجهة | غير سري |
| `GEMINI_API_KEY` | Vercel env (خادم) | مشروع Cloud منفصل أو مفتاح مقيد بـ Generative Language API |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel env (خادم) | لا يظهر في أي ملف `NEXT_PUBLIC_*` |
| `NEXT_PUBLIC_SUPABASE_URL/ANON_KEY` | الواجهة | آمن مع RLS |
| `RATE_SALT_SEED` | Vercel env | لاشتقاق الملح اليومي |
- فحص قبل كل دفع: `gitleaks` أو grep للمفاتيح؛ `.env*` في `.gitignore`.
- تدوير أي مفتاح يظهر في سجل git فوراً.

## ٩. الواجهة (Client)
- App Router: `/(onboarding)/welcome`، `/`، `/c/[category]`، `/p/[placeId]`، `/map`، `/suhail`، `/khataak`، `/me`، `/me/privacy`.
- الحالة: React state + `zustand` صغير للملف والمدينة؛ IndexedDB عبر `idb-keyval` لخطاك والملف.
- Service Worker (Serwist): كاش للأصول والخطوط، وآخر استجابة feed (للعرض بدون إنترنت) لمدة الجلسة فقط — **لا يُكاش محتوى قوقل أكثر من 24 ساعة** على الجهاز.
- CSP: `default-src 'self'; script-src 'self' maps.googleapis.com; img-src 'self' data: *.googleapis.com *.gstatic.com *.googleusercontent.com; connect-src 'self' *.supabase.co maps.googleapis.com; frame-ancestors 'none'`.

## ١٠. القياس المجهول
جدول `usage_events`: نوع الحدث (اختار_مكان، دلّني، كمّل، تأكيد) + المدينة + الدقائق منذ فتح الجلسة + معرّف جلسة عشوائي يتغير كل فتح. لا موقع ولا معرّف ثابت. يكفي لقياس «٧/١٠ اختاروا خلال دقيقتين وكمّلوا لمكان ثاني».

## ١١. القرارات المعلّقة
| ق | السؤال | التوصية |
|---|---|---|
| ق-١ | الإطار | ✅ معتمد: Next.js + TypeScript على Vercel |
| ق-٢ | الزجاج | ✅ معتمد: glisse أساس مكونات الزجاج (بتوكنز DESIGN.md) + CSS البروتوتايب لما لا تغطيه |
| ق-٣ | منطقة الخادم | ✅ dxb1 (دبي) مع التحقق من توفر Maps grounding |
| ق-٤ | الحساب | ✅ معتمد نهائياً: لا تسجيل دخول ولا حسابات؛ بيانات دائمة على الجهاز (persist + PWA + نسخة احتياطية)؛ خطاك وملخصه P0 |
| ق-٥ | الأماكن غير المنتقاة | ✅ حية بوسم تقديري في «عرض المزيد» والخريطة وسهيل؛ الثلاثة تفضّل المنتقى |
