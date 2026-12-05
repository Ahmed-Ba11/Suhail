"use client";
/**
 * Google Maps JS, loaded once on demand (Google terms: Google's map only, with its own attribution).
 * The browser key is a public, referrer-restricted key; the Map ID enables Advanced Markers.
 * Returns null when there is no key or the script fails, so the map screen can fall back to its list.
 */
type LatLng = { lat: number; lng: number };
export interface GMarker { map: GMap | null; position: LatLng; content: HTMLElement; zIndex?: number; addListener(ev: "click", fn: () => void): void }
export interface GMap { panTo(p: LatLng): void; fitBounds(b: unknown, pad?: number): void; setCenter(p: LatLng): void; setZoom(z: number): void }
export interface GMaps {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => GMap;
  AdvancedMarkerElement: new (opts: { map: GMap; position: LatLng; content: HTMLElement; title?: string }) => GMarker;
  LatLngBounds: new () => { extend(p: LatLng): void };
}

let loading: Promise<GMaps | null> | null = null;

export function loadMaps(): Promise<GMaps | null> {
  if (loading) return loading;
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;
  if (!key || typeof window === "undefined") return Promise.resolve(null);
  loading = new Promise((done) => {
    const w = window as unknown as { google?: { maps: { importLibrary(n: string): Promise<Record<string, unknown>> } }; __suhailMaps?: () => void };
    w.__suhailMaps = async () => {
      try {
        const [maps, marker, core] = await Promise.all(["maps", "marker", "core"].map((n) => w.google!.maps.importLibrary(n)));
        done({ Map: maps!.Map, AdvancedMarkerElement: marker!.AdvancedMarkerElement, LatLngBounds: core!.LatLngBounds } as unknown as GMaps);
      } catch { done(null); }
    };
    const s = document.createElement("script");
    s.src = "https://maps.googleapis.com/maps/api/js?" + new URLSearchParams({ key, v: "weekly", loading: "async", language: "ar", region: "SA", callback: "__suhailMaps" });
    s.async = true;
    s.onerror = () => { loading = null; done(null); };
    document.head.appendChild(s);
  });
  return loading;
}

export const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || undefined;
