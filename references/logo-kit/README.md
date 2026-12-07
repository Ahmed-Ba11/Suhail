# حزمة شعار سهيل (Suhail Logo Kit)

## محتويات الحزمة
1. **`01_Transparent_Logos/`** — الشعار الكامل بالكشيدة مفرّغ الخلفية بدقة فائقة (`2303×960`) بصيغتي `PNG` و`WebP`:
   - `suhail_logo_kashida_navy_transparent` (للخلفيات العاجية والفاتحة).
   - `suhail_logo_kashida_ivory_transparent` (للخلفيات الكحلية وشاشات الترحيب الداكنة).
2. **`02_Star_Asset_and_Font/`** — الأصول المفصولة للاستخدام البرمجي الخفيف:
   - `suhail_star_pure_clean.webp` / `.png` (النجمة ثلاثية الأبعاد مفرّغة بدون أي ظل).
   - `thmanyahserifdisplay-Bold.woff2` (خط ثمانية الأصلي للويب).
3. **`03_Code_Web_Animation/`** — الأكواد الجاهزة للشعار المتحرك:
   - `suhail_logo_animated.html` (ملف HTML مستقل يعمل مباشرة في المتصفح للمعاينة).
   - `SuhailLogo.jsx` و`SuhailLogo.css` (مكوّن React/Next.js جاهز للدمج في تطبيق الويب).

## خطوات الدمج السريع في مشروع الويب
1. انسخ `thmanyahserifdisplay-Bold.woff2` إلى `/public/fonts/`.
2. انسخ `suhail_star_pure_clean.webp` إلى `/public/images/`.
3. استورد `SuhailLogo.jsx` واستخدمه مباشرة:
   - `<SuhailLogo variant="ivory" />` فوق الشاشات الترحيبية الداكنة.
   - `<SuhailLogo variant="navy" />` فوق الخلفيات العاجية الفاتحة.
