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
| R12 | [Apple New Design Gallery 2026 (AllTrails, Polarsteps)](https://developer.apple.com/design/new-design-gallery-2026) | صورة Hero تنطوي بنعومة إلى شريط Liquid Glass مضغوط عند السكرول؛ Polarsteps مثال سفر معتمد من Apple |
| R13 | [Apple Newsroom: Liquid Glass](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/) | الزجاج طبقة تحكم وظيفية فوق المحتوى، لونه من المحيط، و«يتشكّل» حسب الحاجة؛ أساس فكرة اللوح المتداخل (البديل ج) |
| R14 | [Dribbble: Liquid Glass iOS collection](https://dribbble.com/InnaYakobson/collections/7667195-Liquid-Glass-IOS)، [Dribbble Travel collection](https://dribbble.com/joashp/collections/7975533-Travel) | الشريط العائم والزوايا الكبيرة؛ أغلب لقطات السفر صورة + بحث، فنتعمد القص الإبداعي لنختلف |
| R15 | [Kittl: grainy blur 2026](https://www.kittl.com/blogs/?p=18380)، [Abduzeedo: Figma progressive blur](https://abduzeedo.com/node/88822) | ضبابية متدرجة ناعمة بطابع سينمائي؛ أخذنا التدرج وتركنا الحبيبات (تُثقل على الجوال) |
| R16 | [Aceternity expandable card](https://ui.aceternity.com/blocks/cards/expandable-card-on-click)، [21st.dev liquid glass card](https://21st.dev/@uiable/components/liquid-glass) | توسيع البطاقة في مكانها بانتقال مشترك؛ طبّقناه بـgrid-template-rows 0fr→1fr بدل height:auto |
| R17 | screenrove `search_screens` (hero/home) و`search_motion` (blur-up، sticky header) | لا تطبيقات سفر في المكتبة؛ استفدنا من الحركة فقط |

ملاحظة: بحث Pinterest وBehance المباشر غير متاح بأدواتنا (لا نتائج من النطاقين)، فاعتمدنا Dribbble ومعرض Apple والمراجع ٢٢–٢٨.

## النماذج المطبّقة (2026-12-04)
`design/prototype/src-v25/showcase.html` + لقطات WebKit في `design/prototype/src-v25/shots/`.
- **أ سماء سهيل (فجر فاتح):** كثبان SVG بثلاث طبقات parallax، نجم سهيل يطلع عند التحميل، ضبابية متدرجة تذوب في الأرضية، الشريط على خط الذوبان.
- **ب نافذة الأفق (نهار):** مشهد مقصوص بقوس أفق، الشريط يطفو نصفه على القوس.
- **ج اللوح الزجاجي (عصر ذهبي):** لوح متداخل يجمع الحالة والترحيب والشريط و«من موقعك الحالي».
- **البطاقات:** ١ ذوبان كامل · ٢ بطاقة داخل بطاقة · ٣ زجاج عائم، كلها بوضعين وزر «التفاصيل».
- **اكتشاف أثناء الفحص:** WebKit في Playwright (ويندوز) لا يرسم backdrop-filter؛ الذوبان صار نسخة ضبابية من نفس الصورة (طريقة DESIGN.md) فيعمل في كل المحركات.

## تحليل وتصنيف الأفكار
**أ. التكوين (Hero):** الصورة كجزء من التكوين (R1, R3) · ذوبان أسفل الصورة في لون الصفحة (R3, R4, R6) · الشريط مدموج في حافة الصورة (R1).
**ب. المادة:** زجاج للتحكم فقط، المحتوى على مادة مصمتة (R8, R2) · زجاج متداخل بدرجتين (R2) · لا طبقة علوية ثقيلة (R9).
**ج. البطاقات:** تدرج بلون الصورة لا رمادي (R4) · فعل أساسي أبيض مصمت + معلومات في حبات زجاج (R4, R2) · صف أرقام منظم في الوضع الموسّع (R5).
**د. الحركة:** blur-up للصورة عند التحميل (R10) · parallax خفيف + زيادة blur عند السكرول، يُلغى مع reduce-motion (apple-design §14).

**مستبعد:** خلفية ملء الشاشة (تطغى، ضد الموجز) · معالم معمارية · زجاج فوق صفحة بيضاء مسطحة (glisse: الزجاج يحتاج ما خلفه).

## بدائل الـHero (بانتظار اختيار المستخدم)
مطبّقة في showcase.html؛ لا اعتماد قبل اختيار المستخدم.

## الجولة الثالثة: screenrove كاملاً + صور حقيقية (2026-12-04)
**screenrove (التواريخ تاريخ الالتقاط):**
| الأداة | المعرّف | التاريخ | ما أُخذ |
|---|---|---|---|
| build_recipe | `airbnb-product-home` | 2026-09-21 | صف تصنيفات بالصور، نسبة الصورة للنص في البطاقة (~٦٨٪ صورة) |
| build_recipe | `airbnb-product-experiences` | 2026-09-21 | شارة الوقت على زاوية الصورة (طبّقناها: التقييم في الزاوية، والوقت في الإحصاءات) |
| build_recipe | `airbnb-product-listing` | 2026-09-21 | ما يفتحه «التفاصيل»: عنوان، معرض صور، سطر حقائق، وصف قصير |
| check_my_ui | `taskade-home-empty`، `wanderlog-marketing-budget` | 2026-10 | الأقرب لبنيتنا: ترحيب + حقل AI كبير + تصنيفات؛ لا مرجع سفر للجوال بالمكتبة |
| get_motion | `interior-segmented-control` (MIT) | — | نابض 520/34/0.45، استقرار 409ms بلا ارتداد → طُبّق على المقطّع مختصر/موسّع |
| get_motion | `interior-blur-up-image` (MIT) | — | ظهور الصورة من blur(18px) وsaturate(.6) وscale 1.06 خلال 650ms → طُبّق على صورة الـHero |
| get_motion | `dgui-1812129101823832146` | — | توسيع بطاقة بمراحل: الحاوية ثم المحتوى، والإغلاق يُخفي المحتوى أولاً → قاعدة للبناء |
| suggest_polish | `vaul-drawer`، `interior-text-reveal` | — | الورقة بمنحنى iOS ‏500ms ‏cubic-bezier(.32,.72,0,1)؛ النص يظهر من blur(8px) و10px → طُبّق |
| search_screens / find_related | hero, card-grid, carousel | — | المكتبة SaaS غالباً؛ Airbnb الوحيد القريب |

**صور الـHero (فوتوغرافية حقيقية، رخصة Unsplash، مرتبطة مباشرة لا مخزنة في المستودع):**
- أ: [نفود حائل، Rabah Al Shammary](https://unsplash.com/photos/7vOpzRF33Zo) (2019-02-24) — كثبان وجبال جرانيتية بنهار صافٍ.
- ب: [صحراء حسمى، NEOM](https://unsplash.com/photos/sandstone-rock-formations-in-hisma-desert-Iy59i0M7oP4) — صخور رملية بشمس منخفضة ذهبية (أغمق؛ النص أبيض).
- ج: [كثبان وجبال نيوم، NEOM](https://unsplash.com/photos/the-sun-is-setting-over-the-mountains-in-the-desert-El92hmAt91o) (2024-02-07) — غروب ضبابي ناعم.
- مستبعد: «Sand dunes at sunrise» لـBenoît Deschasaux لأن موقعها غير سعودي (وسم المغرب).
- لم تُستعمل أدوات توليد الصور إطلاقاً (تصحيح المستخدم: صور حقيقية فقط).
- للتسليم: يُفضّل تنزيل النسخة المعتمدة وحفظها محلياً بإسنادها بعد موافقة المستخدم على التنزيل.

## الجولة الرابعة: Liquid Glass الحقيقي (glisse 1.0.2)
- `design/prototype/src-v25/glass.html`: الرئيسية (Hero أ) وقائمة الأماكن بمكونات glisse (Glass، Button، SegmentedControl، Sheet) + مقارنة قبل/بعد/مرجع Apple ([HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)).
- يتطلب خادماً محلياً: `node design/prototype/src-v25/_serve.mjs . 8766` ثم `http://127.0.0.1:8766/design/prototype/src-v25/glass.html`.
- اكتشافات: (١) خادم بايثون أسقط ملفات خطوط فاختفت النصوص في WebKit، فاستبدلناه بخادم node. (٢) مقطّع glisse لا يدعم RTL، والحل موثق في DESIGN.md. (٣) الزجاج الشفاف فوق صورة مزدحمة يحتاج tint داكناً لوضوح النص.
- ملاحظات الفحص: الخطوط صارت بأسمائها في DESIGN.md · البطاقة ٢ بلا لوح داخلي (فاصل شعري بدل بطاقة داخل بطاقة) · أُزيل التوهج الملون حول النجمة والشمس والظل البني · الأرضية العاجية باقية لأنها قرار هوية.

## الجولة الخامسة: تطبيق الملاحظات الحية (1–6)
- **صورة الـHero (سينمائية قليلة التفاصيل):** [أفق نيوم عند الغروب، NEOM](https://unsplash.com/photos/the-sun-is-setting-over-a-desert-landscape-WpOMM4uE-F8) (رخصة Unsplash). سماء خوخية ناعمة وطبقات جبال ضبابية؛ ألوانها تذوب في الأرضية العاجية، والنص الكحلي مقروء فوقها. بديل نهاري: [كثيب وصخور، NEOM](https://unsplash.com/photos/a-desert-landscape-with-rocks-and-sand-THlO6Mkf5uI) (الصخرة تقع خلف الترحيب فتضعف القراءة).
- مرشحات مستبعدة: White Sands (أمريكا) وصحراء مصر (إيران) غير سعوديتين؛ AlUla والدرعية على Unsplash كلها Unsplash+ مدفوعة.
- **صور التصنيفات (بأسلوب v24: إضاءة مسائية دافئة، لقطة قريبة):** قهوة وحلا = برو ٩٢ (مقبولة) · مطاعم = روكا (طبق واحد على خلفية داكنة، مثل خريستو في v24) · فعاليات = الديرة (أضواء معلّقة وأجواء سوق؛ فيها وجه بائع، بديلها المقترح أضواء البجيري المسائية) · معالم وتجارب = البجيري مساءً. كلها من مكتبتنا `data/images`.
- **اسم القسم:** «معالم وتجارب» (بدل «معالم ومشاوير»). بدائل: «وين نروح؟» · «تجارب المدينة».
- **عنوان التصنيفات (better-writing):** المعتمد في النموذج «على ويـن اليوم؟». بدائل: «وش ودّك اليوم؟» · «وين نروح اليوم؟». سبب الترشيح: سؤال دعوة لا أمر، قصير، وسعودي بلا مبالغة.
- **العرض:** الإطارات الثلاثة تعرض سكرولاً أفقياً RTL بـsnap والبطاقة الثالثة مقصوصة للتلميح؛ وإطار رابع للشبكة ٢×٢ للمقارنة.
- حُذف السطر الفرعي تحت الترحيب لأنه يكرر عنوان التصنيفات.

## الجولة السادسة: البندان 7 و8
- صور التصنيفات رجعت لصور v24 الأصلية نفسها (`design/prototype/img`): قهوة وحلا = ratio-latte · مطاعم = christo-corner · فعاليات = revelation-exhibition · معالم وتجارب = ain-zubaida (عين زبيدة، معلم مائي تاريخي غير ديني).
- فحص البند 7: لا حرم ولا مسجد ولا مئذنة في أي صورة بالصفحتين. ملاحظة للمستخدم: صورة «فعاليات» هي واجهة «معرض الوحي» بلافتته، وهو معرض ثقافي لا معلم ديني، لكن اسمه ديني؛ رجعت له لأن البند 8 نصّ عليه، والقرار للمستخدم.

---

## الجولة الثانية (round2): بحث Apple قبل البناء (2026-12-04)

المهارات المستدعاة: `glisse` و`apple-design` (من جديد)، ومعهما screenrove من الجولات السابقة.

### ١. التلاشي (scroll edge effect) والتمويه المتدرج: ماذا تقول Apple
- **التلاشي وظيفي لا زخرفي.** في جلسة [Meet Liquid Glass (WWDC25 ‎#219)](https://developer.apple.com/videos/play/wwdc2025/219/): تأثير حافة التمرير يذيب المحتوى تدريجياً في الخلفية، فيرتفع الزجاج فوقه وتبقى العناوين الطافية مقروءة. وإذا مر تحته محتوى داكن، يتحول تلقائياً إلى تعتيم خفيف بدل التمويه.
- **نوعان:** `soft` (تمويه متدرج خفيف) و`hard` (حد شبه معتم للأجزاء المثبتة مثل رؤوس الأعمدة). المصادر: [ScrollEdgeEffectStyle](https://developer.apple.com/documentation/swiftui/scrolledgeeffectstyle) و[HIG: Scroll views](https://developer.apple.com/design/human-interface-guidelines/scroll-views).
- **قواعد HIG:**
  - يوضع التأثير فقط حيث يطفو عنصر تحكم فوق محتوى.
  - تأثير واحد لكل واجهة.
  - لا يعتّم ولا يحجب مثل الطبقات الكاملة.
  - الافتراضي `automatic`.
- **الزجاج نوعان:** `regular` مقروء افتراضياً، و`clear` للصور والفيديو ويحتاج عناية إضافية بالقراءة. المصادر: [Liquid Glass overview](https://developer.apple.com/documentation/technologyoverviews/liquid-glass) و[ملخص Design Group Lab](https://developer.apple.com/forums/thread/791070).

**القرار في سهيل:** التلاشي يُستخدم فقط في مكانين:
- أسفل صورة الـHero، حيث تلتقي بالعاجي ويطفو فوقها شريط سهيل أو التحية.
- أسفل صورة بطاقة المكان، تحت نصها فقط.

لا تلاشي على صورة لا يقع فوقها نص.

### ٢. كيف يُبنى التمويه المتدرج على الويب
- CSS لا يدعم تمويهاً متغيراً أصلياً. الطريقة الشائعة طبقات `backdrop-filter` متعددة (مثلاً 4) بأنصاف أقطار متزايدة، لكل منها `mask-image` خطي متداخل. مقترحات W3C لتمويه متدرج أصلي (يناير 2026) لم تُعتمد بعد. المصادر: [Recreating iOS gradient blur](https://dev.to/xujunhao/recreating-ios-style-gradient-blur-on-the-web-4d45) و[css-archive](https://lists.w3.org/Archives/Public/public-css-archive/2026Jan/0029.html).
- **طريقتنا، لأنها مضمونة في WebKit:**
  - نسخة ثانية من **الصورة نفسها** عليها `filter: blur()`.
  - ثم `mask-image: linear-gradient(transparent → #000)` بنقاط وسيطة كثيرة (easing) حتى لا يظهر خط فاصل.
  - ثم تعتيم خفيف أو تحويل للعاجي تحت النص.
  - هي طريقة DESIGN.md نفسها، وتعمل حتى حيث لا يُرسم `backdrop-filter` (WebKit على ويندوز).
- **متى نستخدمه:** فقط تحت نص أو عنصر تحكم يحتاج تبايناً. لا تمويه "للجمال".

### ٣. النص فوق الصور والبطاقات
- **Apple Music وTV وApp Store (البطاقات الكبيرة):**
  - النص في الثلث السفلي فوق تلاشٍ ناعم يأخذ لونه من الصورة.
  - وزن ثقيل وتباين عالٍ (vibrancy).
  - لا شارات كثيرة.
  - زر الإجراء كبسولة بيضاء أو زجاجية.
- **Weather:** النص الكبير مباشرة على السماء دون أي لوح، لأن الخلفية هادئة. **تطبيقنا:** صور الـHero هادئة الأعلى، والتحية تبقى على العاجي فوقها أو على السماء.
- **Maps وPhotos:** الأزرار الطافية زجاج فوق الصورة، والبطاقة السفلية لوح زجاجي داخل الإطار، أي "بطاقة داخل بطاقة"، وهو مرجع 31.
- **Typography (من apple-design §15):**
  - العناوين الكبيرة بتتبع سالب وسطر ضيق.
  - **في العربي بالكشيدة نوسّع السطر بدل تضييقه:** `line-height ≥ 1.5` و`padding-block`، وإلا قُصّت الكشيدة والحركات. هذا سبب القص في كلمات v24 وخطاك: `line-height:1.05` مع `bottom:-22px`.

### ٤. قرارات الجولة الثانية
| العنصر | القرار |
|---|---|
| صورة الرياض | **`riyadh-elephant-rock`** مؤقتاً: تكوينها أنظف (كتلة واحدة يساراً وسماء هادئة يميناً تحت التحية). **تنبيه:** صخرة الفيل في العلا، و`alula-valley` في العلا أيضاً، فلا صورة منهما للرياض فعلاً. يُستبدل بصورة حقيقية للرياض (أفق، بوليفارد، الدرعية) |
| النسبة | **4:3** داخل إطار بهامش 12 وزوايا 32، بحجم البطاقات نفسه (≈ 366×275 بدل 390×400 كاملة) |
| التلاشي | صورة مموهة ومقنّعة في آخر 35% من الصورة، وتنتهي بلون العاجي، فلا حد صلب |
| التحية | ثمانية سيرف بالكشيدة المتوازنة: «مسـاء الخير» / «أهلاً، نوّرت جـدة» |
| شريط سهيل | `Glass` و`Button` filled من glisse، في موضعين للمقارنة (أ) فوق التلاشي و(ب) تحت الصورة |
| زر الموقع | glisse `Button` كبسولة بحجم sm: دبوس ثم الحي والمدينة ثم سهم صغير، فوق الصورة أعلى اليمين |
| الفئات | الكلمة الكبيرة (عرض v24) بشفافية خفيفة أسفل البطاقة، والكلمة الثانية صغيرة فوقها. `line-height:1.5` و`bottom` موجب حتى لا يُقص شيء |
| قريب منك | نص قصير عادي بلا شارات، والشريط تحت الصورة لوح `Glass` من glisse |
| بطاقات القائمة | ثلاثة خيارات: (١) بطاقة داخل بطاقة مع تلاشٍ سفلي فقط (الأهم)، (٢) تلاشٍ فقط، (٣) بطاقة داخل بطاقة مع زجاج أقوى ومسافات أضيق |
