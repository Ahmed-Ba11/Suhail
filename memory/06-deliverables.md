# ٦. المخرجات والملفات

| المخرج | الرابط المنشور (خاص) | المصدر القابل للتعديل | الملف المبني |
|---|---|---|---|
| بطاقة المشكلة | https://claude.ai/artifact/GxFcj8Fa8Z2Vwydnr93y7V | card/card.template.html | card/problem-card.html |
| بريف الـ MVP | https://claude.ai/artifact/5dt2DCakJ44M4MmHFV34xK | brief/brief.template.html | brief/mvp-brief.html |
| وثيقة المنتج PRD | https://claude.ai/artifact/7PTr1wFNnzRr2kJtYvw61M | prd/prd.template.html | prd/prd.html |

## GitHub (2026-12-01)
- المستودع (**خاص** — حوّله المستخدم 2026-12-01)، الفرع `main`: https://github.com/Ahmed-Ba11/Suhail
- مرفوع كل شي: الخطوط و`references/` و`design/` كاملاً والملفات المبنية. المستثنى بـ`.gitignore`: الأسرار، `node_modules`، ملفات النظام والذاكرة المؤقتة (`.impeccable/`)، و`.claude/skills/`.
- **لا يُحوَّل إلى عام** قبل حذف الخطوط وصور الآخرين من الملفات ومن سجل git.

## البناء بعد أي تعديل
القوالب تحتوي خانات `{{SANS_REGULAR}}` وأخواتها، والسكربت يدمج خطوط ثمانية:
```
bash tools/embed-fonts.sh card/card.template.html card/problem-card.html
bash tools/embed-fonts.sh brief/brief.template.html brief/mvp-brief.html
bash tools/embed-fonts.sh prd/prd.template.html prd/prd.html
```
ثم إعادة النشر لنفس الرابط (Artifact publish بنفس مسار الملف المبني).

## الأصول
- الخطوط: assets/fonts (thmanyahsans Regular/Medium/Bold، thmanyahserifdisplay Bold/Black — woff2) — من خطوط-ثمانية.zip.
- كل الألوان في أعلى كل قالب داخل `:root` (النسخة الغامقة حالياً).

## الأدوات المثبتة
- إضافات: claude-code-setup (نشغّل المحلّل بعد وجود كود)، context7، feature-dev، typescript-lsp.
- MCP: visitsaudi (نطاق هذا المشروع).

## دليل الهوية — الشاشات الأساسية (مسودة ١، 2026-11-28)
- https://claude.ai/artifact/KKgfmEEdY7zx7RXXbnjx4U — لوحة تصميم: الرئيسية · صفحة المكان · كمّل مشوارك. خاصة (لم تُشارك).

## فيجما — ملف الشاشات (2026-11-29)
- الملف: https://www.figma.com/design/ytBTQydxJ8d477exJuR6HG (داخل مجلد المشروع https://www.figma.com/files/folder/700935657، فريق s447005328's team).
- الصفحات: «٠ الأساس» (0:1) · «١ الشاشات» (3:2) · «٢ الفلو والحالات» (3:3).
- متغيرات: «سهيل / الألوان» (٢٥) + «سهيل / المسافات والزوايا» (١٦) · ١٧ نمط نص · ٥ أنماط ظل.
- **الخط:** ربط فيجما يعمل على سيرفرات فيجما (خطوط Google فقط)، فالنصوص بخطوط مؤقتة (Markazi Text للسيرف، Noto Sans Arabic للسانس) مربوطة بأنماط النص؛ ثمانية مثبّت على جهاز المستخدم (OTF في `%LOCALAPPDATA%\Microsoft\Windows\Fonts`)، والتبديل من فيجما ديسكتوب بتعديل الأنماط الـ١٧ (قرار المستخدم 2026-11-29).
- صور مرفوعة (imageHash): star c30842d455ab2e997846fd3e33857105c98c46b8 · benedict-bar 6ca0eefeb7127e60ffbfd57dbf53c37d013612cd · benedict-food 137a5dbf00ff63322bb1a69a11b6688427969c1a · ratio-latte 5b335906373f2ad465c59babbc9b91bdfab25124 · ratio-1 31cb13796f626be69b1687ebfb3d590587edcba7 · creamery-terrace 15dba7bb0cc0a77eaaaa08b5c0a3e9b7badc0b85 · creamery-lounge 9d7581f94cc8d204e5124a1a233f2bffe275a6b8 · christo 50742744c3623234f356b69dbf938eda00ed20d3 · awal-night 38c6361513ca565eacb855befad3db88156fcafe.
- **تنبيه:** صور WebP لا تظهر في فيجما ← رُفعت JPG (`design/photos/jpg/`). الـhash المعتمدة: benedict-bar 8d7cefbd922c982dc2cd4c7f2d5bdcec3d05ca1d · benedict-food b146819a8c0c2c2468936bf68933ec0589b216ab · ratio-latte 666fd8d1e5ccdcae9fe5ec17553f9c970200d6e8 · ratio-1 40d931d302461c2ab2d305c1c3b75cf7d57faa12 · creamery-terrace e7573c897b1004de0d18474ece502b1e94eb8b77 · creamery-lounge d18a9556fbfb0df3c9d12d0cfad1325edaf389d8 · christo 9e2120f007fa524d10bc5a7a39a0054a80510b1a · awal-night 3150e1869fe27407bc31104cb9038ffb566a79a3 · النجمة (PNG) c30842d455ab2e997846fd3e33857105c98c46b8.
- **مكونات فيجما (صفحة الأساس، إطار «المكونات» 6:2):** أيقونات ١٦ (6:3…6:48: الرئيسية 6:3، الخريطة 6:6، خطاك 6:9، ملفي 6:12، بحث 6:15، رجوع 6:18، حفظ 6:21، إرسال 6:24، منيو 6:27، اتصال 6:30، فلترة 6:33، دلّني 6:36، إغلاق 6:39، سهم لتحت 6:42، سهم لليسار 6:45، صح 6:48) · زر أيقونة زجاجي 6:75 (فاتح/فوق صورة × ٤٠/٥٠/٣٢) · زر رئيسي 6:76 · زر أبيض فوق صورة 6:81 · كبسولة 6:92 (عادي/مختار/زجاجي) · شارة فوق صورة 6:93 · دبوس سعر 6:99 · مفتاح 6:104 · الشريط السفلي 7:106 (النشط=الرئيسية/الخريطة/خطاك/ملفي) · بطاقة مكان كبيرة 7:107 (خصائص: الاسم، الوصف، السعر).
- **شاشات فيجما المنجزة (صفحة «١ الشاشات» 3:2):** ١ الرئيسية 8:58 (x0) · ٢ صفحة المكان 9:161 (x470). الشاشات بعرض ٣٩٠ وفاصل ٨٠، والقائمة الكاملة في `memory/11-screens-flows.md`.

## مسودة ٨ — التعديلات على الشاشات الحالية (2026-11-29، الجزء أ)
- منشورة على نفس اللوحة https://claude.ai/artifact/KKgfmEEdY7zx7RXXbnjx4U (الإصدار 13؛ اللوحة الآن «مشاركة بالرابط»). ورقة ملاحظات زرقاء أسفل الشاشات تلخص التعديلات.
- ملف أنماط مشترك `project/suhail.css` (نسخة في `design/screens/`). صور VisitSaudi الرسمية: معرض الوحي /_blob/604c2779bb49201c4a758b6e9147e1f2 · حي حراء /_blob/bb7278c5687a87587f4211c2a0bb2f3e · عين زبيدة /_blob/b897e62b0cb023924b45cda4bcbff7cd (محلياً `design/photos/vs/`).

## البروتوتايب التفاعلي — إطار iPhone 17 (2026-11-29، الجزء ب)
- الرابط: https://claude.ai/artifact/Sk53QWPXuDg1WkCTj8sqhi (خاص حتى يشاركه المستخدم)
- المصدر: `design/prototype/index.html` + `design/prototype/img/` + `design/prototype/fonts/` (خط ثمانية woff2)
- إعادة النشر: نشر نفس المسار من المحادثة نفسها، أو تمرير الرابط كـ `url` من محادثة أخرى.
- الشاشات (١٢ + ٤ أوراق): البداية ×٣ (تعريف بسهيل، طريقة الاستخدام، إذن الموقع مع بديل الحي/الفندق) · الرئيسية · سهيل (محادثة) · سهيل يرتّب المشوار (P0: جملة ← ٣ محطات بأوقات ومسار وبدائل) · الخريطة (دبوس يبرز القريب + توصية سهيل) · فعاليات ومعارض · صفحة المكان (اسألني عن المكان بجواب ومصدر وثقة) · كمّل مشوارك · خطاك · ملفي. الأوراق: الترتيب والتصفية · افتح الاتجاهات في · نحسب الأوقات من · تأكيد الزيارة (٣ خطوات).
- التنقل: فهرس جانبي بمراحل المشوار (قبل/أثناء/بعد) + روابط داخل الجوال + `#اسم-الشاشة` في الرابط.
- معاينة محلية: `http://localhost:8765/prototype/index.html` (إعداد design-preview).

## صفحة أفكار المقدمة (2026-11-30)
- https://claude.ai/artifact/WQZQ24Xca3BrPyDMXSWYNH — المصدر design/intro-ideas/src.html (الخطوط تُدمج من البروتوتايب إلى index.html). ثلاث أفكار: ١ نجمة سهيل تدلّك (سماء المغرب وخيط ضوء) · ٢ جرّبها الحين (سؤال + معاينة حية للرئيسية مثل Notion) · ٣ اختر طلعتك (كومة بطايق مرسومة). مقدمة الخريطة في البروتوتايب صارت شاشة وحدة (Version 9) ومعتمدة مبدئياً.


## المسودة ٢٢ (2026-12-01، Version 17)
- نفس رابط البروتوتايب. تُبنى بـ `python design/prototype/src-v22/build.py` من نسختي الأساس `base-*.html` (مسودة ٢١) + `v22.css` و`v22.js`. **لا تعدّل index.html يدوياً.**
- قائمة «جرّب حالة المستخدم» بجانب الجوال. بيانات الأماكن تجريبية.
- خادم المعاينة أضيف له `--protocol HTTP/1.1` في `.claude/launch.json` (كان يقطع الملفات).

## مقترح تجربة المدن (2026-12-01)
- https://claude.ai/artifact/B1osHSmmrsuaXeiu7bgdGC — المصدر `design/proposals/city-discovery.html` (الخطوط تُرفق من `design/prototype/fonts`).

## عروض المدن الثلاثة (2026-12-01)
- https://claude.ai/artifact/2Jnn4aZBQXpM7rvQX1qdHY — المصدر `design/city-demos/index.html` + `img/` (صور VisitSaudi للعرض فقط: مكة k2 جوية ليلية، جدة بيت بالرواشين، المدينة مآذن الغروب، الرياض المركز المالي ليلاً؛ بديل الرياض: الطريف). ⏳ ينتظر اختيار المستخدم.

## لوحة صور المدن V4 (2026-12-02)
- https://claude.ai/artifact/1JCmDJFcpqhyCu5htLDqhs — المصدر `design/city-photos/index.html` + `board/` (قصوص) + `cand/manifest.json` (المصوّر والترخيص ورابط Commons). عروض المدن السابقة (2Jnn4aZBQXpM7rvQX1qdHY) **مرفوضة**. ⏳ ينتظر اختيار المستخدم للأرقام.
- 2026-12-02: نموذج «أجواء المدينة» لرأس الرئيسية: https://claude.ai/artifact/Jks3PMjA1d4XR2FS63Kws6 — المصدر `design/city-photos/home-atmosphere.html` + `atm/` (أصول 4K من Commons). ⏳ ينتظر رأي المستخدم، ثم نعود لاعتماد صور الترحيب.
- 2026-12-02: «أجواء المدينة» (صورة لكل مدينة) **رفضها المستخدم**. البديل: خلفية موحدة للرئيسية (جبال وضباب) https://claude.ai/artifact/4RfjHobtKadjDv9dXhg5Cp — المصدر `design/city-photos/home-unified.html` + `uni/`. صورتا المستخدم المرجعيتان للمعاينة فقط (الترخيص غير معروف). ⏳ ينتظر رأيه ومصدر الصورتين.
- 2026-12-02: فكرة صورة الرئيسية **أُلغيت مبدئياً** (قرار المستخدم). لوحة صور الترحيب الجديدة بأسلوب «عنصر واحد وسماء هادئة»: https://claude.ai/artifact/F2WvmKULmwTUbxvB3QudQZ — المصدر `design/city-photos/welcome-board.html` + `wel/` (Unsplash أساساً). ⏳ ينتظر اختيار W-IDs.
- 2026-12-02: نموذج الفلو (سبلاش ← ترحيب «مشوارك يبدأ هنا.» ← قائمة المدن الثلاث ← الرئيسية) للاعتماد: https://claude.ai/artifact/9ZrYfUG6GsddR7uWUuzXF6 — `design/city-photos/flow.html`. ⏳ بعد الاعتماد: ملف التسليم `memory/15-handoff-build-v13.md` (لا بناء في هذه الجلسة).


## المسودة ٢٣: شاشات الترحيب (2026-12-02، Version 18)
- نفس رابط البروتوتايب. المصدر `design/prototype/src-v23/` (`base-*.html` = ناتج v22 المجمّد + `v23.css` + `v23.js`)، والبناء `python design/prototype/src-v23/build.py`. لا تعدّل index.html يدوياً.
- الصور (Unsplash، تجارية مجانية): `img/W-RUH.webp` (برج الفيصلية، Abdullah AlQasabi) · `W-JED.webp` (رواشين البلد، Yasser Mutwakil) · `W-MAK.webp` (قمة برج الساعة، Ibnu Ciptas). الإسناد في «عن سهيل».
- البحث: حركة النص العربي بقناع clip بالكلمة (لا تفكيك حروف: GSAP SplitText لا يدعم الاتصال/RTL، وقناع النص السليم هو الأسلم)؛ تبديل الصور بـ decode() وعداد تسلسل (View Transitions لا تنتظر فك الصور).
- أزرار جانبية: أول فتح · مستخدم عائد · اسم مدينة طويل. المدينة تُحفظ في localStorage (`suhail.city`) للعائد.

## المسودة ٢٤: الترحيب المعتمد v2 (2026-12-03، Version 25)
- نفس رابط البروتوتايب. المصدر `design/prototype/src-v24/` (`welcome.html` + `v24.css` + `v24.js` فوق قاعدة v22 وتدفق v23)، والبناء `python design/prototype/src-v24/build.py`. لا تعدّل index.html يدوياً.
- الصور: `img/W2-MAK.webp` (جبل النور) · `W2-JED.webp` (رواشين البلد) · `W2-RUH.webp` (أزقّة الدرعية، صورة ٣)، مزوّدة من صاحب المشروع؛ النجمة `img/suhail-star-clean.webp`؛ خط Black من `fonts/`.
- قبل/بعد في اللوحة الجانبية (`img/before-v23-welcome.webp`)، ولقطة البعد `img/after-v24-welcome.webp`.
- صفحات التصميم: مكة https://claude.ai/artifact/MLAWPAjufDqrwzQiouLRuX · الصور السبع https://claude.ai/artifact/SC7Apk6Cb9PtnyhR3pq9i1
- الفلو: السبلاش ← `hello` («أهلاً، أنا سهيل») ← `welcome` ← الرئيسية. قبل/بعد الأزرار: `img/before-v24-buttons.webp`.
- قبل/بعد إضافية: `img/ba-hello-star-shadow.webp` (ظل النجمة) · `img/hello-transition-frames.webp` (إطارات الانتقال).

## بروتوتايب الرئيسية والبحث المعتمد (2026-12-04)
- https://claude.ai/artifact/13kC57iFwUPjYKGKzedZ8f — المصدر `design/prototype/src-v25/app.html` + `app-core.js` + `vendor-src/`. خاص حتى يشاركه المستخدم.
- البناء: `node design/prototype/src-v25/_build-artifact.mjs <مجلد> <جذر النسخة الرئيسية>` (ينسخ الخطوط والصور وصور الـHero المحلية)، ثم `publish_files`.
