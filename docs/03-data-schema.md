# ٣. مخطط البيانات — سهيل v1

> PostgreSQL (Supabase) · كل جدول عليه RLS · الحالة: **مسودة للاعتماد** (2026-12-03).
> **تحديث 2026-12-03:** مفتاح Demo لا يرجّع مراجعات ولا صور؛ ملخصات الآراء والصور **بياناتنا** من مصادر الويب العامة والرسمية بصياغتنا وإسنادها.
> **قاعدة قوقل:** لا عمود يحمل اسم قوقل أو عنوانه أو مراجعاته أو صوره أو دوامه أو تقييمه أو سعره. حقولنا التحريرية تُكتب من مصادر **غير قوقل** وبصياغتنا، مع مصدر وتاريخ تحقق.

> **⚠️ تحديث 2026-12-03 (يتقدّم على ما يخالفه أدناه):** المصدر المعتمد صار `data/places/suhail-places.json` (V2، ٦٨ مكاناً، معرّف ثابت `id` + `google_place_id`). الجدول الفعلي هو `places` في `supabase/migrations/20261203000000_init.sql`، وأعمدته ناتجة من طبقة التحويل `src/lib/data/transform.ts` (قواعد البرومت V2): `spend` (SpendView) · `reviews` (ReviewView، بلا الملاحظات المؤرشفة) · `audience` · `qa` (`qa_ready_v2` بلا المواضيع المحظورة) · `event` (الحالة تُحسب وقت القراءة) · `photos` (`/places/<id>/<role>_{card,full}.webp` بإسنادها) · `sources`. التصنيفات: `restaurant · cafe · event · shopping · tourism`. لا إحداثيات مخزنة: الموقع من قوقل حياً. `similarity_candidates` جدول مستقل. الواجهة تقرأ من الخادم (الملف المحزوم)؛ Supabase للاستيراد والتأكيدات والقياس المجهول. الجداول القديمة أدناه (`curated_places`، `places_geo_cache`، `rate_buckets`) **ملغاة** للـMVP.

## ١. الجداول

### `cities` (عام، قراءة)
| العمود | النوع | ملاحظات |
|---|---|---|
| id | text PK | `riyadh` · `jeddah` · `makkah` |
| name_ar | text | |
| bounds | jsonb | مضلع مبسّط لتحديد المدينة على الجهاز (بياناتنا) |

### `neighborhoods` (عام)
| id uuid PK | city_id → cities | name_ar text | name_norm text (مطبَّع للبحث) | center_lat/center_lng numeric(7,4) (مركز تقريبي من مصادر مفتوحة، ليس من قوقل) |

### `curated_places` (عام للصفوف `status='published'`) — **قلب البيانات**
| العمود | النوع | الوصف |
|---|---|---|
| place_id | text PK | معرّف قوقل (مسموح تخزينه بلا حد) |
| city_id | text → cities | |
| category | text | `coffee` · `sweets` · `restaurant` · `breakfast` · `shopping` · `landmark` · `culture` |
| label_ar | text | **اسمنا التحريري** للمكان كما يُعرف (من موقعه الرسمي/حساباته)، يُستعمل للبحث والوكيل؛ العرض يستعمل displayName الحي |
| district_ar | text | الحي كما يذكره المصدر الرسمي |
| highlights | text[] | أبرز الأصناف (≤ 5)، مثل «لاتيه بالهيل» |
| signature_ar | text | بماذا يتميز (جملة واحدة ≤ 140 حرفاً) |
| vibes | text[] | من قائمة مغلقة: `quiet` · `study` · `family` · `friends` · `outdoor` · `date` · `work` · `late_night` · `view` · `heritage` |
| vibe_notes_ar | text | وصف الأجواء التفصيلي (جلسات، إضاءة، إزعاج، إنترنت…) ≤ 300 حرف |
| editorial_ar | text | وصف تحريري يساعد سهيل يرشّح (≤ 600 حرف) |
| price_min / price_max | int | ر.س للشخص من المنيو الرسمي/مصدر حديث |
| price_basis | text | `official_menu` · `web_menu` · `article` · `estimate` |
| menu_url | text | رابط المنيو الرسمي/الموثوق |
| menu_checked_at | date | |
| reservation | text | `none` · `walk_in` · `official_link` · `phone` · `app` |
| reservation_url | text | رابط رسمي فقط |
| official_url | text | الموقع أو الحساب الرسمي |
| social | jsonb | `{instagram, x, tiktok}` روابط الحسابات الرسمية فقط |
| is_new | bool | افتُتح خلال آخر ~3 شهور |
| opened_on | date | تاريخ الافتتاح بمصدر (فارغ إن لم يُؤكد) |
| opened_source_url | text | رابط إعلان الافتتاح/الخبر |
| hidden_gem | bool | مكان مميز غير مشهور |
| best_time_ar | text | «أهدى بعد 9:30» — تقديري بمصدر |
| confidence | text | `confirmed` (مصدران مستقلان أو مصدر رسمي) · `likely` (مصدر واحد موثوق) · `uncertain` (يحتاج مراجعة) |
| praise_ar | text[] | وش يمدحون (≤ 4 نقاط بصياغتنا) من مصادر الويب العامة |
| critique_ar | text[] | وش ينتقدون (≤ 3 نقاط بصياغتنا) |
| reviews_as_of | date | أحدث تاريخ للمصادر التي بُني عليها الملخص |
| photos | jsonb | `[{url, source: official|wikimedia|unsplash, credit, credit_url, license, is_cover}]` — ليست صور قوقل |
| sources | jsonb | `[{url, type: official|news|article|menu|social|visitsaudi, title, published_at, accessed_at}]` |
| verified_at | timestamptz | آخر تحقق كامل |
| needs_review | bool | للمراجعة البشرية |
| status | text | `draft` · `published` · `retired` |
| embedding | vector(768) | تضمين `editorial_ar + vibes + highlights` (نصنا فقط) لشبيه مكانك |
| created_at / updated_at | timestamptz | |

قيود: `CHECK (price_min <= price_max)`، `CHECK (cardinality(vibes) between 1 and 5)`، `CHECK (status <> 'published' OR confidence <> 'uncertain')`، فهرس `(city_id, category, status)`، فهرس ivfflat على embedding.

### `places_geo_cache` (خادم فقط) — إحداثيات قوقل المسموحة 30 يوماً
| place_id text PK → curated_places | lat/lng double | fetched_at timestamptz | expires_at = fetched_at + 29 يوماً |
مهمة مجدولة (pg_cron يومياً): حذف المنتهي؛ الخادم يعيد الجلب عند الحاجة.

### `events` (عام للمنشور)
| id uuid | city_id | title_ar | venue_place_id (اختياري) | venue_label_ar | starts_on/ends_on date | time_note_ar | category | official_url | source_url | source_type (`visitsaudi`/`official`/`news`) | verified_at | status |

### `price_confirmations` (خادم فقط، مجهول)
| id bigserial | place_id | amount_bucket smallint (شريحة 10 ر.س) | matched bool («مثل ما قلت») | created_on date (يوم فقط، بلا وقت) |
عرض مجمّع `place_price_stats` (عام): `place_id, p25, p75, n` حين `n ≥ 3` فقط.

### `usage_events` (خادم فقط، مجهول)
| id bigserial | session_rand uuid (يتغير كل فتح) | city_id | kind (`open`,`pick`,`go`,`continue`,`confirm`) | sec_since_open int | created_on date |

### `rate_buckets` (خادم فقط)
| key text (SHA-256 بملح يومي) | route text | window_start timestamptz | count int | — يُمسح كل 24 ساعة.

### بيانات الجهاز (IndexedDB، لا تصل الخادم — لا حسابات)
`saved` (place_ids محفوظة) · 
`profile` (المدينة، زائر/من أهلها، الحي/الفندق كنص، الميزانية) · `trips` (مدينة، أيام، ميزانية) · `visits` (place_id، وقت دلّني، المبلغ، ذهب/لا، إعجاب) · `last_feed` (≤ 24 ساعة).
> اسم الفندق/الحي نص على الجهاز فقط؛ نقطة الانطلاق تُرسل مقرّبة ولا تُخزّن.

## ٢. سياسات RLS
```sql
alter table curated_places enable row level security;
create policy read_published on curated_places for select to anon, authenticated using (status = 'published');
-- events, cities, neighborhoods: نفس النمط
-- price_confirmations, usage_events, rate_buckets, places_geo_cache: لا سياسات لـ anon (رفض افتراضي)؛ الكتابة بـ service_role من الخادم فقط
```
عمود `embedding` و`needs_review` و`sources` الداخلية تُستبعد من عرض عام `v_curated_public` (الواجهة تقرأ العرض لا الجدول).

## ٣. صيغة ملف الاستخراج (مدخل الجلسة التالية)
`data/places/{city}.json` — مصفوفة كائنات بنفس أعمدة `curated_places` (عدا embedding والطوابع)، تُستورد بسكربت `scripts/import-places.ts` بعد التحقق بمخطط Zod مشترك `lib/schema/curated-place.ts`. انظر `docs/04-data-pipeline.md`.
