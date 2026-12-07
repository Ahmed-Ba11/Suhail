# D5: تعديلات المالكة واعتماد نظام التصميم

> For agentic workers: superpowers:executing-plans (inline). Spec: مهمة D5 من المنسّق + `references/local/no-ai-slop-namkeen.pdf` + `DESIGN.md` + `memory/02-decisions.md` (main).

**Goal:** A1–A4 + توحيد التوكنز والمكونات دون تغيير بصري كبير.

## Global Constraints
- لا يُعدَّل `demo/index.html` يدوياً (`cd demo && python d1.py`). لا نشر. لا خطوط ولا ملف المعسكر في git. لا تأطير ديني. كحلي «دلّني» استثناء معتمد.

## Tasks
1. اختبار `demo/d5_tweaks.mjs` (WebKit، 360 و390) يفشل أولاً: أزرار التكبير على بعد ≤16px من حافة الخريطة اليسرى بلا تداخل؛ شرائح القائمة بنفس الارتفاع/الأيقونة 18px/السمك/نصف القطر؛ بعد كل رد 3–6 شرائح متابعة في صف يتمرر، واحد فقط في المحادثة، وكل شريحة تعطي نتيجة؛ لا «الربع».
2. A1 `d1/map.css`. A2 `d1/r.js` + `d1/ds.css`. A3 `d1/brain.js` دالة `followUps(ctx)` يستعملها المسار المحلي والحي، و`d1/home-search.js`.
3. A4 مراجعة النصوص (better-writing) وسجلها `docs/d5-copy-changes.md`.
4. B: توكنز `base.html :root` تنتقل إلى `d1/ds.css` بالقيم نفسها (`d1.py` يحذفها من الأساس)؛ `DESIGN-SYSTEM.md`؛ `docs/d5-no-slop-audit.md`.
5. البوابة: كل الاختبارات، audit، لقطات `docs/shots/d5-{before,after}-*`، التوثيق، commit وpush.

## Review Focus
- شريحة متابعة بلا نتيجة (زر بلا وجهة): لا تُعرض إلا إن أعطى البيانات نتيجة.
- مدينة بلا فعاليات أو أسعار.
- عرض 360px: صف الشرائح يتمرر ولا يلتف.
