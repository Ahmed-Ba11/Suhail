/**
 * Google Places API (New) — server only. Live fields are fetched on demand, cached in memory ≤ 10 min,
 * and never written to a database (Google ToS). Only place_id is stored by us.
 */
import "server-only";
import { TTLCache } from "../server/cache";
import { fetchWithTimeout } from "../server/http";
import type { LiveInfo } from "../reco/rank";
import { mapsKey } from "../server/env";
import { riyadhToday } from "../server/time";

export const CARD_MASK = [
  "id", "displayName", "location", "rating", "userRatingCount", "priceRange", "priceLevel",
  "currentOpeningHours.openNow", "currentOpeningHours.nextCloseTime", "businessStatus", "googleMapsUri",
].join(",");

export const PAGE_MASK = [
  CARD_MASK, "regularOpeningHours.weekdayDescriptions", "websiteUri", "nationalPhoneNumber", "reservable",
  "outdoorSeating", "goodForChildren", "goodForGroups", "formattedAddress",
].join(",");

export interface LivePlace extends LiveInfo {
  id: string;
  displayName: string | null;
  googleMapsUri: string | null;
  priceRange: { low: number | null; high: number | null } | null;
  weekdayHoursAr: string[] | null;
  websiteUri: string | null;
  phone: string | null;
  reservable: boolean | null;
  formattedAddress: string | null;
}

const cache = new TTLCache<LivePlace | null>(10 * 60_000);

/**
 * Quota protection (the feed would otherwise cost one Places call per place, ~23 per city):
 * cached places are free; at most LIVE_FETCH_PER_REQUEST uncached ones are fetched per request (the next request fills the rest);
 * and a project-wide daily cap (PLACES_DAILY_CAP, default 1500) after which cards fall back to file data marked «غير مؤكد».
 */
export const LIVE_FETCH_PER_REQUEST = 12;
let day = { date: "", used: 0 };
const dailyCap = () => Number(process.env.PLACES_DAILY_CAP) || 1500;
function spendOne(): boolean {
  const today = riyadhToday(new Date());
  if (day.date !== today) day = { date: today, used: 0 };
  if (day.used >= dailyCap()) return false;
  day.used++;
  return true;
}
/** Test hook. */
export function resetPlacesState() { cache.clear(); day = { date: "", used: 0 }; }

type GMoney = { units?: string } | undefined;
const money = (m: GMoney) => (m?.units ? Number(m.units) : null);

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw Google JSON, mapped field by field
export function mapLive(j: Record<string, any>): LivePlace {
  return {
    id: j.id,
    displayName: j.displayName?.text ?? null,
    location: j.location ? { lat: j.location.latitude, lng: j.location.longitude } : null,
    rating: j.rating ?? null,
    userRatingCount: j.userRatingCount ?? null,
    openNow: j.currentOpeningHours?.openNow ?? null,
    nextCloseTime: j.currentOpeningHours?.nextCloseTime ?? null,
    businessStatus: j.businessStatus ?? null,
    googleMapsUri: j.googleMapsUri ?? null,
    priceRange: j.priceRange ? { low: money(j.priceRange.startPrice), high: money(j.priceRange.endPrice) } : null,
    weekdayHoursAr: j.regularOpeningHours?.weekdayDescriptions ?? null,
    websiteUri: j.websiteUri ?? null,
    phone: j.nationalPhoneNumber ?? null,
    reservable: j.reservable ?? null,
    formattedAddress: j.formattedAddress ?? null,
  };
}

/** Returns null on any failure: callers fall back to file values marked «غير مؤكد». */
export async function getLivePlace(placeId: string, mask: string = CARD_MASK): Promise<LivePlace | null> {
  const key = mapsKey();
  if (!key || !/^[A-Za-z0-9_-]{10,}$/.test(placeId)) return null;
  return cache.wrap(`${placeId}|${mask}`, async () => {
    if (!spendOne()) return null;
    try {
      const r = await fetchWithTimeout(`https://places.googleapis.com/v1/places/${placeId}?languageCode=ar&regionCode=SA`, {
        headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": mask },
      });
      if (!r.ok) return null;
      return mapLive(await r.json());
    } catch {
      return null;
    }
  });
}

/** Cached places first (free), then up to LIVE_FETCH_PER_REQUEST uncached ones in the given order. */
export async function getLivePlaces(ids: string[], mask = CARD_MASK) {
  let budget = LIVE_FETCH_PER_REQUEST;
  const out = await Promise.all(
    ids.map((id) => {
      if (cache.has(`${id}|${mask}`)) return getLivePlace(id, mask);
      if (budget <= 0) return Promise.resolve(null);
      budget--;
      return getLivePlace(id, mask);
    }),
  );
  return new Map(ids.map((id, i) => [id, out[i] ?? null]));
}
