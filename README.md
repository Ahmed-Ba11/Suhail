# سهيل

رفيق مشوار ذكي يدلّ السائح الداخلي على كافيهات ومطاعم وفعاليات المدن السعودية، ويكمّل معه مشواره. تطبيق ويب للجوال، مشروع فردي في هاكاثون نمكّن للذكاء الاصطناعي 2026.

## هيكل المجلدات

| المسار | المحتوى |
|---|---|
| `memory/` | ذاكرة المشروع: التقدم، القرارات، البحث، السيناريوهات |
| `card/` | بطاقة المشكلة |
| `brief/` | بريف الـ MVP |
| `prd/` | وثيقة المنتج |
| `content/` | نصوص المنتج (الخصوصية) |
| `design/` | الشاشات والبروتوتايب وتجارب التصميم |
| `tools/` | سكربتات البناء |
| `references/` | ملاحظات المراجع |
| `DESIGN.md` | نظام التصميم المعتمد |

## المخرجات المنشورة

| المخرج | الرابط | المصدر |
|---|---|---|
| بطاقة المشكلة | https://claude.ai/artifact/GxFcj8Fa8Z2Vwydnr93y7V | `card/card.template.html` |
| بريف الـ MVP | https://claude.ai/artifact/5dt2DCakJ44M4MmHFV34xK | `brief/brief.template.html` |
| وثيقة المنتج | https://claude.ai/artifact/7PTr1wFNnzRr2kJtYvw61M | `prd/prd.template.html` |
| الشاشات الأساسية | https://claude.ai/artifact/KKgfmEEdY7zx7RXXbnjx4U | `design/screens/` |
| البروتوتايب التفاعلي | https://claude.ai/artifact/Sk53QWPXuDg1WkCTj8sqhi | `design/prototype/_local.html` |
| أفكار المقدمة | https://claude.ai/artifact/WQZQ24Xca3BrPyDMXSWYNH | `design/intro-ideas/src.html` |
| ملف فيجما | https://www.figma.com/design/ytBTQydxJ8d477exJuR6HG | |

بعض الروابط خاصة ولا تفتح إلا لصاحبها. التفاصيل في `memory/06-deliverables.md`.

## ما ليس في المستودع

المستودع عام، فاستُثني منه ما يملكه آخرون أو يقيّده ترخيص: خطوط ثمانية (`assets/fonts/` وكل ملفات الخطوط)، وملفات HTML المبنية التي تحوي الخط مدمجاً، وصور الأماكن وصور المراجع، والمهارات الخارجية. هذه تبقى محلية، ولذلك تظهر المعاينة من نسخة المستودع بخط بديل وبلا صور.

لبناء البطاقة والبريف والوثيقة بعد وضع خطوط ثمانية في `assets/fonts/`:

```bash
bash tools/embed-fonts.sh prd/prd.template.html prd/prd.html
```
