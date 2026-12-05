import type { Category, CityId } from "../data/types";

/** Client-safe view of a place: our own reviewed fields only (no Google details). Unknown stays null; the UI hides it. */
export interface PlaceVM {
  id: string;
  city: CityId;
  cat: Category;
  name: string;
  nameEn: string;
  /** The neighbourhood: first part of the branch address. */
  hood: string;
  about: string;
  desc: string;
  fit: string[];
  items: string[];
  pos: string[];
  neg: string[];
  /** Per-person spend we can back; null → hidden. `exact` for an official published price (no «≈»). */
  spend: { low: number; high: number | null; exact: boolean } | null;
  hours: string | null;
  phone: string | null;
  web: string | null;
  menu: string | null;
  reserve: string | null;
  nav: string | null;
  gpid: string | null;
  sub: string[];
  img: { card: string; full: string } | null;
}

/** Live values from /api/places/feed (Google, fetched live, never stored). */
export interface LiveVM {
  etaMin: number | null;
  openNow: boolean | null;
  rating: number | null;
}
export type LiveMap = Record<string, LiveVM | undefined>;

export interface FactCell {
  key: "eta" | "spend" | "hours";
  value: string;
  label: string;
  approx: boolean;
  state?: "open" | "closed";
}

export type SortMode = "near" | "cheap" | "rated";
