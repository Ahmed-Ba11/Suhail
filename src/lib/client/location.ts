"use client";
/**
 * The user's location lives in memory for this visit only: never stored, never in a cookie, sent only to our
 * /api/places/feed and /api/routes/eta to compute distance and arrival time (privacy promise).
 */
import { useSyncExternalStore } from "react";

export type LocStatus = "idle" | "asking" | "granted" | "denied" | "unavailable";
export type LocState = { status: LocStatus; origin: { lat: number; lng: number } | null };

const IDLE: LocState = { status: "idle", origin: null };
let loc: LocState = IDLE;
const subs = new Set<() => void>();
const set = (s: LocState) => { loc = s; subs.forEach((f) => f()); };

export const getLocation = (): LocState => loc;
export function subscribeLocation(fn: () => void): () => void { subs.add(fn); return () => subs.delete(fn); }

/** Asks the system for the position (shows the browser prompt the first time). */
export function requestLocation(): Promise<LocState> {
  const geo = typeof navigator !== "undefined" ? navigator.geolocation : undefined;
  if (!geo) { set({ status: "unavailable", origin: null }); return Promise.resolve(loc); }
  set({ status: "asking", origin: loc.origin });
  return new Promise((done) => {
    geo.getCurrentPosition(
      (p) => { set({ status: "granted", origin: { lat: p.coords.latitude, lng: p.coords.longitude } }); done(loc); },
      (e) => { set({ status: e.code === 1 ? "denied" : "unavailable", origin: null }); done(loc); },
      { enableHighAccuracy: false, maximumAge: 120_000, timeout: 12_000 },
    );
  });
}

/** On app start: if the permission was granted before, read the position silently. Never prompts. */
export async function probeLocation(): Promise<LocState> {
  try {
    const p = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
    if (p?.state === "granted") return requestLocation();
    if (p?.state === "denied") set({ status: "denied", origin: null });
  } catch { /* Permissions API missing: wait for the user */ }
  return loc;
}

export function useLocation(): LocState {
  return useSyncExternalStore(subscribeLocation, getLocation, () => IDLE);
}

/** tests only */
export function _reset(): void { loc = IDLE; }
