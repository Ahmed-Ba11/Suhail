/**
 * Read-only tools for وكيل سهيل. Each tool returns compact JSON built from our data
 * and live Google fields, and registers every place id / link it exposes in the ledger.
 */
import { z } from "zod";
import { CATEGORIES, CITY_IDS } from "../data/raw-schema";
import { getPlace, placesInCity, dataset } from "../data/places";
import { eventStatus } from "../data/transform";
import type { Place } from "../data/types";
import { similarTo } from "../reco/rank";
import { directionsUrl } from "../view/facts";
import { NO_INFO_AR } from "./output";
import type { ToolLedger } from "./ledger";
import type { LivePlace } from "../google/places";

export interface ToolDeps {
  feed: (i: { city: (typeof CITY_IDS)[number]; category?: (typeof CATEGORIES)[number] | null; tags?: string[]; sort: "best" | "nearest" | "cheapest"; limit?: number }) => Promise<{ notes: string[]; items: { place: Place; reach: string; etaMin: number | null; reasonsAr: string[]; live: { rating?: number | null; openNow?: boolean | null } | null }[] }>;
  live: (googlePlaceId: string) => Promise<Pick<LivePlace, "openNow" | "weekdayHoursAr" | "websiteUri" | "phone" | "googleMapsUri" | "rating" | "userRatingCount"> | null>;
  describe: (q: string) => Promise<{ text: string; attributions: { title: string | null; uri: string | null }[] } | null>;
  todayIso: () => string;
}

const spendText = (p: Place) => {
  const s = p.spend;
  if (s.mode === "range") return `${s.low}${s.high ? `–${s.high}` : "+"} ر.س (${s.qualifierAr})`;
  if (s.mode === "ticket") return `تذكرة من ${s.fromSar} ر.س (${s.qualifierAr})`;
  return s.textAr;
};

const card = (p: Place) => ({ id: p.id, name: p.nameAr, category: p.category, city: p.actualCityAr, about: p.cardDescriptionAr, cost: spendText(p) });

export const toolDecls = [
  { name: "search_places", description: "يبحث في أماكن سهيل بمدينة وتصنيف وكلمات (مثل: عائلة، هادي) ويرتبها", parameters: { type: "object", properties: { city: { type: "string", enum: [...CITY_IDS] }, category: { type: "string", enum: [...CATEGORIES] }, tags: { type: "array", items: { type: "string" } }, sort: { type: "string", enum: ["best", "cheapest"], description: "cheapest يحتاج category" } }, required: ["city"] } },
  { name: "get_place", description: "تفاصيل مكان: النبذة، التكلفة، يناسب مين، الآراء، والدوام الحي", parameters: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
  { name: "ask_place", description: "جواب سؤال عن مكان من الأسئلة الجاهزة الموثقة", parameters: { type: "object", properties: { id: { type: "string" }, question: { type: "string" } }, required: ["id", "question"] } },
  { name: "get_place_links", description: "روابط الحجز والمنيو والموقع والاتصال والتذاكر لمكان", parameters: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
  { name: "get_events", description: "الفعاليات المتاحة أو القادمة في المدينة (لا تُرجع المنتهية)", parameters: { type: "object", properties: { city: { type: "string", enum: [...CITY_IDS] } }, required: ["city"] } },
  { name: "describe_place", description: "وصف حي للمكان من خرائط قوقل (الأجواء ولمن يناسب)؛ استعمله لما ما يكفي الوصف المحفوظ", parameters: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
  { name: "similar_places", description: "أماكن شبيهة مرشّحة مع الفروق", parameters: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
] as const;

const Args = {
  search_places: z.object({ city: z.enum(CITY_IDS), category: z.enum(CATEGORIES).optional(), tags: z.array(z.string().max(40)).max(6).optional(), sort: z.enum(["best", "cheapest"]).default("best") }),
  id: z.object({ id: z.string().max(80) }),
  ask_place: z.object({ id: z.string().max(80), question: z.string().max(300) }),
  city: z.object({ city: z.enum(CITY_IDS) }),
};

export async function runTool(name: string, rawArgs: unknown, ledger: ToolLedger, deps: ToolDeps): Promise<unknown> {
  const need = (id: string) => {
    const p = getPlace(id);
    if (p) ledger.addPlace(p.id);
    return p;
  };
  switch (name) {
    case "search_places": {
      const a = Args.search_places.parse(rawArgs);
      const f = await deps.feed({ ...a, limit: 6 });
      f.items.forEach((i) => {
        ledger.addPlace(i.place.id);
        if (i.live?.rating != null || i.live?.openNow != null) ledger.markGoogle(null);
      });
      return { notes: f.notes, results: f.items.map((i) => ({ ...card(i.place), open: i.reach, eta_min: i.etaMin, why: i.reasonsAr, rating: i.live?.rating ?? null })) };
    }
    case "get_place": {
      const p = need(Args.id.parse(rawArgs).id);
      if (!p) return { error: "not_found" };
      const live = p.googlePlaceId ? await deps.live(p.googlePlaceId) : null;
      if (live) ledger.markGoogle(live.googleMapsUri);
      return {
        ...card(p),
        overview: p.overviewAr,
        fits: p.audience.map((x) => `${x.audienceAr}: ${x.reasonAr}`),
        reviews: p.reviews.mode === "shown" ? { limited: p.reviews.limited, praise: p.reviews.positives.map((x) => x.textAr), critique: p.reviews.negatives.map((x) => x.textAr) } : "لا توجد آراء موثقة كافية",
        hours: live?.weekdayHoursAr ?? (p.fallback.openingHoursAr ? `${p.fallback.openingHoursAr} (غير مؤكد)` : "غير مؤكد"),
        open_now: live?.openNow ?? "غير معروف",
        rating: live?.rating ?? null,
        rating_count: live?.userRatingCount ?? null,
        event: p.event ? { status: eventStatus(p.event, deps.todayIso()), start: p.event.dateConflict ? null : p.event.startDate, end: p.event.dateConflict ? null : p.event.endDate, note: p.event.dateNoteAr } : undefined,
      };
    }
    case "ask_place": {
      const a = Args.ask_place.parse(rawArgs);
      const p = need(a.id);
      if (!p) return { error: "not_found" };
      const usable = p.qa.filter((q) => !["not_available", "unknown"].includes(q.status));
      return { qa: usable.map((q) => ({ q: q.questionAr, a: q.answerAr, status: q.status })), if_not_covered: NO_INFO_AR, official: p.officialWebsite };
    }
    case "get_place_links": {
      const p = need(Args.id.parse(rawArgs).id);
      if (!p) return { error: "not_found" };
      const live = p.googlePlaceId ? await deps.live(p.googlePlaceId) : null;
      const links = {
        booking: p.bookingUrl,
        menu: p.menuUrl,
        website: live?.websiteUri ?? p.officialWebsite,
        call: live?.phone ? `tel:${live.phone.replace(/[^0-9+]/g, "")}` : null,
        tickets: p.event?.ticketUrl ?? null,
        // one source with «دلّني» in the app: Google directions from the stored place_id
        directions: directionsUrl({ name: p.nameAr, gpid: p.googlePlaceId, fallback: p.navigationUrl }),
      };
      Object.values(links).forEach((u) => ledger.addUrl(u));
      return Object.fromEntries(Object.entries(links).map(([k, v]) => [k, v && ledger.urls.has(v) ? v : null]));
    }
    case "get_events": {
      const { city } = Args.city.parse(rawArgs);
      const today = deps.todayIso();
      const evs = placesInCity(city).filter((p) => p.event && eventStatus(p.event, today) !== "ended");
      evs.forEach((p) => ledger.addPlace(p.id));
      return evs.map((p) => ({ ...card(p), status: eventStatus(p.event!, today), start: p.event!.dateConflict ? null : p.event!.startDate, end: p.event!.dateConflict ? null : p.event!.endDate }));
    }
    case "describe_place": {
      const p = need(Args.id.parse(rawArgs).id);
      if (!p) return { error: "not_found" };
      const g = await deps.describe(`${p.nameEn ?? p.nameAr} ${p.nameAr} ${p.actualCityAr}`);
      if (!g) return { summary: null, note: NO_INFO_AR };
      ledger.markGoogle(null);
      g.attributions.forEach((a) => a.uri && ledger.markGoogle(a.uri));
      // Live Google summary: shown with attribution to this user only, never stored.
      return { summary: g.text, source: "Google Maps" };
    }
    case "similar_places": {
      const p = need(Args.id.parse(rawArgs).id);
      if (!p) return { error: "not_found" };
      const s = similarTo(p.id, dataset().places, dataset().similar);
      s.forEach((x) => ledger.addPlace(x.place.id));
      return s.map((x) => ({ ...card(x.place), note: x.noteAr, status: x.approved ? "approved" : "candidate_not_approved" }));
    }
    default:
      return { error: "unknown_tool" };
  }
}
