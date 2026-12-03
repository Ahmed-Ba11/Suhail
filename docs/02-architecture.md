# ٢. وثيقة المعمارية — سهيل v1

> المرحلة: التصميم المعماري · الحالة: **مسودة للاعتماد** (2026-12-03). القرارات المعلّقة معلّمة **⏳ق-n** وتُحسم بسؤال للمستخدم.

## ٠. تحديث القيود الفعلية (2026-12-03 مساءً) — يتقدّم على ما يخالفه أدناه
| الخدمة | الواقع | الأثر على التصميم |
|---|---|---|
| Google Maps Platform | **بلا فوترة** (الحساب السعودي يحوَّل لـ CNTXT). نستعمل **Maps Demo Key** (بلا بطاقة، حد يومي، للنماذج الأولية) | Places يرجّع `rating`, `userRatingCount`, `priceRange` والدوام والروابط، لكن **صفر مراجعات وصفر صور**. المفتاح نفسه في `GOOGLE_MAPS_SERVER_KEY` و`NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY`؛ Map ID لاحقاً |
| Gemini API | مفتاح AI Studio **مجاني**. `google_search` grounding → 429؛ Grounding with Google Maps غير متاح | لا Grounding في الوكيل. النماذج المتاحة: `gemini-flash-latest` (الأساسي)، `gemini-3-flash-preview`، `gemini-3.5-flash-lite` (الاحتياطي والمهام الخفيفة)، `gemini-3.1-flash-lite`، `gemini-2.5-pro` (لا يُستعمل حياً) |
| **Maps Grounding Lite** ✅ | MCP على `https://mapstools.googleapis.com/mcp` بهيدر `X-Goog-Api-Key`، أداة `search_places` | وصف حي للأماكن: ملخص AI عربي (الأجواء ولمن يناسب) + place_id + التقييم وعدده + روابط وإسناد. **يُعرض حياً مع الإسناد ولا يُخزَّن**. حد ≈ 1000 طلب/يوم للمشروع |
| المراجعات التفصيلية ✅ | تجمعها جلسة الاستخراج من **مصادر الويب العامة** كملخصات بصياغتنا مع المصادر والتواريخ | تُخزَّن كبياناتنا في `curated_places` (يمدحون/ينتقدون) — ليست محتوى قوقل |
| «وش قصته؟» ✅ | يعتمد وصفنا التحريري ومصادره | بلا Search grounding |
| الصور ✅ | مصادر رسمية بإسناد + Wikimedia Commons/Unsplash | تُخزَّن روابطها وإسنادها في `curated_places.photos`؛ غير المنتقى بلا صورة (شكل بديل بتصميم سهيل) |
| Supabase | جاهز بمفاتيح الجيل الجديد: `NEXT_PUBLIC_SUPABASE_URL`، `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`، `SUPABASE_SECRET_KEY`؛ Data API + RLS مفعّلة | الصلاحية العامة = دور `anon` عبر المفتاح المنشور؛ السري للخادم فقط |
| Vercel | الحساب جاهز؛ الربط وقت النشر | — |

**⚠️ مخاطرة مقبولة (قرار المستخدم 2026-12-03):** مفتاح Demo نفسه يظهر في الواجهة للخريطة، والخريطة **P0**؛ فترة التحكيم قصيرة. **وقت النشر:** تقييد المفتاح بنطاق Vercel (HTTP referrer: `*.vercel.app/*` + النطاق النهائي) إن سمح به المفتاح التجريبي — بند تحقق في `docs/07` (ج-8) وخطوة في مرحلة النشر. Grounding Lite وPlaces يُستدعيان **من الخادم فقط**.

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
                                                               ▼ SUPABASE_SECRET_KEY (خادم فقط)
                                                Supabase PostgreSQL + RLS (المفتاح المنشور = anon: قراءة الجداول العامة فقط)
```
**مبدأ:** الواجهة لا تكلّم قوقل أو Gemini مباشرة إلا Maps JS (لا بديل له). كل شيء آخر عبر خادمنا.

## ٣. الاستضافة والبيئات
- **Vercel Hobby** للتطبيق. منطقة الدوال: **dxb1 (دبي)** (الأقرب للمستخدمين؛ قيد Grounding with Google Maps لم يعد ينطبق بعد إلغائه).
- **Supabase Free** (Postgres 15، 500MB). المنطقة: أقرب متاح (ap-south-1 مومباي). لا نخزن بيانات شخصية بدون حساب، فنقل البيانات عبر الحدود محدود بحقول تحريرية وتأكيدات مجهولة.
- بيئتان: `preview` (فروع) و`production` (main). متغيرات البيئة في Vercel فقط؛ `.env.local` محلياً ومستثنى في `.gitignore`.
- النطاق: `suhail-*.vercel.app` (لا حاجة لنطاق مدفوع).

## ٤. قاعدة البيانات
**لا تسجيل دخول ولا حسابات (ق-٤):** بيانات المستخدم (خطاك، المحفوظات، التفضيلات) في IndexedDB على جهازه فقط. Supabase يحمل **بياناتنا العامة** (الأماكن المنتقاة، الفعاليات، الأحياء) + سجلات مجهولة فقط؛ لا Supabase Auth.
Supabase PostgreSQL مع RLS على كل جدول. التفاصيل في `docs/03-data-schema.md`. ملخص الصلاحيات:
- `anon`: SELECT على الأماكن المنتقاة المنشورة والفعاليات والأحياء فقط.
- الكتابة (تأكيدات، عدادات) عبر الخادم بـ `SUPABASE_SECRET_KEY` بعد التحقق وحد الطلبات — لا كتابة مباشرة من الواجهة.
- لا جدول يحوي إحداثيات المستخدم أو IP.

## ٥. واجهات الخادم (Route Handlers)
كل مسار: تحقق مدخلات بـ **Zod** · حد طلبات · مهلة 8 ث للخدمات الخارجية · أخطاء موحّدة `{error:{code,message_ar}}` · لا تسجيل للمدخلات.

| المسار | الطريقة | الوظيفة | المدخلات (مختصر) | المخرج |
|---|---|---|---|---|
| `/api/places/feed` | POST | الرئيسية: منتقى المدينة + حي حول نقطة | `city, category, origin?{lat,lng مقرّبة}, filters?` | قائمة بطاقات: place_id + حقول قوقل الحية + حقولنا + `eta` |
| `/api/places/[id]` | GET | تفاصيل حية + حقولنا | `id`, `fields=basic|full` | بطاقة كاملة + الإسناد |
| `/api/places/[id]/photo` | — | **ملغى**: Demo Key بلا صور؛ الصور من `curated_places.photos` (روابط رسمية/Wikimedia/Unsplash بإسنادها) | — | — |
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
   - الصفحة: + `regularOpeningHours, websiteUri, nationalPhoneNumber, reservable, googleMapsUri, outdoorSeating, goodForChildren, goodForGroups` (المراجعات والصور غير متاحة بمفتاح Demo). + **Grounding Lite `search_places`** للوصف الحي (من الخادم، يُعرض بإسناده ولا يُخزَّن).
4. يكمل بـ **Nearby Search (New)** للأماكن غير المنتقاة عند الحاجة (عرض المزيد/مدينة بلا منتقى) بحقول Essentials.
5. **Compute Route Matrix** لأوقات الوصول (حتى 25 وجهة لكل طلب).
6. يدمج حقولنا التحريرية ويحسب الترتيب (الأنسب/الأقرب/الأوفر، «يمديك؟»).
7. **التخزين المؤقت:** ذاكرة الخادم/`Cache-Control: private, max-age=300` فقط لتقليل الطلبات المكررة خلال الجلسة — لا قاعدة بيانات ولا فهرسة لمحتوى قوقل. الإحداثيات الوحيدة المخزنة: `places_geo_cache` بحد 30 يوماً (للخريطة والترتيب دون استهلاك Details)، تُحدَّث أو تُحذف آلياً.
8. الإسناد يُمرَّر مع كل استجابة: نص/شعار Google Maps + `googleMapsUri` + إسناد Grounding Lite كما يرجع؛ وإسناد صورنا (المصدر، المصوّر، الرخصة).

## ٧. وكيل سهيل (Gemini)
- **النموذج وسلسلة البدائل (2026-12-04):** حصص الطبقة المجانية منفصلة لكل نموذج، فيجرّب الخادم النماذج بالترتيب ويثبت على أول نموذج يجاوب طوال الطلب:
  1. `gemini-flash-latest` (`GEMINI_MODEL`)
  2. `gemini-3.5-flash-lite` (`GEMINI_MODEL_FALLBACK`)
  3. `gemini-3.1-flash-lite` ثم `gemini-2.5-flash-lite` (`GEMINI_MODEL_EXTRA`، مفصولة بفواصل)
  
  الانتقال للنموذج التالي عند 429/500/503/404/400 أو خطأ شبكة. لا Grounding مدمج.
- **الحدود:** الحد اليومي (RPD) والدقيقي (RPM) لكل نموذج يُقرأ من لوحة AI Studio ← *Rate limits* على مشروع المفتاح، لأنها تتغيّر من قوقل ولا تُقرأ آلياً بالمفتاح. لذلك لم تُسجَّل أرقامها هنا بعد. **التجدد:** الحصة اليومية تتصفّر منتصف الليل بتوقيت المحيط الهادئ، أي **11:00 صباحاً بتوقيت الرياض** شتاءً و10:00 صيفاً. والحدود الدقيقية تتجدد كل دقيقة.
- **حماية الحصة:**
  - **الاختبارات:** كل الاختبارات وCI تستعمل Gemini مُحاكى، و`tests/setup.ts` يحذف المفتاح. الـEvals الحية يدوية فقط: `npm run eval:agent`.
  - **كاش الأسئلة المكررة:** سؤال من دور واحد، بلا ملخص ملف شخصي. المفتاح SHA-256 للمدينة والسؤال بعد توحيده، والمدة 10 دقائق في الذاكرة. ردود «مشغول» و«انتهت الحصة» لا تُخزَّن.
  - **تبريد النموذج:** النموذج اللي يرد 429 يُتخطّى 60 ثانية.
  - **حدود الطلبات:** 10 طلبات بالدقيقة و100 باليوم لكل مستخدم مجهول.
- **عند انتهاء كل الحصص:** يرد الخادم 200 مع `degraded: "quota"` ورسالة ودية (`QUOTA_AR`). الواجهة تعرضها، والاقتراحات والبطاقات تعمل بدون Gemini لأن منطق الترتيب محلي (`src/lib/reco`). ومختبر في `tests/integration/suhail-quota.test.ts`.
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
| `describe_place` | وصف حي للمكان (أجواء، لمن يناسب) | Maps Grounding Lite `search_places` من الخادم؛ يُعرض بإسناده ولا يُخزَّن |
| `similar_places` | شبيه مكانك | تشابه على حقولنا التحريرية (vibes/tags/price) + pgvector على وصفنا التحريري |
| `open_screen` | يفتح شاشة في التطبيق | يعيد أمراً للواجهة فقط |
| `get_place_links` | روابط الإجراء لمكان: الحجز، المنيو، الموقع الرسمي، الاتصال | من `curated_places` (reservation_url, menu_url, official_url) ثم Places الحي (`reservable`, `websiteUri`, `nationalPhoneNumber` → `tel:`)؛ يسجّل كل رابط في «سجل الروابط الموثوقة» للطلب |

- **وصف المكان الحي:** أداة `describe_place` = Maps Grounding Lite `search_places` (الخادم يستدعي MCP عبر HTTP بهيدر `X-Goog-Api-Key`). تُستعمل في `ask-place` و«وش يقولون الناس» للأماكن غير المنتقاة؛ يُعرض الملخص مع إسناده للمستخدم الطالب فقط ولا يُخزَّن. حد ≈ 1000/يوم → كاش ذاكرة 10 د للطلب نفسه + حد 20/يوم للعميل.
- **«وش قصته؟» والمراجعات التفصيلية:** من حقولنا (`editorial_ar`, `praise_ar`, `critique_ar`) ومصادرها المؤرخة؛ بلا Search grounding (يرجّع 429 في المجاني).
- **الذاكرة:** بلا حساب، الذاكرة على الجهاز: `profile_summary` (≤ 500 حرف: المدينة، زائر/من أهلها، الميزانية، آخر 10 place_ids زارها مع إعجاب/لا) يُرسل مع كل طلب ولا يُخزّن على الخادم. سجل المحادثة في الجلسة فقط (آخر 12 رسالة).
- **الحماية من حقن التعليمات:** نص المراجعات والويب يُمرَّر كبيانات بعلامات واضحة؛ الأدوات لا تملك كتابة؛ مخرجات النموذج تُتحقق بـ Zod قبل العرض؛ لا HTML من النموذج (نص فقط).
- **إجراءات الروابط `open_link`:** رد سهيل قد يحوي `actions: [{type:'open_link', kind:'booking'|'menu'|'website'|'call', url, label_ar}]`. الخادم يحتفظ لكل طلب بمجموعة الروابط التي أرجعتها الأدوات (بياناتنا أو قوقل)، ويقبل الإجراء فقط إذا كان `url` **مطابقاً حرفياً** لرابط فيها وبمخطط `https:` أو `tel:` (يُرفض `http:` و`javascript:` و`data:` وغيرها)؛ أي رابط كتبه النموذج من نفسه يُحذف بصمت. الواجهة تعرض الإجراء زراً يفتح بـ `target="_blank" rel="noopener noreferrer"` (و`tel:` يفتح الاتصال).
- **الحدود:** 100 طلب/يوم للعميل، وسقف عام في Google Cloud (طلبات/دقيقة) يمنع الفاتورة.

## ٨. إدارة المفاتيح والأسرار
| السر | مكانه | القيود |
|---|---|---|
| `GOOGLE_MAPS_SERVER_KEY` (Places, Routes, Grounding Lite) | Vercel env (خادم) | Maps Demo Key؛ حد يومي من قوقل؛ لا فوترة |
| `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY` | الواجهة (الخريطة فقط) | حالياً نفس مفتاح Demo — انظر المخاطرة في §٠ |
| `NEXT_PUBLIC_MAP_ID` | الواجهة | غير سري |
| `GEMINI_API_KEY` | Vercel env (خادم) | مفتاح AI Studio مجاني |
| `GEMINI_MODEL` / `GEMINI_MODEL_FALLBACK` | Vercel env | `gemini-flash-latest` / `gemini-3.5-flash-lite` |
| `SUPABASE_SECRET_KEY` | Vercel env (خادم) | لا يظهر في أي ملف `NEXT_PUBLIC_*` |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | الواجهة | آمن مع RLS |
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
| ق-٣ | منطقة الخادم | ✅ dxb1 (دبي) |
| ق-٤ | الحساب | ✅ معتمد نهائياً: لا تسجيل دخول ولا حسابات؛ بيانات دائمة على الجهاز (persist + PWA + نسخة احتياطية)؛ خطاك وملخصه P0 |
| ق-٥ | الأماكن غير المنتقاة | ✅ حية بوسم تقديري في «عرض المزيد» والخريطة وسهيل؛ الثلاثة تفضّل المنتقى |
