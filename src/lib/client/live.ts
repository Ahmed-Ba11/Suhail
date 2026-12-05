"use client";
/**
 * Live values (Google rating / open now, routed ETA) from /api/places/feed for the chosen city. Held in memory
 * only. The origin goes to our server for the ETA and nowhere else; with no location the feed has no ETAs and
 * the UI hides arrival times.
 */
import { useEffect, useState } from "react";
import type { CityId } from "../data/types";
import type { LiveMap } from "../view/types";
import { useLocation } from "./location";

type Item = { place?: { id?: unknown }; live?: { rating?: unknown; openNow?: unknown; location?: { lat?: unknown; lng?: unknown } | null } | null; etaMin?: unknown };
const latLng = (l: { lat?: unknown; lng?: unknown } | null | undefined) =>
  l && Number.isFinite(l.lat) && Number.isFinite(l.lng) ? { lat: l.lat as number, lng: l.lng as number } : null;

export function feedToLive(items: unknown[]): LiveMap {
  const out: LiveMap = {};
  for (const raw of items) {
    if (!raw || typeof raw !== "object") continue;
    const it = raw as Item;
    const id = it.place?.id;
    if (typeof id !== "string") continue;
    out[id] = {
      etaMin: typeof it.etaMin === "number" ? it.etaMin : null,
      openNow: typeof it.live?.openNow === "boolean" ? it.live.openNow : null,
      rating: typeof it.live?.rating === "number" ? it.live.rating : null,
      loc: latLng(it.live?.location),
    };
  }
  return out;
}

export function useLive(city: CityId | null): LiveMap {
  const loc = useLocation();
  // one start point for every screen: the GPS fix or the neighbourhood picked (null = no arrival times)
  const origin = loc.origin;
  const [live, setLive] = useState<LiveMap>({});
  useEffect(() => {
    if (!city) return;
    const ctl = new AbortController();
    fetch("/api/places/feed", {
      method: "POST", headers: { "content-type": "application/json" }, signal: ctl.signal,
      body: JSON.stringify({ city, origin, sort: origin ? "nearest" : "best", limit: 30 }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((b: { items?: unknown[] } | null) => { if (b && Array.isArray(b.items)) setLive(feedToLive(b.items)); })
      .catch(() => {});
    return () => ctl.abort();
  }, [city, origin?.lat, origin?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  return live;
}
