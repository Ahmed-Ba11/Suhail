import type { CityId } from "../data/types";

export interface LatLng { lat: number; lng: number }

/** Coarse bounding boxes (our own data, from public maps). Greater Riyadh includes Diriyah. */
export const CITY_BOUNDS: Record<CityId, { s: number; w: number; n: number; e: number }> = {
  riyadh: { s: 24.3, w: 46.3, n: 25.15, e: 47.15 },
  jeddah: { s: 21.25, w: 39.0, n: 21.95, e: 39.35 },
  makkah: { s: 21.3, w: 39.7, n: 21.55, e: 40.0 },
};

/** Round to 3 decimals (~100 m) before it leaves the device or reaches any log. */
export const coarsen = (p: LatLng): LatLng => ({ lat: Math.round(p.lat * 1000) / 1000, lng: Math.round(p.lng * 1000) / 1000 });

export function cityAt(p: LatLng): CityId | null {
  for (const [id, b] of Object.entries(CITY_BOUNDS) as [CityId, (typeof CITY_BOUNDS)[CityId]][]) {
    if (p.lat >= b.s && p.lat <= b.n && p.lng >= b.w && p.lng <= b.e) return id;
  }
  return null;
}

export type CityResolution =
  | { city: CityId; source: "location" | "choice"; outsideCoverage: boolean; useDistance: boolean }
  | { city: null; source: "none"; outsideCoverage: boolean; useDistance: false };

/**
 * City from location if inside one of the three cities; else the user's choice.
 * Distance is only meaningful when the user is physically in the chosen city.
 */
export function resolveCity(origin: LatLng | null, chosen: CityId | null): CityResolution {
  const here = origin ? cityAt(origin) : null;
  if (here && (!chosen || chosen === here)) return { city: here, source: "location", outsideCoverage: false, useDistance: true };
  if (chosen) return { city: chosen, source: "choice", outsideCoverage: origin !== null && here === null, useDistance: false };
  return { city: null, source: "none", outsideCoverage: origin !== null && here === null, useDistance: false };
}

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
