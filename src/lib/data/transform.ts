/**
 * Raw V2 record → app domain model. Every rule here mirrors
 * data/places/Suhail-All-Cities-Data-Agent-Prompt-V2.md (section noted per function).
 * Nothing is invented: missing values stay null and are hidden or shown as «غير مؤكد».
 */
import type { RawPlace, RawReviewSummary, RawSpend } from "./raw-schema";
import type { EventInfo, EventStatus, Place, QA, ReviewView, SpendView } from "./types";

const ARCHIVED_KINDS = new Set(["archived_basket", "archived_estimate", "archived_food_only"]);
const HIDDEN_KINDS = new Set(["branch_uncertain", "unknown", "conflicting"]);
const TICKET_KINDS = new Set(["ticket_price", "ticket_indicative", "ticket_official"]);

const QUALIFIER_AR: Record<string, string> = {
  estimated_basket: "تقديري، من أسعار المنيو",
  food_only_basket: "تقديري للأكل فقط، بدون مشروبات",
  guide_estimate: "نطاق إرشادي من دليل، وليس متوسط الزوار",
  reported_visit: "تجربة زائر واحد، وليست نطاقاً معتاداً",
  archived_basket: "تقديري من منيو قديم، لم يُعَد التحقق منه",
  archived_estimate: "تقدير قديم، لم يُعَد التحقق منه",
  archived_food_only: "تقدير قديم للأكل فقط، لم يُعَد التحقق منه",
  ticket_price: "سعر تذكرة سابق، تأكد منه قبل الحجز",
  ticket_indicative: "سعر تذكرة إرشادي",
  ticket_official: "سعر التذكرة الرسمي",
};

/** V2 §6 — cost display. */
export function toSpendView(s: RawSpend): SpendView {
  const sourceIds = s.source_ids ?? [];
  if (s.display_policy === "hide_numeric_pending_verification" || HIDDEN_KINDS.has(s.kind)) {
    return { mode: "uncertain", textAr: "التكلفة غير مؤكدة", sourceIds };
  }
  if (s.kind === "variable_visit_cost") {
    return { mode: "variable", textAr: "الصرف يعتمد على مشترياتك والأنشطة اللي تختارها", sourceIds };
  }
  const archived = ARCHIVED_KINDS.has(s.kind) || s.display_policy === "show_only_as_archived_ticket_not_current";
  if (TICKET_KINDS.has(s.kind)) {
    const fromSar = s.low_sar ?? s.representative_sar ?? null;
    if (fromSar === null) return { mode: "uncertain", textAr: "التكلفة غير مؤكدة", sourceIds };
    return { mode: "ticket", fromSar, qualifierAr: QUALIFIER_AR[s.kind] ?? "سعر تذكرة", archived, sourceIds, kind: s.kind };
  }
  if (s.low_sar === null || s.low_sar === undefined) {
    return { mode: "uncertain", textAr: "التكلفة غير مؤكدة", sourceIds };
  }
  return {
    mode: "range",
    low: s.low_sar,
    high: s.kind === "reported_visit" ? null : (s.high_sar ?? null),
    qualifierAr: QUALIFIER_AR[s.kind] ?? "تقديري",
    comparable: s.comparable_full_visit === true && !archived,
    archived,
    sourceIds,
    kind: s.kind,
  };
}

/** V2 §5 — «وش يقولون الناس؟». Archived/unverified observations never reach the public UI. */
export function toReviewView(r: RawReviewSummary): ReviewView {
  if (r.status === "not_available") return { mode: "hidden", reason: "not_available" };
  if (r.status === "archived_or_unverified") return { mode: "hidden", reason: "archived_or_unverified" };
  const points = (texts: string[], ev: { text_ar: string; source_ids: string[] }[]) =>
    texts.map((t, i) => ({ textAr: t, sourceIds: (ev.find((e) => e.text_ar === t) ?? ev[i])?.source_ids ?? [] }));
  const positives = points(r.positives, r.positive_evidence);
  const negatives = points(r.negatives, r.negative_evidence);
  if (positives.length === 0 && negatives.length === 0) return { mode: "hidden", reason: "not_available" };
  return { mode: "shown", limited: r.status === "limited_evidence", positives, negatives };
}

const BLOCKED_QA = /عيد الميلاد|ميلاد|كحول|خمور/;

/** V2 §8 «اسألني عن المكان»: qa_ready_v2 only; banned topics dropped. */
export function toQA(items: RawPlace["qa_ready_v2"]): QA[] {
  return items
    .filter((q) => !BLOCKED_QA.test(q.question_ar) && !BLOCKED_QA.test(q.answer_ar))
    .map((q) => ({ questionAr: q.question_ar, answerAr: q.answer_ar, status: q.status, sourceIds: q.source_ids }));
}

const s = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
/** Only strict ISO dates may be compared as strings; anything else is unknown. */
const isoDate = (v: unknown): string | null => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

export function toEventInfo(ed: Record<string, unknown> | null | undefined): EventInfo | null {
  if (!ed) return null;
  const candidates = Array.isArray(ed.date_candidates) ? ed.date_candidates : [];
  return {
    startDate: isoDate(ed.start_date) ?? isoDate(ed.start),
    endDate: isoDate(ed.end_date) ?? isoDate(ed.end),
    dateNoteAr: s(ed.date_note) ?? s(ed.price_note),
    ticketUrl: s(ed.ticket_or_event_url) ?? s(ed.official_page_url),
    bookingUrl: s(ed.booking_url) ?? s(ed.registration_url),
    declared: s(ed.publication_status) ?? s(ed.status),
    dateConflict: ed.publication_status === "conflicting" || candidates.length > 1,
  };
}

/**
 * Effective event status against today's date in Asia/Riyadh (YYYY-MM-DD).
 * Never shows an ended event as available; unconfirmed dates are not guessed.
 */
export function eventStatus(e: EventInfo, todayIso: string): EventStatus {
  if (e.declared === "ongoing_permanent_experience") return "permanent";
  if (e.dateConflict) return "unconfirmed";
  if (e.endDate && e.endDate < todayIso) return "ended";
  if (e.startDate && e.startDate > todayIso) return "upcoming";
  if (e.startDate && e.startDate <= todayIso) return "ongoing";
  if (!e.startDate && e.endDate && e.endDate >= todayIso) return "ongoing";
  if (e.declared?.startsWith("ongoing")) return "ongoing";
  return "unconfirmed";
}

/** Amenity values in the file are evidence labels; anything confirmed counts as "yes". */
const AMENITY = (v: string | null): "yes" | "no" | "unknown" => {
  if (!v || v === "unknown") return "unknown";
  if (v === "no" || v === "false") return "no";
  return v === "yes" || v === "true" || /confirmed|verified|evidence/.test(v) ? "yes" : "unknown";
};

/** data/images/<id>/x.webp → /places/<id>/x.webp (served from public/places). */
export const toPublicImagePath = (p: string) => p.replace(/^data\/images\//, "/places/");

export function toPlace(r: RawPlace): Place {
  const isEvent = r.category === "event";
  const reservation = r.restaurant_reservation?.url ?? null;
  const event = isEvent || r.event_details ? toEventInfo(r.event_details) : null;
  return {
    id: r.id,
    googlePlaceId: r.google_place_id ?? null,
    city: r.city_id,
    actualCityAr: r.actual_city,
    category: r.category,
    subcategories: r.subcategories,
    menuItems: (r.menu_items ?? []).map((m) => m.name).filter(Boolean),
    nameAr: r.name_ar,
    nameEn: r.name_en ?? null,
    branchAddressAr: r.branch_address ?? null,
    cardDescriptionAr: r.card_description_ar,
    overviewAr: r.overview_ar,
    officialWebsite: r.official_website ?? null,
    menuUrl: r.menu_url ?? null,
    bookingUrl: reservation ?? event?.bookingUrl ?? null,
    navigationUrl: r.navigation_url ?? null,
    fallback: { openingHoursAr: r.opening_hours ?? null, phone: r.public_contact ?? null },
    amenities: Object.fromEntries(Object.entries(r.amenities ?? {}).map(([k, v]) => [k, AMENITY(v)])),
    spend: toSpendView(r.spend_estimate),
    reviews: toReviewView(r.review_summary),
    audience: r.audience_fit_details.map((a) => ({ audienceAr: a.audience_ar, reasonAr: a.reason_ar, sourceIds: a.source_ids })),
    qa: toQA(r.qa_ready_v2),
    event,
    photos: r.photos_selected.map((p) => ({
      id: p.photo_id,
      role: p.role,
      card: toPublicImagePath(p.card),
      full: toPublicImagePath(p.full),
      creditAr: p.credit_ar,
      sourcePageUrl: p.source_page_url ?? null,
      width: p.width ?? null,
      height: p.height ?? null,
    })),
    sources: r.sources.map((x) => ({
      id: x.id,
      url: x.url,
      type: x.type ?? null,
      usageStatus: x.usage_status ?? null,
      checkedAt: x.checked_at ?? x.last_consulted_date ?? null,
    })),
  };
}
