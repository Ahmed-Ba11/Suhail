import "server-only";
import { dataset, placesInCity } from "../data/places";
import type { Category, CityId, Place } from "../data/types";
import { getLivePlaces, type LivePlace } from "../google/places";
import { etaMinutes, MAX_DESTS } from "../google/routes";
import { rankBest, rankCheapest, rankNearest, type Candidate, type RankResult } from "../reco/rank";
import { haversineKm, type LatLng } from "../reco/geo";
import { riyadhToday } from "./time";

export type SortMode = "best" | "nearest" | "cheapest";

export interface FeedInput {
  city: CityId;
  category?: Category | null;
  tags?: string[];
  origin: LatLng | null;
  sort: SortMode;
  limit?: number;
  now?: Date;
}

/** Live values win; file values are fallbacks flagged as unverified (metadata.field_priority_ar). */
export function mergeLive(p: Place, live: LivePlace | null) {
  return {
    place: p,
    live: live
      ? { rating: live.rating, userRatingCount: live.userRatingCount, openNow: live.openNow, nextCloseTime: live.nextCloseTime, businessStatus: live.businessStatus, googleMapsUri: live.googleMapsUri, displayName: live.displayName, priceRange: live.priceRange, location: live.location ?? null }
      : null,
    fallback: live ? null : { openingHoursAr: p.fallback.openingHoursAr, verified: false as const },
  };
}

export async function buildFeed(input: FeedInput, deps = { getLivePlaces, etaMinutes }) {
  const now = input.now ?? new Date();
  const places = placesInCity(input.city).filter((p) => !input.category || p.category === input.category);
  const liveMap = await deps.getLivePlaces(places.map((p) => p.googlePlaceId).filter((x): x is string => !!x));
  const lives = places.map((p) => (p.googlePlaceId ? liveMap.get(p.googlePlaceId) ?? null : null));

  const etas: (number | null)[] = places.map(() => null);
  if (input.origin) {
    // Only the nearest MAX_DESTS by straight line get a routed ETA (Demo Key quota); others rank by distance.
    const o = input.origin;
    const idx = lives
      .map((l, i) => (l?.location ? i : -1))
      .filter((i) => i >= 0)
      .sort((a, b) => haversineKm(o, lives[a]!.location!) - haversineKm(o, lives[b]!.location!))
      .slice(0, MAX_DESTS);
    const res = await deps.etaMinutes(input.origin, idx.map((i) => lives[i]!.location!));
    idx.forEach((i, k) => (etas[i] = res[k] ?? null));
  }

  const cands: Candidate[] = places.map((p, i) => ({ place: p, live: lives[i] ?? {}, etaMin: etas[i] }));
  const q = { category: input.category ?? null, tags: input.tags, origin: input.origin, now, todayIso: riyadhToday(now), limit: input.limit };
  const ranked: RankResult = input.sort === "nearest" ? rankNearest(cands, q) : input.sort === "cheapest" ? rankCheapest(cands, q) : rankBest(cands, q);

  return {
    notes: ranked.notes,
    items: ranked.items.map((r) => {
      const live = r.place.googlePlaceId ? liveMap.get(r.place.googlePlaceId) ?? null : null;
      return { ...mergeLive(r.place, live), reach: r.reach, etaMin: r.etaMin, distanceKm: r.distanceKm, reasonsAr: r.reasonsAr };
    }),
    attribution: "Google Maps",
  };
}

export { dataset };
