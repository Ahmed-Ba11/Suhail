/* Decision facts, links, labels, types and sorting for place cards. Ported from app-core-v2.js with one fix:
   arrival time comes only from live data (the prototype's id-hash `mins()` is gone). */
import { AR } from "./format";
import { openState } from "./hours";
import type { FactCell, LiveMap, LiveVM, PlaceVM, SortMode } from "./types";

/** V4 §9: arrival · spend · hours, only what we can back. Missing → no cell (the strip reflows). */
export function factCells(d: PlaceVM, live: LiveVM | null | undefined, now: Date): FactCell[] {
  const out: FactCell[] = [];
  if (live?.etaMin != null) out.push({ key: "eta", value: "≈ " + AR(Math.round(live.etaMin)) + " د", label: "بالسيارة", approx: true });
  if (d.spend) {
    const lo = Math.round(d.spend.low), hi = d.spend.high != null ? Math.round(d.spend.high) : lo, approx = !d.spend.exact;
    out.push({ key: "spend", value: (approx ? "≈ " : "") + (hi > lo ? AR(lo) + "–" + AR(hi) : AR(lo)), label: "للشخص", approx });
  }
  const o = openState(d.hours, now);
  if (live?.openNow != null) {
    const agrees = (o.state === "open") === live.openNow;
    const [, l = ""] = o.label.split(" · ");
    out.push({ key: "hours", value: live.openNow ? "مفتوح" : "مغلق", label: agrees ? l : "", approx: false, state: live.openNow ? "open" : "closed" });
  } else if (o.state !== "unknown") {
    const [v = "", l = ""] = o.label.split(" · ");
    out.push({ key: "hours", value: v, label: l, approx: false, state: o.state });
  }
  return out;
}

/** a real http(s) link, never a placeholder */
export const real = (u: string | null | undefined): u is string => typeof u === "string" && /^https?:\/\//.test(u) && !/\.example(\/|$)|example\.com/.test(u);
export type ActionKey = "call" | "menu" | "reserve" | "web";
/** Only real links, never placeholders. */
export function actions(d: Pick<PlaceVM, "phone" | "menu" | "reserve" | "web" | "cat">): { k: ActionKey; href: string; label: string }[] {
  const out: { k: ActionKey; href: string; label: string }[] = [];
  if (d.phone) out.push({ k: "call", href: "tel:" + d.phone.replace(/[^\d+]/g, ""), label: "اتصال" });
  if (real(d.menu)) out.push({ k: "menu", href: d.menu, label: "المنيو" });
  if (real(d.reserve)) out.push({ k: "reserve", href: d.reserve, label: d.cat === "event" ? "التذاكر" : "احجز" });
  if (real(d.web)) out.push({ k: "web", href: d.web, label: "الموقع الرسمي" });
  return out;
}

/** Google Maps link from the stored place_id only (Google terms). */
export function mapsUrl(d: { name: string; gpid: string | null }): string | null {
  return d.gpid ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(d.name) + "&query_place_id=" + encodeURIComponent(d.gpid) : null;
}

/**
 * «دلّني»: Google Maps directions to the place. On iPhone this universal link opens the Google Maps app when it is
 * installed, the web otherwise. The stored place_id comes first; without one, our own navigation link if it is real.
 */
export function directionsUrl(d: { name: string; gpid: string | null; fallback: string | null }): string | null {
  if (d.gpid) return "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(d.name) + "&destination_place_id=" + encodeURIComponent(d.gpid) + "&travelmode=driving";
  return real(d.fallback) ? d.fallback : null;
}

export function ratingLabel(r: number | null | undefined): string | null {
  return typeof r === "number" && r >= 1 && r <= 5 ? AR(r.toFixed(1)).replace(".", "٫") : null;
}

/** Why a similar place is suggested: shared fit tag, else lower known spend, else same kind. Never invented. */
export function simReason(base: PlaceVM, s: PlaceVM): string {
  const tag = s.fit.find((t) => base.fit.includes(t));
  if (tag) return "مثله: " + tag;
  if (s.spend && base.spend && s.spend.low < base.spend.low) return "صرفه أقل";
  return "من نفس النوع";
}

const TYPES: Record<string, [string, string[]][]> = {
  restaurant: [["سعودي", ["سعودي", "نجدي", "حجازي"]], ["شرقي ومشاوي", ["لبناني", "شرق أوسطي", "مصري", "تركي", "مشاوي", "كباب"]], ["برجر", ["برجر", "أمريكي"]],
    ["إيطالي", ["إيطالي", "بيتزا", "باستا"]], ["آسيوي", ["ياباني", "روباتا", "بيروفي", "نيكّي"]], ["بحري", ["بحري"]], ["ستيك", ["ستيك"]], ["فرنسي ومتوسطي", ["فرنسي", "متوسطي"]]],
  cafe: [["قهوة مختصة", ["قهوة مختصة", "محمصة", "قهوة"]], ["حلويات", ["حلويات"]], ["مخابز", ["مخبز", "مخابز"]]],
  shopping: [["مولات", ["مول"]], ["أسواق", ["سوق", "سوق شعبي"]], ["متاجر", ["متجر", "متاجر"]]],
  event: [["رياضة", ["كرة القدم", "رياضة", "جري"]], ["ثقافة وفنون", ["ثقافة", "تجربة ثقافية دائمة", "معرض", "متحف"]], ["أسواق موسمية", ["سوق موسمي"]], ["طبيعة", ["الحياة البرية"]]],
  tourism: [["تاريخ وتراث", ["تاريخي", "معلم تاريخي", "ثقافي"]], ["متاحف", ["متحف"]], ["طبيعة", ["طبيعة"]]],
};
export function typeOf(d: Pick<PlaceVM, "cat" | "sub">): string[] {
  return (TYPES[d.cat] ?? []).filter(([, raw]) => raw.some((r) => d.sub.includes(r))).map(([t]) => t);
}
/** Only types that actually narrow the list, most common first. */
export function typeOpts(items: Pick<PlaceVM, "cat" | "sub">[]): string[] {
  const n: Record<string, number> = {};
  items.forEach((d) => typeOf(d).forEach((t) => (n[t] = (n[t] ?? 0) + 1)));
  return Object.entries(n).filter(([, k]) => k < items.length).sort((a, b) => b[1] - a[1]).map(([t]) => t);
}
/** «الأعلى تقييمًا» joins only when at least two places carry a live rating. LTR order for the RTL segmented control. */
export function sortOpts(ratings: (number | null | undefined)[]): { value: SortMode; label: string }[] {
  const o: { value: SortMode; label: string }[] = [{ value: "cheap", label: "الأوفر" }, { value: "near", label: "الأقرب" }];
  return ratings.filter((r) => typeof r === "number").length >= 2 ? [{ value: "rated", label: "الأعلى تقييمًا" }, ...o] : o;
}

/** Stable sort: places with the key known come first in order; unknown keep their original order at the end. */
export function sortItems(items: PlaceVM[], live: LiveMap, mode: SortMode): PlaceVM[] {
  const key = (d: PlaceVM): number | null =>
    mode === "near" ? live[d.id]?.etaMin ?? null : mode === "cheap" ? d.spend?.low ?? null : live[d.id]?.rating != null ? -live[d.id]!.rating! : null;
  return items
    .map((d, i) => ({ d, i, k: key(d) }))
    .sort((a, b) => (a.k == null && b.k == null ? a.i - b.i : a.k == null ? 1 : b.k == null ? -1 : a.k - b.k || a.i - b.i))
    .map((x) => x.d);
}
