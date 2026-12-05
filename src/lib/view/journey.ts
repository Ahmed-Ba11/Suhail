/**
 * «كمّل مشوارك» (prototype v24 journey, flows §7): after a place, the next stop that usually follows, a ready
 * alternative, and an honest empty state. Open/closed from our hours or Google's live open-now; order by arrival time
 * only when it exists.
 */
import type { Category } from "../data/types";
import { openState } from "./hours";
import type { LiveMap, PlaceVM } from "./types";

/** what usually comes after a stop: the first is the suggestion, the second the fallback kind */
export function nextKinds(prev: Category, now: Date): Category[] {
  const h = now.getHours(), evening = h >= 17 || h < 4;
  if (prev === "restaurant") return ["cafe", "tourism"];
  if (prev === "cafe") return evening ? ["restaurant", "event"] : ["tourism", "restaurant"];
  return ["cafe", "restaurant"];
}

/** the next stop and its ready alternative (at most two), open now as far as we know */
export function nextStops(prev: PlaceVM, pool: PlaceVM[], live: LiveMap, now: Date, kind: Category): PlaceVM[] {
  const open = (d: PlaceVM) => live[d.id]?.openNow !== false && openState(d.hours, now).state !== "closed";
  const c = pool.filter((d) => d.city === prev.city && d.cat === kind && d.id !== prev.id && open(d));
  const eta = (d: PlaceVM) => live[d.id]?.etaMin ?? Infinity;
  const sorted = c.some((d) => eta(d) !== Infinity) ? [...c].sort((a, b) => eta(a) - eta(b)) : c;
  return sorted.slice(0, 2);
}

const SIX_H = 6 * 3600e3;
/** the last place the user set out to («دلّني»), if it was within six hours */
export function recentVisit(visits: { id: string; at: number }[], now: number): { id: string; at: number } | null {
  const last = visits.reduce<{ id: string; at: number } | null>((a, v) => (!a || v.at > a.at ? v : a), null);
  return last && now - last.at <= SIX_H ? last : null;
}

const WHAT: Record<Category, string> = { cafe: "قهوة قريبة", restaurant: "عشا قريب", event: "فعالية قريبة", tourism: "مكان قريب تشوفه", shopping: "تسوّق قريب" };
export const kindPhrase = (k: Category) => WHAT[k];
export const journeyCard = (prev: PlaceVM, kind: Category) => `بعد ${prev.name}: ${WHAT[kind]} تكمّل فيها طلعتك.`;
