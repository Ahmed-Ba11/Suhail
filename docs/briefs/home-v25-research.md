# لوحة استلهام الرئيسية v25 (2026-12-04)

المهارات المستدعاة: superpowers:brainstorming، apple-design، glisse.

## المصادر
| # | المصدر | ما يؤخذ منه |
|---|---|---|
| R1 | `references/home-v25/22.webp` (مرجع مستخدم: تطبيق استكشاف مدينة) | صورة مدينة ضبابية خلف الترحيب + شريط بحث زجاجي مدموج في أسفل الـHero، حافة سفلية دائرية تفصل الـHero عن المحتوى |
| R2 | `23.png`، `24.png` (مرجع مستخدم: لوحات Liquid Glass أحادية) | زجاج متداخل (لوح داخل لوح)، حبة حالة صغيرة أعلى اللوح، أزرار بيضاء مصمتة على الزجاج للفعل الأساسي |
| R3 | `25.webp` (مرجع مستخدم: بطاقة sukoya) | سماء ليلية بنجوم + نص سيريف كبير في الأسفل على لون داكن مصمت تذوب فيه الصورة؛ «شخصية سماوية» تناسب نجم سهيل |
| R4 | `26.webp`، `27.jpg` (مرجع مستخدم: بطاقات صورة كاملة) | التدرج الضبابي أسفل البطاقة بلون مأخوذ من الصورة، زر أبيض مصمت + حبة زجاجية للمعلومة، نقاط تصفح الصور |
| R5 | `28.jpg` (مرجع مستخدم: بطاقة مسار) | بطاقة داخل بطاقة: صورة فوق، صف أرقام (مسافة/مدة) تحت بخط واضح |
| R6 | [Apple Forums: scroll edge dissolve behind large titles](https://developer.apple.com/forums/thread/840840)، [What is the scroll edge effect supposed to look like](https://developer.apple.com/forums/thread/796421) | Apple تعرّف حافة التمرير بأنها **variable blur + soft gradient**، وظيفتها وضوح النص لا ملء مساحة |
| R7 | [ProgressiveBlurHeader (ثلاث طبقات)](https://docsearch.algolia.com/mcp/docs/repo/dominikmartn/progressiveblurheader)، [scroll_edge_blur](https://pub.dev/packages/scroll_edge_blur) | البنية: محتوى خلفي ← طبقة blur متدرج بقناع ← الترويسة فوق |
| R8 | [Firefox Acorn: iOS 26 and Liquid Glass](https://acorn.firefox.com/latest/mobile/patterns/i-os-26-and-liquid-glass-w2oH48nk) | تطبيق نظام تصميم فعلي لـLiquid Glass: الزجاج للتحكم العائم فقط، لا للمحتوى |
| R9 | [iOS 27 top blur heavier than iOS 26](https://developer.apple.com/forums/thread/845732) | تحذير: لا نثقّل الطبقة العلوية؛ نتبع نعومة iOS 26 |
| R10 | screenrove `interior-blur-up-image`، `interior-sticky-header` (search_motion) | ظهور الصورة من blur إلى حدة، وترويسة تلتصق مع blur عند السكرول |
| R11 | screenrove search_screens (travel home hero) | المكتبة بلا تطبيقات سفر؛ أقرب النتائج لوحات SaaS (Maze, Eventbrite home) لا تفيد الـHero. سُجّل كفجوة |

## تحليل وتصنيف الأفكار
**أ. التكوين (Hero):** الصورة كجزء من التكوين (R1, R3) · ذوبان أسفل الصورة في لون الصفحة (R3, R4, R6) · الشريط مدموج في حافة الصورة (R1).
**ب. المادة:** زجاج للتحكم فقط، المحتوى على مادة مصمتة (R8, R2) · زجاج متداخل بدرجتين (R2) · لا طبقة علوية ثقيلة (R9).
**ج. البطاقات:** تدرج بلون الصورة لا رمادي (R4) · فعل أساسي أبيض مصمت + معلومات في حبات زجاج (R4, R2) · صف أرقام منظم في الوضع الموسّع (R5).
**د. الحركة:** blur-up للصورة عند التحميل (R10) · parallax خفيف + زيادة blur عند السكرول، يُلغى مع reduce-motion (apple-design §14).

**مستبعد:** خلفية ملء الشاشة (تطغى، ضد الموجز) · معالم معمارية · زجاج فوق صفحة بيضاء مسطحة (glisse: الزجاج يحتاج ما خلفه).

## بدائل الـHero (بانتظار اختيار المستخدم)
انظر تقرير الجلسة. لا تنفيذ قبل الاختيار.
