---
version: alpha
name: سهيل
description: نظام تصميم «سهيل» — رفيق المشوار للسائح الداخلي. تطبيق ويب للجوال (PWA)، عربي RTL، بأسلوب Liquid Glass هادئ على أرضية كريمية، والكحلي للإجراء، والذهبي محصور في نجمة سهيل.
colors:
  primary: "#1D1F42"
  primary-top: "#2B2E5C"
  primary-bottom: "#17193A"
  primary-tint: "rgba(29,31,66,0.07)"
  on-primary: "#FFFFFF"
  background: "#F4EFE6"
  ground: "#E8E2D6"
  panel: "#FBF8F2"
  sheet: "#F7F3EC"
  surface: "#FFFFFF"
  on-surface: "#1F1D1A"
  on-surface-muted: "#6E6A62"
  on-surface-subtle: "#5A564E"
  on-surface-faint: "#8A857C"
  fill-control: "rgba(29,31,66,0.06)"
  fill-control-strong: "rgba(120,116,108,0.16)"
  track: "rgba(120,116,108,0.36)"
  hairline: "rgba(31,29,26,0.08)"
  scrim: "rgba(20,18,30,0.30)"
  status-open: "#3F9A55"
  status-open-text: "#2F6B3D"
  critique: "#C8783A"
  status-soon-text: "#8A4B16"
  star-indigo: "#40458F"
  star-indigo-deep: "#23265E"
  star-gold: "#F2B544"
  map-land: "#F3EFE7"
  map-block: "#E9E4DA"
  map-park: "#DDE7D4"
  map-road: "#FFFFFF"
  map-road-edge: "#E1DACC"
  map-label: "#9A9488"
  map-label-park: "#7E9A74"
typography:
  display:
    fontFamily: Thmanyah Serif Display
    fontSize: 27px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: -0.01em
  title-card:
    fontFamily: Thmanyah Serif Display
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.2
  title-place:
    fontFamily: Thmanyah Serif Display
    fontSize: 26px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.01em
  title-section:
    fontFamily: Thmanyah Serif Display
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.3
  title-sheet:
    fontFamily: Thmanyah Serif Display
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: -0.01em
  title-small:
    fontFamily: Thmanyah Serif Display
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.3
  label-section:
    fontFamily: Thmanyah Sans
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.3
  location:
    fontFamily: Thmanyah Sans
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: Thmanyah Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Thmanyah Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6
  meta:
    fontFamily: Thmanyah Sans
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.5
  caption:
    fontFamily: Thmanyah Sans
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
  micro:
    fontFamily: Thmanyah Sans
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
  button:
    fontFamily: Thmanyah Sans
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1
  button-photo:
    fontFamily: Thmanyah Sans
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1
  chip:
    fontFamily: Thmanyah Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1
  section-label:
    fontFamily: Thmanyah Sans
    fontSize: 13px
    fontWeight: 700
    lineHeight: 1.3
rounded:
  thumb: 14px
  row: 18px
  card: 20px
  card-rail: 22px
  bento: 24px
  hero: 28px
  sheet-top: 30px
  card-large: 32px
  device: 44px
  control-sm: 12px
  control-md: 20px
  card-photo: 22px
  control-lg: 28px
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  page-margin: 20px
  xl: 24px
  section: 32px
  card-inset: 6px
  height-button: 52px
  height-control: 44px
  height-chip: 36px
  safe-top: 56px
  content-bottom: 124px
  nav-inset: 14px
  nav-bottom: 22px
  nav-height: 62px
  action-bottom: 26px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 50px
    padding: 24px
  button-primary-pressed:
    backgroundColor: "{colors.primary-top}"
    textColor: "{colors.on-primary}"
  button-cta-photo:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.button-photo}"
    rounded: "{rounded.full}"
    height: 46px
  button-icon:
    backgroundColor: "rgba(255,255,255,0.44)"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
    size: 40px
  button-icon-lg:
    backgroundColor: "rgba(255,255,255,0.44)"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
    size: 50px
  button-icon-sm:
    backgroundColor: "rgba(255,255,255,0.5)"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
    size: 32px
  chip:
    backgroundColor: "rgba(255,255,255,0.75)"
    textColor: "{colors.on-surface}"
    typography: "{typography.chip}"
    rounded: "{rounded.full}"
    height: 34px
    padding: 14px
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  tag-photo:
    backgroundColor: "rgba(255,255,255,0.16)"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 10px
  badge-tint:
    backgroundColor: "{colors.primary-tint}"
    textColor: "{colors.primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 10px
  segmented:
    backgroundColor: "{colors.fill-control}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 3px
  segmented-thumb:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
  switch:
    backgroundColor: "{colors.track}"
    rounded: "{rounded.full}"
    width: 63px
    height: 28px
  switch-on:
    backgroundColor: "{colors.primary}"
  switch-knob:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.full}"
    width: 38px
    height: 24px
  slider-track:
    backgroundColor: "{colors.track}"
    rounded: "{rounded.full}"
    height: 6px
  slider-range:
    backgroundColor: "{colors.primary}"
  slider-thumb:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.full}"
    width: 36px
    height: 24px
  tab-bar:
    backgroundColor: "rgba(255,255,255,0.44)"
    rounded: "{rounded.full}"
    height: 62px
  tab-indicator:
    backgroundColor: "rgba(255,255,255,0.72)"
    rounded: "{rounded.full}"
    width: 62px
  tab-item:
    textColor: "{colors.on-surface-subtle}"
    typography: "{typography.micro}"
  tab-item-active:
    textColor: "{colors.primary}"
  suhail-bubble:
    backgroundColor: "rgba(255,255,255,0.30)"
    rounded: "{rounded.full}"
    size: 54px
  card-place-large:
    rounded: "{rounded.card-large}"
    width: 318px
    height: 440px
  card-surface:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: 14px
  card-rail:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card-rail}"
    width: 300px
    padding: 10px
  card-bento:
    rounded: "{rounded.bento}"
  price-pin:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    height: 28px
    padding: 10px
  price-pin-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  sheet:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.card-large}"
    padding: 20px
  search-field:
    backgroundColor: "rgba(255,255,255,0.5)"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    height: 48px
---

# سهيل — نظام التصميم

> هذا الملف هو **المرجع الوحيد للبناء**. أي شاشة تُبنى تطابق النموذج المعتمد (لوحة «سهيل — الشاشات الأساسية»، مسودة ٧) بنسبة ١٠٠٪. أي تعديل لاحق يُكتب هنا أولاً ثم يُنفَّذ.
> مصادر التنفيذ في المشروع: `design/screens/*.dc.html` (الشاشات المعتمدة) · `design/system.css.txt` (المكونات) · `design/assets/` (النجمة وخرائط العدسة) · `assets/fonts/` (ثمانية) · `design/photos/` (صور النموذج).

## Overview

**سهيل** رفيق مشوار ذكي للسائح الداخلي في المدن السعودية: يقترح المكان المناسب، يدلّه عليه، ويكمّل معه مشواره. الإحساس: **هادي، واضح، قريب منك** — مو دليل إعلانات مزدحم.

- **الأسلوب:** Liquid Glass بروح iOS 26: زجاج شفاف للتحكم والتنقل فوق المحتوى، والصورة الحقيقية هي البطلة.
- **الأرضية** كريمية دافئة فاتحة. **الطابع الليلي لا يطغى**؛ يحضر فقط في الكحلي.
- **نجمة سهيل** (رباعية نيلية بقلب ذهبي وحلقة مدار، صورة ثلاثية الأبعاد) هي الشخصية والعلامة، وهي الشيء الوحيد الذهبي في الواجهة.
- **اللغة** عربية بالكامل، اتجاه RTL، والأرقام هندية (١٢٣) بخط ثمانية.
- **المنصة:** تطبيق ويب للجوال، **الآيفون وسفاري أولاً**. التصميم على عرض ٣٩٠، ويتمدد بهوامش ثابتة.
- **مبدأ العمل:** الوظيفة قبل الشكل. كل عنصر له وظيفة ووجهة واضحة، ولا تكرار بين الشاشات، وأقصر طريق للمستخدم. البساطة أولاً — لا ميزات خارج النطاق.

## Colors

- **الكحلي الأساسي (`primary`):** لون الإجراء والاختيار: الزر الرئيسي «دلّني»، الكبسولة المختارة، أيقونة التبويب النشط، عناوين أقسام البطاقات البيضاء، المسار على الخريطة، دبوس السعر المختار. الزر الرئيسي يُرسم بتدرّج عمودي من `primary-top` إلى `primary-bottom` مع لمعة علوية داخلية.
- **صبغة الكحلي (`primary-tint`):** خلفية الشارات الهادئة («الأقرب»، «الأوفر» في القوائم).
- **الأرضية (`background`):** خلفية كل الشاشات. **الأوراق المنبثقة** (`sheet`) أفتح قليلاً.
- **الأسطح (`surface`):** البطاقات البيضاء («قبل ما تطلع»، «وش يقولون الناس»، بطاقات الشريط في الخريطة)، ومقبض المفتاح والمنزلق، والزر الأبيض فوق الصور.
- **النص:** `on-surface` للعناوين والنص الأساسي · `on-surface-muted` للوصف الثانوي · `on-surface-subtle` للتسميات غير النشطة · `on-surface-faint` للأقل أهمية.
- **الأرضية الأعمق (`ground`)** خلف إطار الجهاز وفي الحواف، و**اللوحة (`panel`)** للأقسام المنخفضة داخل الأوراق.
- **الحالة:** `status-soon-text` لنص «يقفل قريب» · `status-open` نقطة «مفتوح الحين» ونقطة «يمدحون»، ونصها `status-open-text` · `critique` نقطة «ينتقدون». تُستخدم كنقاط صغيرة فقط، لا كخلفيات.
- **النجمة:** `star-indigo`/`star-indigo-deep`/`star-gold` موجودة داخل صورة النجمة فقط — **لا تُستخدم كألوان واجهة**.
- **الخريطة:** ألوان `map-*` لخريطة Google بنمط مخصص (Map ID): أرض عاجية، مبانٍ رملية، حدائق خضراء باهتة، شوارع بيضاء بحافة رملية، أسماء رمادية دافئة صغيرة. نقاط Google التجارية مخفية.
- **فوق الصور:** النص أبيض دائماً، والكبسولات زجاج فاتح (`tag-photo`).

## Typography

- **العائلات:** «ثمانية سيرف ديسبلاي» (Bold 700) للعناوين وأسماء الأماكن · «ثمانية سانس» (Regular 400 / Medium 500 / Bold 700) لكل نص آخر. الملفات في `assets/fonts/` بصيغة woff2.
- **السيرف** لـ: عنوان الشاشة (`display`)، اسم المكان في البطاقة الكبيرة (`title-card`) وصفحة المكان (`title-place`)، عناوين الأقسام التحريرية مثل «أبرز مكـة» (`title-section`)، عناوين الأوراق مثل «كمّـل مشوارك» و«فلترة» (`title-sheet`)، وأسماء الأماكن في البطاقات الصغيرة (`title-small`).
- **السانس** لـ: عناوين الأقسام الوظيفية مثل «قبل ما تطلع» (`section-label`)، الموقع في الرأس (`location`)، النص (`body`/`body-sm`)، البيانات (`meta`)، التسميات (`caption`/`micro`)، الأزرار (`button`)، الكبسولات (`chip`).
- **الكشيدة:** في العناوين بالسيرف فقط، مرة واحدة في الكلمة، وفي الكلمة المحورية: «وين طلعتـك الليلة؟» · «أبرز مكـة» · «كمّـل مشوارك». لا كشيدة في النص أو الأزرار (ما عدا «دلّنـي» في صفحة المكان).
- **الأرقام:** هندية دائماً (٤٥ ر.س · ٧ د · لين ١٢ م)، مع `font-variant-numeric: tabular-nums` في الأسعار والأوقات. خط ثمانية يحوّل «ر.س» تلقائياً إلى رمز الريال الجديد — نكتب «ر.س» نصاً.
- **صيغة واحدة للأرقام:** الوقت «لين ١٢ م» / «٩:٣٠ ص» · المدة «٧ د بالسيارة» أو «٤ دقايق مشي» · السعر «٤٥ ر.س» أو «١٨–٢٥ ر.س».
- **فوق الصور:** النص الأبيض بظل خفيف `text-shadow: 0 1px 12px rgba(0,0,0,0.25)` وعلى طبقة الذوبان (انظر Imagery).

## Layout

- **الأساس:** إطار ٣٩٠×٨٤٤، اتجاه `rtl`. شبكة ٤ (كل المسافات من مضاعفاتها).
- **الهوامش:** `page-margin` يمين ويسار لكل المحتوى. الشرائط الأفقية تمتد لحافة الشاشة (`margin: 0 -20px; padding: 0 20px`) وتلتصق بالبداية (`scroll-snap-align: start`).
- **الأعلى:** `safe-top` قبل أول عنصر. الرأس بارتفاع ٤٤.
- **الإيقاع العمودي في الرئيسية:** العنوان بعد الرأس ١٦ · المقطّع بعد العنوان ١٤ · البطاقات بعد المقطّع ٢٠ · زر الخريطة بعد البطاقات ١٦ · بين الأقسام `section` (٣٢) · بين عنوان القسم ومحتواه ١٢ (وسطر الوصف ٢).
- **الأسفل:** المحتوى يمر **تحت** الشريط السفلي، مع `content-bottom` في آخره، وتدرّج يذوب من الأرضية بارتفاع ١١٠ فوق الحافة السفلية (`transparent → rgba(244,239,230,0.7)`).
- **الشريط السفلي:** يطفو بإزاحة `nav-inset` من الجانبين و`nav-bottom` من الأسفل، بارتفاع `nav-height` — **ثابت دائماً بتسمياته، لا يتصغر مع التمرير**.
- **صف الإجراءات السفلي** في صفحة المكان وكمّل مشوارك: يطفو على بعد `action-bottom` من الأسفل وهامش ١٦، وفوقه تدرّج ذوبان من الأرضية.
- **إجراء رئيسي واحد بكل شاشة.**

## Elevation & Depth

العمق بثلاث طبقات، والأخف فوق الأثقل:

1. **المحتوى** (الأرضية، الصور، الخريطة).
2. **البطاقات:** ظل مزدوج ناعم — بطاقة المكان في v24: `0 10px 28px rgba(31,29,26,.09)` بحشوة داخلية `card-inset` وصورة بزاوية `card-photo` — بطاقة بيضاء: `0 1px 2px rgba(31,29,26,.05), 0 8px 24px rgba(31,29,26,.06)` · بطاقة صورة كبيرة: `0 22px 44px rgba(31,29,26,.2), 0 2px 6px rgba(31,29,26,.08)` · بنتو: `0 12px 28px rgba(31,29,26,.14)`.
3. **التحكم الزجاجي العائم** (الشريط، أزرار الأيقونات، البحث، الكبسولات فوق الخريطة) — انظر Glass Material.

- **الأوراق المنبثقة:** تغطي الشاشة بـ`scrim`، زواياها العلوية ٣٢، ظلها `0 -16px 40px rgba(20,18,30,.18)` ولمعة علوية `inset 0 1px 0 #FFFFFF`، ومقبض سحب ٣٦×٥ بلون `rgba(31,29,26,.16)`.
- **لا نضع زجاجاً فاتحاً فوق زجاج فاتح.**
- الحدود الفاصلة شعرة `hairline` فقط (بين صفوف القوائم، وبين أعمدة «قبل ما تطلع»).

## Shapes

- كل ما يُضغط ولا يحمل محتوى كبيراً = **كبسولة كاملة** (`full`): الأزرار، الكبسولات، المقطّع، المفتاح، الشارات، دبابيس الأسعار، البحث، الشريط السفلي.
- البطاقات: صورة كبيرة `card-large` · صفحة المكان `sheet-top` للورقة فوق الصورة · بطاقة «الأنسب» العامة `hero` · بنتو `bento` · بطاقة الشريط `card-rail` · بطاقة بيضاء `card` · صف زجاجي `row` · الصور المصغرة `thumb`.
- **قاعدة التداخل:** نصف قطر الحاوية = نصف قطر الداخل + الحشوة (مثال: صورة مصغرة ١٤ داخل بطاقة حشوتها ١٠ ← البطاقة ٢٤ تقريباً؛ نستخدم ٢٢ للشريط).
- الصور داخل البطاقات البيضاء لها إطار داخلي شعرة: `outline: 1px solid rgba(0,0,0,.08); outline-offset: -1px`.

## Glass Material

المادة الزجاجية واحدة لكل التطبيق، بنسختين: **فاتحة** فوق الأرضية والخريطة، و**فوق الصور**. تُطبَّق على: الشريط السفلي، فقاعة سهيل، أزرار الأيقونات، حقل البحث، كبسولات الخريطة، الشارات فوق الصور، كبسولة السعر، زر «كل الأماكن على الخريطة».

```css
/* الزجاج الفاتح */
.glass{position:relative;background-color:rgba(255,255,255,.5);
  background-image:linear-gradient(160deg,rgba(255,255,255,.8),rgba(255,255,255,0) 55%);
  -webkit-backdrop-filter:blur(14px) saturate(180%);backdrop-filter:blur(14px) saturate(180%);
  box-shadow:0 8px 24px rgba(31,29,26,.12),0 1px 3px rgba(31,29,26,.06),
    inset 0 1px 0 rgba(255,255,255,.85),inset 0 0 16px rgba(255,255,255,.25)}
/* الزجاج فوق الصور */
.glass-photo{position:relative;color:#FFFFFF;background-color:rgba(255,255,255,.16);
  background-image:linear-gradient(160deg,rgba(255,255,255,.42),rgba(255,255,255,0) 55%);
  -webkit-backdrop-filter:blur(10px) saturate(170%) brightness(1.08);
  backdrop-filter:blur(10px) saturate(170%) brightness(1.08);
  box-shadow:0 4px 14px rgba(0,0,0,.14),inset 0 1px 0 rgba(255,255,255,.55)}
/* حافة الضوء (تُضاف مع أي منهما) */
.rim::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.2px;
  background:conic-gradient(from 215deg,rgba(255,255,255,.95),rgba(255,255,255,0) 22%,
    rgba(20,18,30,.16) 50%,rgba(255,255,255,0) 78%,rgba(255,255,255,.95));
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
  mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);pointer-events:none}
```

- **العدسة (انكسار الضوء عند الحواف):** تحسين إضافي **لكروم فقط**. خرائط الإزاحة في `design/assets/lens-*.png` (شريط ٣٦٢×٦٦، فقاعة، زر ٤٠، زر ٥٠) تُستخدم داخل فلتر SVG: `feImage` + `feDisplacementMap` بمقياس ١٦–٢٤، ثم `backdrop-filter: blur(4px) saturate(180%) url(#lens…)`. تُفعَّل بإضافة كلاس `cr` على الجذر فقط عند `window.chrome`. **سفاري يعرض المادة الزجاجية كاملة بدون عدسة** — ويجب أن تبدو جميلة وحدها.
- **إمكانية الوصول:** مع `prefers-reduced-transparency: reduce` ترتفع العتامة إلى ٩٠٪ ويُلغى الضباب.

### Liquid Glass بمكتبة glisse (v25، مقترح بانتظار الاعتماد)
- **البناء يستعمل مكونات glisse الفعلية** لا زجاجاً يدوياً: `Glass` للأسطح (لوح البطاقة، شريط سهيل)، `Button` لكل الأزرار (`variant="filled"` للإجراء الأساسي فقط)، `SegmentedControl` لمختصر/موسّع، `Sheet` لسؤال زائر/مقيم. البروتوتايب: `design/prototype/src-v25/glass.html`.
- **الثيم عبر متغيرات glisse العامة فقط:** `--lg-fill:#1D1F42` (الكحلي) · `--lg-foreground:#1F1D1A` · `--lg-rim-shine:.9` · `--lg-glass-dispersion:.6`. الزوايا `round` (الافتراضي) لتبقى الأزرار كبسولية مثل iOS 26.
- **ما خلف الزجاج يُعلَّم بـ`data-glisse-backdrop`** (صورة المكان، صورة الـHero)، والصور same-origin أو بـ`crossOrigin="anonymous"`.
- **فوق الصور:** `Glass variant="clear"` مع `tint="rgba(24,18,12,.42)"` ونص أبيض بوزن ٥٠٠ فأعلى، لأن الزجاج الشفاف وحده لا يضمن وضوح النص فوق صورة مزدحمة.
- **RTL:** `SegmentedControl` في glisse يحسب موضع المؤشر من اليسار؛ يُلف بـ`<div dir="ltr">` وتُعكس الخيارات (موسّع ثم مختصر) ليظهر «مختصر» يميناً. يُبلَّغ كقيد للبناء.
- **الحركة:** glisse يتكفل بالضغط (تكبير وإضاءة تحت الإصبع) وتقليل الحركة/الشفافية؛ لا نضيف media queries لها.
- **الخطوط في الكود:** تُعرَّف بأسمائها الكاملة `"Thmanyah Sans"` و`"Thmanyah Serif Display"` (لا اختصارات).
- **الأرضية العاجية `#F4EFE6`** قرار هوية معتمد منذ v22 (امتداد لأرض الترحيب الدافئة)، لا لون افتراضي.

## Imagery

- **الصور حقيقية دائماً** من مكتبتنا المنتقاة (`data/images/<id>/<role>_{card,full}.webp`) بإسنادها `credit_ar` ورابط مصدرها؛ مفتاح Demo لا يرجّع صور قوقل. المكان بلا صورة مأذونة يظهر بحالة «صورة غير متوفرة» لا بصورة بديلة.
- **اختيار الغلاف بعناية:** الأجمل والأنسب — أجواء المكان أو أشهر طبق، إضاءة جيدة، بلا نصوص أو منيو كصورة رئيسية. هذه قاعدة بناء ملزمة.
- **المعالجة:** `filter: saturate(1.08) contrast(1.03)`.
- **الذوبان (البطاقات الكبيرة):** نسخة ثانية من نفس الصورة أسفل البطاقة: `blur(28px) saturate(1.35) brightness(.78)`، ارتفاع ٧٢٪، تمتد ٤٠ خارج الحواف، بقناع `linear-gradient(180deg, transparent 0%, #000 42%)` + ظلال `rgba(12,10,8,.22)` أعلى و`.32` أسفل + إطار داخلي `inset 0 0 0 1px rgba(255,255,255,.14)`. النص فوق الذوبان يُقرأ بلا كبسولات.
- **الضبابية المتدرجة (بطاقات أخرى):** نفس الفكرة بـ`blur(22px)` وقناع من ٥٠٪ إلى ٧٦٪.
- **صورة صفحة المكان:** بعرض الشاشة وارتفاع ٤٣٠، تعتيم علوي `rgba(16,12,8,.38)` لحماية أزرار الزجاج، وإسناد الصورة أسفلها «الصورة: …» بحجم ١٠ أبيض.

## Motion

- **النابض (للمواضع):** `cubic-bezier(.34,1.42,.55,1)` لمدة `.42–.5s` — مؤشر المقطّع، مؤشر الشريط السفلي. **المفتاح والمنزلق** بنابض iOS (`linear()` بارتداد خفيف) لمدة `.3s`.
- **الألوان والظهور:** `.2s ease`.
- **الضغط:** كل ما يُضغط ينكمش `scale(.97)` (`.96` للكبسولات) خلال `.18s cubic-bezier(.3,.7,.4,1)`. الزر الكحلي يضيء عند الضغط `filter: brightness(1.18)` — **لا يغمق أبداً**.
- **نجمة سهيل:** تتمايل ببطء `6s ease-in-out infinite` (إزاحة ١٫٥ ودوران من −٢ إلى ٣ درجات).
- **الخريطة:** المسار يتدفق `stroke-dashoffset` خلال `1.4s linear infinite`، ودبوس الوجهة التالية ينبض `2.4s`.
- **المفتاح:** المقبض يتمدد إلى ٤٤ عند الضغط ثم ينزلق.
- **الشرائط الأفقية:** `scroll-snap-type: x mandatory`.
- مع `prefers-reduced-motion: reduce` تتوقف كل الحركات والانتقالات.

## Iconography

- **أسلوب واحد:** خطي، زوايا وأطراف دائرية، `stroke-width` ١٫٧–١٫٩، `currentColor`. مقاسات: ٢٢ (الشريط) · ١٨ (أزرار ٤٠) · ٢٠ (أزرار ٥٠) · ١٦ (داخل الكبسولات والأزرار) · ١٤–١٢ (أسهم صغيرة).
- **قليلة ومقصودة:** لا أيقونات داخل الكبسولات النصية، ولا أيقونات زخرفية. الأيقونة إما زر بلا نص (مع `aria-label`) أو ترافق تبويب الشريط.
- **أيقونات معتمدة:** الرئيسية (بيت) · الخريطة (خريطة مطوية) · **خطاك (دبوس موقع بداخله علامة صح)** · ملفي (شخص) · بحث · رجوع (سهم يشير يميناً في RTL) · حفظ (علامة كتاب) · إرسال (سهم صاعد من صندوق) · منيو (ورقة بأسطر) · اتصال (سماعة) · فلترة (منزلقين) · دلّني (سهم ملاحة ممتلئ) · إغلاق (×).
- **نجمة سهيل** صورة لا أيقونة: `design/assets/suhail-star.png` (شفافة، الشكل ٠٧). مقاسات: ٣٨ في الفقاعة · ٢٢ في دائرة «مؤكد» · ١٨–٢٠ بجانب النص · ٣٠ على دبوس الخريطة. بظل `drop-shadow(0 3px 4px rgba(23,25,58,.32))` عند الفقاعة.

## Components

- **الزر الرئيسي (`button-primary`):** كحلي متدرج، نص أبيض في كل الحالات، أيقونة «دلّني» ١٨ قبل النص. واحد فقط بكل شاشة: «دلّنـي» · «دلّني على ريشيو» · «اعرض ٢٢ مكان».
- **الزر الأبيض فوق الصور (`button-cta-photo`):** «دلّني» داخل البطاقة الكبيرة، بجانبه **كبسولة السعر** زجاجية (`glass-photo` + `rim`، ارتفاع ٤٦، حشوة ١٦).
- **أزرار الأيقونات:** زجاجية دائماً بنفس المادة والحافة: ٤٠ (رأس الشاشات، فوق الصور) · ٥٠ (بجانب الزر الرئيسي) · ٣٢ (إغلاق الأوراق).
- **الكبسولات (`chip`):** نص فقط، المختارة كحلية بنص أبيض. فوق الخريطة تكون زجاجية. كبسولة بقائمة منسدلة تحمل سهماً صغيراً ١٢.
- **المقطّع (`segmented`):** مسار بصبغة كحلية خفيفة، ومؤشر أبيض ينزلق بنابض، والنص المختار كحلي Bold. نوع المكان: قهوة · مطاعم · حلا · فعاليات.
- **المفتاح (`switch`):** iOS 26: مسار ٦٣×٢٨، مقبض كبسولي أبيض ٣٨×٢٤ بظل `0 3px 8px rgba(0,0,0,.2), 0 1px 2px rgba(0,0,0,.16)`. في RTL: التشغيل = المقبض يساراً.
- **المنزلق (`slider`):** مسار ٦، الجزء المختار كحلي ويبدأ من اليمين (RTL)، مقبض كبسولي ٣٦×٢٤ بنفس ظل المفتاح.
- **الشريط السفلي (`tab-bar`):** زجاجي كبسولي بخمس خانات متساوية: الرئيسية · الخريطة · **سهيل (الوسط)** · خطاك · ملفي. مؤشر أبيض ٦٢ خلف التبويب النشط. التسميات `micro` ظاهرة دائماً.
- **فقاعة سهيل (`suhail-bubble`):** دائرة زجاج ٥٤ تبرز ١٨ فوق الشريط، بخلفية شعاعية لامعة (`radial-gradient` من أبيض ٩٥٪ عند ٣٢٪/٢٢٪)، ظل داخلي سفلي كحلي خفيف، لمعة بيضاوية ١٨×٨ أعلى اليسار، والنجمة ٣٨ تتمايل. تحتها «سهيل».
- **بطاقة المكان الكبيرة (`card-place-large`):** صورة تملأ البطاقة مع الذوبان. أعلى: شارة السبب («الأنسب لك» / «الأقرب لك» / «الأوفر») + دائرة «مؤكد» بالنجمة (فقط إذا كانت المعلومات مؤكدة). أسفل بالترتيب: نقاط الصور (الحالية ١٤×٤) · الاسم `title-card` · سطر وصف من المراجعات (١٣، أبيض ٨٦٪) · ثلاث شارات زجاجية (طبيعة · وقت الوصول · لين متى) · السعر + «دلّني». الشريط أفقي يُسحب، والبطاقة التالية تطل من الطرف.
- **بطاقة بيضاء (`card-surface`):** «قبل ما تطلع» (ثلاثة أعمدة بفواصل شعرة: لين متى + نقطة مفتوح · وقت الوصول + من وين · السعر + متوسط الشخص) و«وش يقولون الناس» (نقطة خضراء «يمدحون» · نقطة برتقالية «ينتقدون» · سطر الإفصاح «ملخص ذكي من … مراجعة في Google Maps · آخرها قبل …»).
- **بطاقة الشريط في الخريطة (`card-rail`):** بيضاء ٣٠٠، صورة ٧٦ بزوايا ١٦، الاسم `title-small`، سطر النوع والطبيعة والوقت، السعر Bold مع «لين متى».
- **بنتو «أبرز المدينة»:** شبكة عمودين، صفّين ١٥٠، فجوة ١٠: بطاقة كبيرة تمتد صفّين + بطاقتين صغيرتين. صورة كاملة، تعتيم سفلي، شارة زجاجية أعلى اليمين (جلسة خارجية · جديد · هادي)، الاسم بالسيرف (٢٠ للكبيرة، ١٦ للصغيرة).
- **دبوس السعر (`price-pin`):** كبسولة بيضاء ٢٨ برقم السعر، المختار كحلي ويكبر ١٫١٢. نقطة موقعي: دائرة كحلية ٧ بإطار أبيض وهالة.
- **دبابيس كمّل مشوارك:** صورة مربعة بإطار أبيض — المنجزة ٤٠ رمادية بعلامة صح كحلية · التالية ٦٤ بنجمة سهيل ٣٠ على الزاوية وذيل · البديل ٣٨. المسار كحلي ٥٫٥ بإطار أبيض ١١، والبديل رمادي منقّط.
- **الخط الزمني:** نقاط ٢٤ على خط عمودي ٢ يميناً: منجزة (كحلية بصح) · التالية (حلقة كحلية بنقطة، معها بطاقة صورة) · القادمة (حلقة منقطة) «وش بعد …؟ · جهّز مشواري كامل».
- **حقل البحث (`search-field`):** زجاجي كبسولي ٤٨: «ابحث عن مكان، أو اسأل سهيل».
- **ورقة الفلترة (`sheet`):** «ميزانيتك» (منزلق ٢٥–٥٠٠ ر.س، آخره «بدون حد»، القيمة يساراً بالكحلي، وتحته «اختياري. نعرض لك الأماكن اللي تناسب المبلغ.») · «توصل له خلال» (مقطّع بالسيارة/مشي + منزلق: سيارة ٥–٤٥ د، مشي ٥–٣٠ د) · «مسح» يظهر فقط عند وجود تغيير · «اعرض n مكان» (العدد يتحدث مباشرة).

## Screens & Navigation

| الشاشة | الإجراء الرئيسي | الوصول إليها |
|---|---|---|
| الرئيسية | اختيار مكان من البطاقات | التبويب الأول |
| الخريطة | تصفح الأماكن وفلترتها | التبويب الثاني · «كل الأماكن القريبة على الخريطة» |
| فلترة | «اعرض n مكان» | كبسولتا «ميزانيتك» و«وقت الوصول» في الخريطة |
| صفحة المكان | «دلّنـي» | أي بطاقة مكان |
| كمّل مشوارك | «دلّني على …» | بعد «دلّنـي» / بعد الزيارة |
| سهيل | محادثة | فقاعة الوسط من أي شاشة |

- **الرئيسية:** رأس (تحية متكيفة + زر الموقع ← نقطة الانطلاق: موقعي الحين / فندقي / مكان أختاره) · زر البحث · العنوان · المقطّع (نوع المكان) · بطاقات الخيارات الثلاث · «كل الأماكن القريبة على الخريطة · العدد» · «أبرز المدينة» (بنتو).
- **الخريطة:** بحث · كبسولات الفلترة (ميزانيتك ⌄ · وقت الوصول ⌄ · هادي · للمذاكرة · للعائلة · للأصحاب · جلسات خارجية) · دبابيس الأسعار · «n مكان قريب» · شريط بطاقات متزامن مع الدبوس المختار · إسناد Google.
- **صفحة المكان:** رجوع · حفظ (المحفوظات في ملفي) · أرسل لأصحابك (مشاركة الجهاز — أداة مساعدة) · الصورة + الإسناد + عدّاد الصور · الاسم + النوع والحي + «مؤكد» · قبل ما تطلع · ليش لك؟ · وش يقولون الناس · «دلّنـي» + المنيو (يظهر فقط إن توفر) + اتصال. **مراجعة R06b/R06c:** صف «اليوم» بساعات اليوم فقط وزر «الأسبوع» يوسّع الجدول (`aria-expanded`)؛ الهاتف نص فقط لأن الاتصال في الشريط السفلي؛ آراء الزوار في بطاقة واحدة مدمجة؛ «أماكن تشبهه» بسطر سبب حقيقي (`simReason`: وسم مشترك ← صرف أقل ← من نفس النوع).
- **الترحيب المتكيّف:** صباحاً «صباح الخير» + «وين فطورك اليوم؟» · عصراً «مساء الخير» + «وش طلعتك الحين؟» · ليلاً «مساء الخير» + «وين طلعتـك الليلة؟».

## Voice & Copy

- **النبرة:** خفيفة وواثقة، تبدأ بالنتيجة، جمل قصيرة مرتبة بلهجة بيضاء — لا عامية ثقيلة ولا فصحى رسمية.
- **كل زر يقول وش بيصير بالضبط:** «دلّنـي» · «اعرض ٢٢ مكان» · «جهّز مشواري كامل» · «أرسل المكان لأصحابك».
- **السطر تحت الاسم يقول ليش هذا المكان هنا** ومن كلام الناس: «يمدحون فطوره وهدوءه الصبح» · «أقرب مكان مفتوح لك الحين» · «قهوة مختصة بأقل سعر حولك».
- **أول استخدام:** لا نفترض أننا نعرف ذوق المستخدم؛ «ليش لك؟» يعتمد على المراجعات حتى يتعلم سهيل منه.
- **الحالات:** رفض الموقع «ما أعرف وينك الحين. اختر حيّك أو فندقك وأدلّك من هناك» · لا نتائج «ما لقيت شي يناسب ميزانيتك قريب منك. أوسّع البحث شوي؟» · قرب الإغلاق «يقفل بعد ٢٠ دقيقة، وهذا بديل قريب مفتوح لين ١ الليل» · تقديري «تقديري من آراء الزوار».

## Do's and Don'ts

- Do: إجراء رئيسي واحد بكل شاشة، كحلي.
- Do: الذهبي داخل نجمة سهيل فقط.
- Do: كل أزرار الأيقونات زجاجية بنفس المادة والحافة والحركة في كل الشاشات.
- Do: اختبر كل شاشة على سفاري الآيفون أولاً؛ العدسة تحسين لكروم فقط.
- Do: ادرس كل عنصر قبل إضافته (السيناريو، الوظيفة، وين يودّي) واختر الأبسط.
- Don't: الأسود في الأزرار، ولا أي حالة تغمّق الزر الكحلي عند الضغط.
- Don't: تكرار نفس التحكم في مكانين (مثل شريطين للاختيار فوق بعض، أو نفس الفلاتر في الرئيسية والخريطة).
- Don't: إخفاء تسميات الشريط السفلي أو تصغيره مع التمرير.
- Don't: أيقونات داخل الكبسولات النصية أو أيقونات زخرفية.
- Don't: فلاتر خارج النطاق («مع مين»، «متى بتطلع»، ميزانية للطلعة/عدد أشخاص) — الميزانية مبلغ واحد اختياري.
- Don't: الفطور كنوع مكان؛ هو وقت يرتّب النتائج تلقائياً.
- Don't: كبسولات فاتحة للنص فوق الصور؛ النص يقرأ على طبقة الذوبان.

## بطاقات v2 — توكنز ومكونات (2026-12-04) — **مقترحة، بانتظار الاعتماد**
معاينة في `design/prototype/src-v25/cards-v2-preview.html`؛ لا تُنقل إلى `app.html` قبل اعتماد المستخدم. المرجع: `docs/briefs/cards-v2-research-and-report.md`. القيم في `:root` داخل صفحة المعاينة.
- **مسافات:** `--gut:20px` حافة الشاشة · `--gap-card:12px` بين البطاقات · `--sp-in:10px` داخل العنصر · `--sp-grp:16px` بين المجموعات · `--sp-sec:26px` بين الأقسام.
- **زوايا متداخلة:** `--r-card:26px` · `--pad-card:6px` · `--r-media: calc(r-card − pad-card) = 20px` (الصورة داخل البطاقة تتبع الحشو).
- **مادة فاتحة (سطح محتوى):** `--mat-light` تدرج أبيض ‎.97→.86 + `--rim` لمعة حافة علوية وخط شعرة ‎.08 + `--lift` ظل محايد منخفض. لا حدود سميكة ولا ظلال داكنة.
- **زجاج تفاعلي:** glisse فقط للأزرار والتحكم (دلّني، حفظ، رجوع، اتصال/منيو، «التفاصيل»، مفتاح مختصر/موسّع `SegmentedControl` بحجم lg). المحتوى لا يُزجَّج. الزر الأساسي وحده ملوّن.
- **الزجاج فاتح دائمًا (قاعدة معتمدة 2026-12-05):** لا تعبئة كحلية أو رمادية لأي عنصر زجاجي. فوق المحتوى الفاتح: `regular` بصبغة بيضاء ‎.55–.92 ونص كحلي/داكن (الإجراء الأساسي «دلّني» = أنصع زجاج ‎.9 بنص كحلي عريض). فوق الصور (الحفظ، «دلّني» في البطاقة، «التفاصيل» في B، رجوع صفحة المكان): `regular` بصبغة بيضاء ‎.72 وأيقونات/نص داكن. جرّبنا `clear` بنص أبيض فقيس ١٫٥–١٫٩ فوق الصور الفاتحة (يسقط AA)، والمصقول الفاتح يُقرأ فوق أي صورة (٥٫٥–٨٫٧). مع `prefers-contrast:more` أو `prefers-reduced-transparency` يصير ‎.94. `--lg-fill` فاتح، ومسار مفتاح glisse المقطّع `.lg-tab-bar-glass{--lg-glass:rgba(255,255,255,.8)}`.
- **خلفية «عاجي v2» (مقترحة، غير معتمدة):** الأساس `#F4EFE6` كما هو، فوقه ضوء دافئ من الأعلى `radial-gradient(… rgba(255,251,244,.95) …)` وتعمّق خفيف للأسفل حتى `#EFE8DC`، وظلّ دافئ أسفل البداية `rgba(226,210,186,.42)`. يُفعَّل بـ `?ivory=2` أو مفتاح «الخلفية» في المعاينة.
- **مادة البطاقة v2 (R04، مقترحة):** غلاف خارجي `.shell` = سطح فاتح شبه معتم (#F7F4EF) ملوّن بصورة البطاقة نفسها (`.amb`: الصورة ممددة ومضبّبة `blur(26px) saturate(1.5)` بشفافية ‎.5 تحت تدرج أبيض ‎.52→.78، أسلوب Apple «background extension»). البطاقة الداخلية `.inner` = أبيض ‎.74 مع لمعة حافة، بزاوية `r-card − pad-card`. لا طبقة زجاج شفافة فوق طبقة شفافة: الغلاف شبه معتم.
- **نموذج B:** طبقة `backdrop-filter: blur(16px) saturate(1.2)` واحدة لكل بطاقة، قناعها يكتمل عند ٢٢٪، وتعتيم ‎0→.6 (عند ٢٤٪)→.74 (ارتفاع ١٩٦px). الحقائق على لوحة داخلية بيضاء ‎.14. زر «التفاصيل» زجاج فاتح مصقول ‎.72 بنص داكن (٧٫٨).
- **التباين المقيس (WebKit، بكسلات الخلفية الفعلية، النسبة المئوية الخامسة):** A ‏5.2–15.8 · B العنوان 6.0 والحقائق 4.9–5.1 · الرئيسية 5.1–6.9. حدّ AA ‏4.5 للنص العادي.
- **تفضيلات النظام:** `prefers-reduced-transparency` يخفي الصورة الملوِّنة ويلغي الضباب ويقوّي التعتيم؛ `prefers-contrast:more` يضيف حدًّا ‎.5 ويعتّم النص الثانوي؛ حركة التركيز `view()` اختيارية تحت `prefers-reduced-motion:no-preference`.
- **النص المكبّر ٢٠٠٪:** الخانات تلتف بأعمدة `minmax(min(100%,6.2em),1fr)` والعناوين تلتف بدل القص (صفر عنصر مقصوص من ٤١ على ٣٩٣ و٣٦٠).
- **بطاقة التصنيف `.wc`:** التسمية الأولى «قهـوة وحلا» (لا «حلـا»: الكشيدة قبل الألف تكسر ربط «لا»). النص في المجرى بحشو `--wc-pad-inline:14px` و`--wc-pad-bottom:10px`، `line-height:1.6`، والبطاقة `min-width:138px` تتمدد مع الكلمة. ممنوع تصغير الخط أو حذف الكشيدة لإصلاح القص.
- **صف الحقائق `.info`:** ثلاث خانات بنفس الترتيب في كل مكان: الوصول (≈ تقديري) · الصرف للشخص تقريبًا (أو «الصرف غير متوفر») · الدوام (مفتوح/مغلق من الساعات المنشورة، أو «غير مؤكد»). قيمة ‎15px عريضة فوق وصف ‎12px، فواصل شعرة. الحالة بنقطة + نص (لا لون وحده): `status-open` ممتلئة، `critique` حلقة للمغلق، حلقة رمادية لغير المؤكد.
- **بطاقة الرئيسية `.hc`:** صورة 16:11 · الاسم والنوع·الحي على التدرج · «دلّني» زجاجي بمنطقة لمس منفصلة · الجسم كله يفتح التفاصيل.
- **القائمة:** مفتاح مقطّع واحد مختصر/موسّع (مؤشر ينزلق بـ translate) يحفظ موضع البطاقة العلوية · فرز الأقرب/الأوفر · A Light Layered و B Immersive Glass للمقارنة (لم يُعتمد أحدهما).
- **صفحة المكان:** الحالة ← الاسم ← النبذة ← الحقائق ← يناسب مين ← اسأل سهيل المدمج ← وش يقول الزوار (مع المصدر) ← تفاصيل وروابط بأيقونات ← أماكن تشبهه · شريط سفلي: «دلّني» + اتصال/منيو عند توفرهما فقط.
- **الحركة:** CSS أصلي: snap + تركيز `view()` ‎.95→1، ضغط ‎.97–.985، توسيع `grid-template-rows`، منحنى `--spring`؛ كله يتوقف مع `prefers-reduced-motion`.
