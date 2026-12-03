# ١١. النشر على Vercel — سهيل v1

> الحالة: **الإعداد جاهز، النشر متوقف** حتى يربط المستخدم الحساب ويأذن المنسّق (2026-12-04).

## الإعداد في المستودع
- `vercel.json`: إطار Next.js، المنطقة `dxb1` (قرار ق-٣)، `npm ci` ثم `npm run build` (البناء ينسخ `data/images` إلى `public/places` تلقائياً عبر `prebuild`). مهلة `/api/suhail` ٣٠ ث مضبوطة في المسار نفسه (`export const maxDuration`).
- البيانات: `data/places/suhail-places.json` تُحزم مع دوال الخادم (`outputFileTracingIncludes` في `next.config.ts`).
- رؤوس الأمان وCSP: من `next.config.ts` و`src/middleware.ts`. HSTS و`upgrade-insecure-requests` تُرسل فقط مع `x-forwarded-proto: https`، وVercel يرسله دائماً.

## متغيرات البيئة (Vercel ← Project → Settings → Environment Variables)
| المتغير | البيئة | سري؟ | ملاحظة |
|---|---|---|---|
| `GOOGLE_MAPS_SERVER_KEY` | Production, Preview | نعم | Places وRoutes (computeRoutes) وGrounding Lite |
| `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY` | Production, Preview | يظهر في الواجهة | للخريطة فقط؛ قيّده بنطاق `*.vercel.app` إن سمح مفتاح Demo (ج-8) |
| `NEXT_PUBLIC_GOOGLE_MAP_ID` | Production, Preview | لا | |
| `GEMINI_API_KEY` | Production, Preview | نعم | |
| `GEMINI_MODEL` / `GEMINI_MODEL_FALLBACK` / `GEMINI_MODEL_EXTRA` | الكل | لا | القيم في `.env.example` |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | الكل | لا (RLS) | |
| `SUPABASE_SECRET_KEY` | Production, Preview | نعم | خادم فقط، لا يُسبق بـ `NEXT_PUBLIC_` |
| `RATE_SALT_SEED` | Production, Preview | نعم | نص عشوائي طويل |

لا يُضبط `SUHAIL_EXTERNAL` في Vercel (للاختبارات فقط).
`PLACES_DAILY_CAP` (اختياري، الافتراضي 1500): سقف يومي لاستدعاءات Places على مستوى المشروع. والـfeed يجلب 12 مكاناً غير مخزّن كحد أقصى في كل طلب، والمخزّن (10 دقائق) مجاني. بعد السقف تظهر البطاقات ببيانات الملف موسومة «غير مؤكد».

## خطوات النشر (بعد الإذن)
1. المستخدم: ربط حساب Vercel بمستودع GitHub الخاص `Ahmed-Ba11/Suhail` (Import Project).
2. إدخال المتغيرات أعلاه.
3. أول نشر preview ← فحص: `/manifest.webmanifest`، `/~offline`، `/api/events?city=jeddah`، رؤوس CSP/HSTS، وتشغيل `npx playwright test --project=webkit-iphone` على رابط preview.
4. تقييد مفتاح المتصفح بالنطاق (ج-8).

## حدود معروفة على Vercel
- الكاش وحدود الطلبات في ذاكرة كل نسخة دالة؛ تتصفّر عند التشغيل البارد وتختلف بين النسخ. مقبول للديمو، والترقية جدول في Supabase.
