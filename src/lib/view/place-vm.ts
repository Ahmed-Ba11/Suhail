import type { Place, SpendView } from "../data/types";
import { directionsUrl, real } from "./facts";
import type { PlaceVM } from "./types";

/** The spend a card may show: current estimates and published prices only; archived or uncertain → hidden. */
export function spendVM(s: SpendView): PlaceVM["spend"] {
  if (s.mode === "range" && !s.archived) return { low: s.low, high: s.high, exact: false };
  if (s.mode === "ticket" && !s.archived && s.fromSar != null) return { low: s.fromSar, high: null, exact: s.kind === "ticket_official" };
  return null;
}

/** Place → client-safe view model (our reviewed fields only). Runs on the server; the result is sent to the client. */
export function toPlaceVM(p: Place): PlaceVM {
  const cover = p.photos.find((x) => x.role === "cover") ?? p.photos[0];
  return {
    id: p.id,
    city: p.city,
    cat: p.category,
    name: p.nameAr,
    nameEn: p.nameEn ?? "",
    hood: (p.branchAddressAr ?? "").split("،")[0]!.trim() || p.actualCityAr,
    about: p.overviewAr,
    desc: p.cardDescriptionAr,
    fit: p.audience.map((a) => a.audienceAr).filter(Boolean).slice(0, 3),
    items: p.menuItems.slice(0, 3),
    pos: p.reviews.mode === "shown" ? p.reviews.positives.map((x) => x.textAr) : [],
    neg: p.reviews.mode === "shown" ? p.reviews.negatives.map((x) => x.textAr) : [],
    spend: spendVM(p.spend),
    hours: p.fallback.openingHoursAr,
    phone: p.fallback.phone,
    web: p.officialWebsite,
    menu: p.menuUrl,
    reserve: p.bookingUrl,
    nav: directionsUrl({ name: p.nameAr, gpid: p.googlePlaceId, fallback: p.navigationUrl }),
    gpid: p.googlePlaceId,
    sub: p.subcategories,
    img: cover ? { card: cover.card, full: cover.full, credit: cover.creditAr, creditUrl: real(cover.sourcePageUrl) ? cover.sourcePageUrl : null } : null,
  };
}
