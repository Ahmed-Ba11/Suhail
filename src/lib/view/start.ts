/**
 * «وين أنت؟» neighbourhoods: only those of the explored city where we list places (never another city's, never
 * invented). A neighbourhood is placed at the centre of its places' live Google positions (memory only); with no
 * live position it has no origin, so the app shows its name without arrival times.
 */
import type { LatLng } from "../client/location";
import type { LiveMap, PlaceVM } from "./types";

export type Hood = { name: string; count: number; origin: LatLng | null };

export function hoodsOf(pool: Pick<PlaceVM, "id" | "hood">[], live: LiveMap): Hood[] {
  const by = new Map<string, { count: number; pts: LatLng[] }>();
  for (const p of pool) {
    const name = p.hood?.trim();
    if (!name) continue;
    const h = by.get(name) ?? { count: 0, pts: [] };
    h.count++;
    const l = live[p.id]?.loc;
    if (l) h.pts.push(l);
    by.set(name, h);
  }
  return [...by.entries()]
    .map(([name, h]) => ({
      name, count: h.count,
      origin: h.pts.length ? { lat: h.pts.reduce((a, b) => a + b.lat, 0) / h.pts.length, lng: h.pts.reduce((a, b) => a + b.lng, 0) / h.pts.length } : null,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ar"));
}

/** Arabic search that ignores hamza forms, taa marbuta and «ال». */
const norm = (s: string) => s.trim().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/^ال/, "").replace(/\sال/g, " ");
export function filterHoods(hoods: Hood[], q: string): Hood[] {
  const n = norm(q);
  return n ? hoods.filter((h) => norm(h.name).includes(n)) : hoods;
}
