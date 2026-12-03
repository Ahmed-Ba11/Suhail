/** Domain model → Supabase rows (pure; used by scripts/import-places.ts and its test). */
import type { Place, Similarity } from "./types";

export const placeRow = (p: Place) => ({
  id: p.id,
  google_place_id: p.googlePlaceId,
  city_id: p.city,
  actual_city_ar: p.actualCityAr,
  category: p.category,
  name_ar: p.nameAr,
  name_en: p.nameEn,
  card_description_ar: p.cardDescriptionAr,
  overview_ar: p.overviewAr,
  official_website: p.officialWebsite,
  menu_url: p.menuUrl,
  booking_url: p.bookingUrl,
  spend: p.spend,
  reviews: p.reviews,
  audience: p.audience,
  qa: p.qa,
  event: p.event,
  photos: p.photos,
  sources: p.sources,
  amenities: p.amenities,
  status: "published" as const,
});

export const similarityRow = (s: Similarity) => ({ place_a: s.a, place_b: s.b, note_ar: s.noteAr, approved: s.approved });
