import type { CATEGORIES, CITY_IDS } from "./raw-schema";

export type CityId = (typeof CITY_IDS)[number];
export type Category = (typeof CATEGORIES)[number];

/** How a cost may be shown (V2 §6). `null` numbers are never shown. */
export type SpendView =
  | { mode: "range"; low: number; high: number | null; qualifierAr: string; comparable: boolean; archived: boolean; sourceIds: string[]; kind?: string }
  | { mode: "ticket"; fromSar: number | null; qualifierAr: string; archived: boolean; sourceIds: string[]; kind?: string }
  | { mode: "variable"; textAr: string; sourceIds: string[] }
  | { mode: "uncertain"; textAr: "التكلفة غير مؤكدة"; sourceIds: string[] };

/** «وش يقولون الناس؟» (V2 §5). */
export type ReviewView =
  | { mode: "shown"; limited: boolean; positives: ReviewPoint[]; negatives: ReviewPoint[] }
  | { mode: "hidden"; reason: "not_available" | "archived_or_unverified" };

export interface ReviewPoint { textAr: string; sourceIds: string[] }

export type EventStatus = "upcoming" | "ongoing" | "ended" | "permanent" | "unconfirmed";

export interface EventInfo {
  startDate: string | null; // YYYY-MM-DD
  endDate: string | null;
  dateNoteAr: string | null;
  ticketUrl: string | null;
  bookingUrl: string | null;
  /** Status declared in the file; the effective status is computed against "today". */
  declared: string | null;
  dateConflict: boolean;
}

export interface Photo {
  id: string;
  role: "cover" | "exterior" | "detail";
  card: string; // public path, e.g. /places/<id>/cover_card.webp
  full: string;
  creditAr: string;
  sourcePageUrl: string | null;
  width: number | null;
  height: number | null;
}

export interface Source { id: string; url: string; type: string | null; usageStatus: string | null; checkedAt: string | null }

export interface QA { questionAr: string; answerAr: string; status: string; sourceIds: string[] }

export interface Place {
  id: string;
  googlePlaceId: string | null;
  city: CityId;
  /** The real municipality (e.g. «الدرعية») — kept even though it is grouped under Greater Riyadh. */
  actualCityAr: string;
  category: Category;
  subcategories: string[];
  /** Named dishes/items from our own review of the menu (names only, no prices). */
  menuItems: string[];
  nameAr: string;
  nameEn: string | null;
  branchAddressAr: string | null;
  cardDescriptionAr: string;
  overviewAr: string;
  officialWebsite: string | null;
  menuUrl: string | null;
  bookingUrl: string | null;
  navigationUrl: string | null;
  /** File fallbacks, used only when Google returns nothing live; shown as «غير مؤكد». */
  fallback: { openingHoursAr: string | null; phone: string | null };
  amenities: Record<string, "yes" | "no" | "unknown">;
  spend: SpendView;
  reviews: ReviewView;
  audience: { audienceAr: string; reasonAr: string; sourceIds: string[] }[];
  qa: QA[];
  event: EventInfo | null;
  photos: Photo[];
  sources: Source[];
}

export interface Similarity { a: string; b: string; noteAr: string; approved: boolean }
