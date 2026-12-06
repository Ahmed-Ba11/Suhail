# HANDOVER — دليل استكمال ديمو سهيل لأي إيجنت جديد

> اقرأ هذا الملف أولاً. يكفي وحده لاستئناف العمل دون إعادة تحليل. آخر تحديث: 2026-12-06 (المنسّق).
> التسليم النهائي للهاكاثون ≈ 2026-12-06/07. الحد الأسبوعي لصاحبة المشروع قارب على الانتهاء.

## 1. ما هو المشروع
سهيل: رفيق مشوار ذكي للسائح الداخلي (كافيهات، مطاعم، فعاليات، معالم في المدن السعودية). هاكاثون نمكّن 2026. المستودع العام: https://github.com/Ahmed-Ba11/Suhail
**المخرج:** Claude Artifact تفاعلي منشور داخل Claude على طريقة مثال المعسكر («حيّ»/«جارك»). ليس Vercel ولا PWA ولا Backend.

## 2. أين العمل
| البند | القيمة |
|---|---|
| الفرع | `hackathon-demo` (worktree: `.claude/worktrees/hackathon-demo`) |
| الديمو | `demo/` — البناء: `cd demo && python d1.py` ← يكتب `demo/index.html` |
| الـArtifact المرشح | https://claude.ai/artifact/XcF1MY2CdGcBwAXfQzXMS7 (slug `XcF1MY2CdGcBwAXfQzXMS7`، النشر بـpublish_files من `demo/index.html`) |
| اختبار العقل (D0، ناجح) | https://claude.ai/artifact/81Cm42wFfqHVV3J24GVi79 ← `spike/claude-test.html` |
| نقاط الاستعادة | tag `demo-baseline-v24` (= `7082a2b`، الأساس)، tag `d1-fast-checkpoint` (النسخة السريعة قبل التصحيح) |
| الإنتاج (موقوف) | `docs/PROD-RESUME.md` — لا يُلمس |

## 3. المراجع الحاكمة (بالترتيب)
0. `docs/briefs/d1-final-visual-search-qa-v2.md` — **الحاكم الحالي (يتقدم على ما بعده)**: بحث مثبّت أعلى الشاشة، أدوات الصور يساراً، مطابقة «بعد» كاملة، زجاج فاتح متكيف.
1. `docs/briefs/d1-recovery-strict-v2.md` — السابق (F01–F11، بوابة قبول D1، بروتوكول §5.1).
2. `docs/briefs/hackathon-prototype-recovery-v4.md` — V4: النطاق، الجلسات D0–D4، الممنوعات.
3. دليل المعسكر `fmKkEQQ3sVP7S7FvyDS9OvtXEc.pdf` (ص10–12، 14) — بنية العقل وبرومتاته **حرفياً** بتبديل الأسماء.
4. `docs/briefs/v4-changes-prompt.md` (على main) + `design/prototype/src-v25/cards-v2-preview.html` + ملف المقارنة قبل/بعد.
5. `memory/02-decisions.md` و`05-decision-log.md` (على main) — القرارات.
6. `DESIGN.md` — الهوية (خط ثمانية، الكشيدة).

ملفات الإدارة هنا: `DEMO-BASELINE.md` · `DEMO-APPROVAL-MATRIX.md` · `DEMO-STATUS.md` (فيه Agent Handover المفصّل لكل دفعة) · `DEMO-REGRESSION.md`.

## 4. ما تم (الزمني)
- **D0 (منجز):** تحديد الأساس v24 المطابق للفيديو IMG_1570، إيقاف الإنتاج، المصفوفة A01–A23، بطاقات الجلسات، اختبار عقل `claude.use("sample")` ناجح (أول نص 0.8ث، اكتمال 2.2ث، أداة `add_to_mishwar` تعمل مع سياق المحادثة).
- **D1 (منجز تقنياً، مرفوض بصرياً):** نقل الأساس + البنود المعتمدة، سريع وسلس لكن بأخطاء (مدن مختلطة، بطاقات، خط، أيقونات، رجوع، بحث).
- **D1-R (جارٍ):** تصحيح وفق البرومبت الصارم. أُنجز: عزل بيانات المدن في كل الشاشات، الخط والكشيدة مطابقة للأصل، السبلاش، نافذة الزائر، بطاقة الرئيسية، قائمة التصنيف والفلتر (<100 ر.س)، أيقونات الحفظ/الخريطة أعلى الصورة، رجوع «استبدال التفاصيل»، الخريطة، زجاج مقروء فوق الصور، فراغات صفحة المكان. آخر commit مرفوع: انظر `git log -1`.

## 5. المفتوح الآن (ابدأ من هنا)
**CURRENT STAGE:** R0 منجزة (2026-12-06). الآن D1-R final. **الحاكم:** `docs/briefs/mobile-audit-agent-journey-v2.md`. جدول التوزيع الموحّد في `DEMO-STATUS.md` (كل M01–M20 بمالك ومعيار قبول).
**BRANCH:** `hackathon-demo` (worktree هذا المجلد). **آخر checkpoint مستقر:** `f7c9a2e`، المنشور Artifact `1796585595-6912`.
**ترتيب D1-R final (مهمة صغيرة، كل واحدة ببوابة §12.1: اختبار ثم توثيق ثم commit/push/ls-remote):**
1. سهم «التفاصيل» ‹ (M03) وإصلاح تعارض `ds.css` 39/86، دون مساس سهم الرجوع.
2. M11 والبحث (الرجوع يغلق الكيبورد، حقل سهيل وحقل المكان).
3. M04 وM05 وM18(واجهة): الـdock وورقة التصفية.
4. M02 وM13: صور التصنيفات غير الدينية لكل مدينة.
5. M12 وM10.
6. M06 وM17 وM16: spike قدرات المنصة (§4) مع fallback صادق.
7. M08: عرض الخريطة فقط.
8. M01 وM07 وM15.
**مؤجل لـD2 (لا يُنفَّذ الآن):** M09، M14، M18(جواب)، M19، منطق المشوار في M08. **D4-lite:** M20 بإذن فقط.
**لم يُختبر:** كيبورد حقيقي، حساب آخر داخل Claude، FPS، tel: داخل Claude.
**بوابة:** اعتماد صاحبة المشروع قبل D2. جلسة واحدة فقط في الوقت.
**DO NOT TOUCH:** الإنتاج، خطاك الجديدة، `src/`، مكتبات جديدة.

## 6. بعد اعتماد D1
- **D2 عقل سهيل:** من `spike/claude-test.html`؛ برومتات المعسكر حرفياً؛ المعرفة من بيانات المدينة؛ الأدوات `add_to_mishwar`، `save_place`، `open_place`، `search_places`، `ask_about_place`، `continue_journey`. لاحظ: يجب تمرير سياق المحادثة (السبب المثبت في D0). declare_capabilities `{sample:{}}`.
- **D3:** QA ونشر الرابط. ثم PRD والهوية والعرض حسب دليل المعسكر.
- **D4 خطاك:** فقط بموافقة صريحة.

## 7. قواعد لا تُكسر
- جلسة واحدة تعمل في وقت واحد. استشر صاحبة المشروع قبل بدء جلسة جديدة.
- انقل المعتمد حرفياً، لا تخترع. أحدث قرار صريح > «بعد» المعتمد > DESIGN.md > v24.
- ممنوع: Next.js/SPA، `src/`، مكتبات جديدة، GPS حقيقي، Backend، زجاج مؤجل، بنود «تجربة».
- بعد كل دفعة: اختبر ← حدّث `DEMO-STATUS.md` و`DEMO-REGRESSION.md` ← commit ← push ← تحقق `git rev-parse HEAD` = `git ls-remote origin refs/heads/hackathon-demo`.
- سجّل كل قرار في `memory/02-decisions.md` و`05-decision-log.md` على main.
- لا أسرار ولا خطوط ولا صور مملوكة للغير في المستودع العام. لا تخزين للموقع. لا تأطير ديني.
- النصوص للمستخدم بالعربية السعودية البسيطة.

## 8. أوامر سريعة
```bash
cd .claude/worktrees/hackathon-demo
git status && git log --oneline -5
cd demo && python d1.py          # بناء
python t2.py ; python t3.py       # تسرب المدن ؛ شريط البحث
python audit.py                   # الفحص الشامل → docs/audit-result.json
```
