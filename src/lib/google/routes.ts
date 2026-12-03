import "server-only";
import { TTLCache } from "../server/cache";
import { fetchWithTimeout } from "../server/http";
import { coarsen, type LatLng } from "../reco/geo";
import { mapsKey } from "../server/env";

export type TravelMode = "DRIVE" | "WALK";
/** Route Matrix is denied on the Maps Demo Key (403); computeRoutes works, so we fan out ≤ MAX_DESTS calls. */
export const MAX_DESTS = 10;
const cache = new TTLCache<number | null>(5 * 60_000, 2000);

async function one(o: LatLng, d: LatLng, mode: TravelMode, key: string): Promise<number | null> {
  const ck = `${o.lat},${o.lng}|${d.lat.toFixed(4)},${d.lng.toFixed(4)}|${mode}`;
  return cache.wrap(ck, async () => {
    try {
      const ll = (p: LatLng) => ({ location: { latLng: { latitude: p.lat, longitude: p.lng } } });
      const r = await fetchWithTimeout("https://routes.googleapis.com/directions/v2:computeRoutes", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "routes.duration" },
        body: JSON.stringify({ origin: ll(o), destination: ll(d), travelMode: mode, ...(mode === "DRIVE" ? { routingPreference: "TRAFFIC_AWARE" } : {}) }),
      });
      if (!r.ok) return null;
      const dur = ((await r.json()) as { routes?: { duration?: string }[] }).routes?.[0]?.duration;
      return dur ? Math.max(1, Math.round(parseInt(dur, 10) / 60)) : null;
    } catch {
      return null;
    }
  });
}

/** Minutes from a coarsened origin to each destination (first MAX_DESTS only; the rest are null). */
export async function etaMinutes(origin: LatLng, dests: LatLng[], mode: TravelMode = "DRIVE"): Promise<(number | null)[]> {
  const key = mapsKey();
  if (!key) return dests.map(() => null);
  const o = coarsen(origin);
  return Promise.all(dests.map((d, i) => (i < MAX_DESTS ? one(o, d, mode, key) : Promise.resolve(null))));
}
