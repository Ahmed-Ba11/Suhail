/** Map screen logic (v24 map): which places show, in what order, and what each pin says. */
import type { Category, CityId } from "../data/types";
import { CATS } from "./cats";
import { AR } from "./format";
import type { LiveMap, PlaceVM } from "./types";

/** the pin: the per-person spend we can back, otherwise the place's kind (never a made-up price) */
export const pinLabel = (d: PlaceVM): string => (d.spend ? AR(d.spend.low) + " ر.س" : CATS[d.cat].one);

/** the city's places of the chosen kinds (none chosen → all), nearest first when arrival times exist */
export function mapList(pool: PlaceVM[], city: CityId, cats: Category[], live: LiveMap): PlaceVM[] {
  const out = pool.filter((d) => d.city === city && (cats.length === 0 || cats.includes(d.cat)));
  const eta = (d: PlaceVM) => live[d.id]?.etaMin ?? Infinity;
  return out.some((d) => eta(d) !== Infinity) ? [...out].sort((a, b) => eta(a) - eta(b)) : out;
}

/** where the map opens before any place has a position (city centres, public knowledge) */
export const CITY_CENTER: Record<CityId, { lat: number; lng: number }> = {
  riyadh: { lat: 24.7136, lng: 46.6753 },
  jeddah: { lat: 21.5433, lng: 39.1728 },
  makkah: { lat: 21.3891, lng: 39.8579 },
};

export const toggleCat = (cats: Category[], c: Category): Category[] => (cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]);
