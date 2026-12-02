# ٧. قائمة الجاهزية قبل التطوير

> الحالة: 2026-12-03. **(م)** = يلزم المستخدم بنفسه (بطاقة، تسجيل دخول، موافقة شروط). **(ج)** = تنفذه الجلسة بعد ذلك.

## أ. ما يلزمك أنت (≈ 30 دقيقة)
| # | البند | ملاحظات |
|---|---|---|
| م-1 | **Google Cloud:** إنشاء مشروع `suhail-app` + تفعيل الفوترة بالبطاقة | console.cloud.google.com ← Billing. البطاقة تُدخلها أنت فقط |
| م-2 | تنبيه ميزانية **1$** (50٪/90٪/100٪) على المشروع | Billing ← Budgets & alerts |
| م-3 | تفعيل الواجهات: Places API (New) · Routes API · Maps JavaScript API | APIs & Services ← Library |
| م-4 | إنشاء مفتاحين: **خادم** (مقيد بـ Places New + Routes) و**واجهة** (Maps JS + HTTP referrers: `localhost:3000/*` و`*.vercel.app/*`) | تحفظهما في مدير كلمات المرور وتضعهما في `.env.local` بنفسك |
| م-5 | Map ID (JavaScript, Vector) | Map Management |
| م-6 | **Gemini:** مفتاح من aistudio.google.com مربوط بنفس المشروع (الفوترة مطلوبة للـ Grounding فوق المجاني) | تأكيد الحدود المجانية الحالية يوم الإنشاء |
| م-7 | **Supabase:** حساب + مشروع `suhail` (منطقة مومباي أو الأقرب المتاح) | تحفظ: URL، anon key، service_role key، كلمة مرور قاعدة البيانات |
| م-8 | **Vercel:** حساب بـ GitHub + ربط المستودع `Ahmed-Ba11/Suhail` | Hobby مجاني |
| م-9 | سقوف يومية (Quotas) لكل API: Places Details 200/يوم، Text/Nearby 300/يوم، Routes 500/يوم، Gemini 300 طلب/يوم | IAM & Admin ← Quotas (الجلسة تعطيك الأرقام النهائية) |
| م-10 | آيفون حقيقي بسفاري للاختبار + ~10 أشخاص للتجربة يوم الأحد | |

## ب. ما تنفذه الجلسات (بعد أ)
| # | البند |
|---|---|
| ج-1 | `.env.example` بأسماء المتغيرات فقط + `.gitignore` لـ `.env*` |
| ج-2 | اختبار كل مفتاح بطلب واحد (Text Search IDs Only، Route Matrix، Gemini، Supabase) |
| ج-3 | التحقق من توفر Grounding with Google Maps من منطقة الخادم المختارة |
| ج-4 | Node 20+ و pnpm و Supabase CLI و Vercel CLI محلياً |
| ج-5 | GitHub Actions: lint + typecheck + Vitest + Playwright |
| ج-6 | gitleaks كـ pre-commit |
| ج-7 | قراءة شروط Places وMaps Service Specific Terms الحالية مرة أخيرة (المواضيع المفتوحة في 01-progress) |

## ج. جاهزية غير تقنية (بوابة الدخول للتطوير)
- [ ] SRS والمعمارية والمخطط معتمدة (القرارات ق-١..ق-٥)
- [ ] بيانات 90 مكاناً منجزة (`docs/04` DoD)
- [ ] التصميم المرجعي محدد (البروتوتايب النهائي أو v24)
- [ ] خطة الاختبار معتمدة
- [ ] البيئة جاهزة (أ + ب)
