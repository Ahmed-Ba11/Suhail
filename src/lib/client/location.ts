"use client";
/**
 * The one source of truth for where the trip starts (home, lists, map, Suhail all read it through useLocation/useLive).
 * It lives in memory for this visit only: never stored, never in a cookie, sent only to our /api/places/feed and
 * /api/routes/eta to compute arrival times (privacy promise).
 *
 * status is what actually happened, never a general «allowed» flag (§5.2):
 *   granted      the system returned coordinates (source "gps")
 *   manual       the visitor picked a neighbourhood in the city (source "hood"; origin only when we can place it)
 *   denied       the visitor or a setting refused (PERMISSION_DENIED)
 *   timeout      allowed, but no fix in time (TIMEOUT)
 *   unavailable  allowed, but the device could not tell (POSITION_UNAVAILABLE, location services off)
 *   insecure     the page is not a secure context (plain http on a LAN address): the browser cannot ask at all
 *   unsupported  no Geolocation API
 */
import { useSyncExternalStore } from "react";

export type LocStatus = "idle" | "asking" | "granted" | "manual" | "denied" | "timeout" | "unavailable" | "insecure" | "unsupported";
export type LatLng = { lat: number; lng: number };
export type LocState = {
  status: LocStatus;
  /** the start point for arrival times; null = no valid reference, so no «منك» anywhere */
  origin: LatLng | null;
  source: "gps" | "hood" | null;
  /** what we show: the neighbourhood picked, never a name we guessed from coordinates */
  label: string | null;
  /** metres, from the system (gps only) */
  accuracyM: number | null;
};

const IDLE: LocState = { status: "idle", origin: null, source: null, label: null, accuracyM: null };
let loc: LocState = IDLE;
const subs = new Set<() => void>();
const set = (s: LocState) => { loc = s; subs.forEach((f) => f()); };
const fail = (status: LocStatus): LocState => ({ ...IDLE, status });

export const getLocation = (): LocState => loc;
export function subscribeLocation(fn: () => void): () => void { subs.add(fn); return () => subs.delete(fn); }

/** A failure the visitor can fix by picking a neighbourhood. */
export const needsStartPick = (s: LocStatus) => s === "denied" || s === "timeout" || s === "unavailable" || s === "insecure" || s === "unsupported";

/**
 * Asks the system for the position. Call it straight from the tap (user activation): Safari shows its own prompt
 * the first time; after an earlier answer it may not ask again, and the result says what the setting is.
 */
export function requestLocation(): Promise<LocState> {
  if (typeof window !== "undefined" && window.isSecureContext === false) { set(fail("insecure")); return Promise.resolve(loc); }
  const geo = typeof navigator !== "undefined" ? navigator.geolocation : undefined;
  if (!geo) { set(fail("unsupported")); return Promise.resolve(loc); }
  const before = loc;
  set({ ...before, status: "asking" });
  return new Promise((done) => {
    geo.getCurrentPosition(
      (p) => {
        set({ status: "granted", origin: { lat: p.coords.latitude, lng: p.coords.longitude }, source: "gps", label: null,
          accuracyM: Number.isFinite(p.coords.accuracy) ? Math.round(p.coords.accuracy) : null });
        done(loc);
      },
      (e) => {
        const status: LocStatus = e.code === 1 ? "denied" : e.code === 3 ? "timeout" : "unavailable";
        // a neighbourhood picked earlier stays the start point; the failure is still reported
        set(before.source === "hood" ? { ...before } : fail(status));
        done({ ...loc, status });
      },
      { enableHighAccuracy: false, maximumAge: 120_000, timeout: 12_000 },
    );
  });
}

/** The visitor's own pick inside the chosen city. origin null when we cannot place it: the label shows, no times. */
export function setStartHood(label: string, origin: LatLng | null): void {
  set({ status: "manual", origin, source: "hood", label, accuracyM: null });
}

/** A new city: a neighbourhood of the old one no longer applies (GPS stays; the server drops distance outside it). */
export function resetStartForCity(): void {
  if (loc.source === "hood") set(IDLE);
}

/** On app start: if the permission was granted before, read the position silently. Never prompts. */
export async function probeLocation(): Promise<LocState> {
  try {
    const p = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
    if (p?.state === "granted") return requestLocation();
    if (p?.state === "denied" && loc.source !== "hood") set(fail("denied"));
  } catch { /* Permissions API missing: wait for the user */ }
  return loc;
}

export function useLocation(): LocState {
  return useSyncExternalStore(subscribeLocation, getLocation, () => IDLE);
}

/** tests only */
export function _reset(): void { loc = IDLE; }
