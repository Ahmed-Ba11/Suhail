import type { Place } from "@/lib/data/types";

export function mkPlace(o: Partial<Place> & { id: string }): Place {
  return {
    googlePlaceId: `g_${o.id}`, city: "riyadh", actualCityAr: "الرياض", category: "cafe", subcategories: [], menuItems: [],
    nameAr: o.id, nameEn: null, branchAddressAr: null, cardDescriptionAr: "", overviewAr: "", officialWebsite: null,
    menuUrl: null, bookingUrl: null, navigationUrl: null, fallback: { openingHoursAr: null, phone: null }, amenities: {},
    spend: { mode: "uncertain", textAr: "التكلفة غير مؤكدة", sourceIds: [] },
    reviews: { mode: "hidden", reason: "not_available" }, audience: [], qa: [], event: null, photos: [], sources: [],
    ...o,
  };
}
