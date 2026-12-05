"use client";
/**
 * Everything Suhail keeps lives on the phone, under one localStorage key (privacy promise: content/privacy-ar.md).
 * The schema whitelists fields, so a location (lat/lng/origin) can never be written, even by mistake.
 * Each field falls back on its own when stored data is invalid; blocked storage (private mode) keeps state in memory.
 */
import { useSyncExternalStore } from "react";
import { z } from "zod";
import { CITY_IDS } from "@/lib/data/raw-schema";

export const KEY = "suhail:v1";

export const Visit = z.object({ id: z.string(), at: z.number(), paid: z.number().int().min(0).max(100000).optional().catch(undefined) });
const Schema = z.object({
  city: z.enum(CITY_IDS).nullable().catch(null),
  /** visitor or resident; null = not asked yet */
  who: z.enum(["visitor", "local"]).nullable().catch(null),
  saved: z.array(z.string()).catch([]),
  khutak: z.array(Visit).catch([]),
  recent: z.array(z.string().max(300)).transform((a) => a.slice(-20)).catch([]),
  /** one-time screens already shown */
  seen: z.object({
    welcome: z.boolean().catch(false),
    locNotice: z.boolean().catch(false),
    who: z.boolean().catch(false),
  }).catch({ welcome: false, locNotice: false, who: false }),
});
export type SuhailState = z.infer<typeof Schema>;

export const DEFAULTS: SuhailState = Object.freeze(Schema.parse({ seen: {} })) as SuhailState;

let raw: string | null | undefined; // undefined = not read yet
let state: SuhailState = DEFAULTS;
/** a write failed (private mode, storage full): memory is the truth from here on */
let memoryOnly = false;
const subs = new Set<() => void>();

function parse(text: string | null): SuhailState {
  if (!text) return DEFAULTS;
  try { return Schema.parse(JSON.parse(text)); } catch { return DEFAULTS; }
}

function read(): string | null {
  if (memoryOnly) return raw ?? null;
  try { return localStorage.getItem(KEY); } catch { return raw ?? null; }
}

export function getState(): SuhailState {
  if (typeof window === "undefined") return DEFAULTS;
  const r = read();
  if (r !== raw) { raw = r; state = parse(r); }
  return state;
}

export function subscribe(fn: () => void): () => void {
  subs.add(fn);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) fn(); };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => { subs.delete(fn); if (typeof window !== "undefined") window.removeEventListener("storage", onStorage); };
}

/** Replace state through the schema (unknown keys dropped), persist, notify. */
export function update(fn: (s: SuhailState) => SuhailState): void {
  const next = Schema.parse(fn(getState()));
  const text = JSON.stringify(next);
  state = next;
  raw = text;
  try { localStorage.setItem(KEY, text); memoryOnly = false; } catch { memoryOnly = true; /* private mode or full: memory only */ }
  subs.forEach((s) => s());
}

/** «امسح كل بياناتي»: our key and the app's caches. */
export async function clearAll(): Promise<void> {
  memoryOnly = false;
  raw = undefined;
  try { localStorage.removeItem(KEY); } catch { /* blocked */ }
  try { if (typeof caches !== "undefined") await Promise.all((await caches.keys()).map((k) => caches.delete(k))); } catch { /* no Cache API */ }
  raw = null;
  state = DEFAULTS;
  subs.forEach((s) => s());
}

const serverSnapshot = () => DEFAULTS;
/** Reactive store. Renders DEFAULTS on the server and during hydration, then the stored state. */
export function useStore(): SuhailState {
  return useSyncExternalStore(subscribe, getState, serverSnapshot);
}

const noop = () => () => {};
/** true once the client has hydrated (stored state is real, not the server default). */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
