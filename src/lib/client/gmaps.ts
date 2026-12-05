"use client";
/**
 * Google Maps JS, loaded once on demand (Google terms: Google's map only, with its own attribution).
 * The browser key is a public, referrer-restricted key. With a Map ID the pins are Advanced Markers; without one
 * they are our own HTML pins on Google's OverlayView (same interface), so the map never shows without pins.
 * Returns null when there is no key or the script fails, so the map screen can fall back to its list.
 */
type LatLng = { lat: number; lng: number };
export interface GMarker { map: GMap | null; position: LatLng; content: HTMLElement; zIndex?: number; addListener(ev: "click", fn: () => void): void }
export interface GMap { panTo(p: LatLng): void; fitBounds(b: unknown, pad?: number): void; setCenter(p: LatLng): void; setZoom(z: number): void }
type MarkerOpts = { map: GMap; position: LatLng; content: HTMLElement; title?: string };
export interface GMaps {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => GMap;
  AdvancedMarkerElement: new (opts: MarkerOpts) => GMarker;
  LatLngBounds: new () => { extend(p: LatLng): void };
}

export const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || undefined;

/* eslint-disable @typescript-eslint/no-explicit-any */
/** an HTML pin on Google's OverlayView: a real button (keyboard and screen reader), positioned by Google's projection */
function overlayMarker(maps: any, core: any): new (o: MarkerOpts) => GMarker {
  return class implements GMarker {
    private ov: any;
    private pos: LatLng;
    private wrap: HTMLButtonElement;
    content: HTMLElement;
    constructor(o: MarkerOpts) {
      this.pos = o.position;
      this.content = o.content;
      const w = (this.wrap = document.createElement("button"));
      w.type = "button";
      w.className = "pinw";
      if (o.title) w.setAttribute("aria-label", o.title);
      w.appendChild(o.content);
      const ov = (this.ov = new maps.OverlayView());
      ov.onAdd = () => ov.getPanes().overlayMouseTarget.appendChild(w);
      ov.draw = () => {
        const p = ov.getProjection()?.fromLatLngToDivPixel(new core.LatLng(this.pos.lat, this.pos.lng));
        if (p) w.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
      };
      ov.onRemove = () => w.remove();
      ov.setMap(o.map);
    }
    get map() { return this.ov.getMap() ?? null; }
    set map(m: GMap | null) { this.ov.setMap(m); }
    get position() { return this.pos; }
    set position(p: LatLng) { this.pos = p; this.ov.draw(); }
    set zIndex(z: number) { this.wrap.style.zIndex = String(z); }
    addListener(_ev: "click", fn: () => void) { this.wrap.addEventListener("click", fn); }
  };
}

let loading: Promise<GMaps | null> | null = null;

export function loadMaps(): Promise<GMaps | null> {
  if (loading) return loading;
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;
  if (!key || typeof window === "undefined") return Promise.resolve(null);
  loading = new Promise((done) => {
    // a callback that never comes (blocked, very slow) must not leave the screen waiting forever
    const give = setTimeout(() => { loading = null; done(null); }, 10_000);
    const finish = (m: GMaps | null) => { clearTimeout(give); done(m); };
    const w = window as unknown as { google?: { maps: { importLibrary(n: string): Promise<any> } }; __suhailMaps?: () => void };
    w.__suhailMaps = async () => {
      try {
        const [maps, core, marker] = await Promise.all(
          ["maps", "core", ...(MAP_ID ? ["marker"] : [])].map((n) => w.google!.maps.importLibrary(n)),
        );
        finish({
          Map: maps.Map,
          AdvancedMarkerElement: MAP_ID ? marker.AdvancedMarkerElement : overlayMarker(maps, core),
          LatLngBounds: core.LatLngBounds,
        });
      } catch { finish(null); }
    };
    const s = document.createElement("script");
    s.src = "https://maps.googleapis.com/maps/api/js?" + new URLSearchParams({ key, v: "weekly", loading: "async", language: "ar", region: "SA", callback: "__suhailMaps" });
    s.async = true;
    s.onerror = () => { loading = null; finish(null); };
    document.head.appendChild(s);
  });
  return loading;
}
