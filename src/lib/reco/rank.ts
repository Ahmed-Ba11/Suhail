/**
 * Suhail ranking. Research and rationale: docs/10-recommendation-logic.md.
 * Pure functions: all live inputs (Google fields, ETAs, "now") are passed in.
 */
import type { Category, Place } from "../data/types";
import { eventStatus } from "../data/transform";
import { haversineKm, type LatLng } from "./geo";

export interface LiveInfo {
  location?: LatLng | null;
  rating?: number | null;
  userRatingCount?: number | null;
  openNow?: boolean | null;
  /** ISO time of the next close, from Google currentOpeningHours.nextCloseTime */
  nextCloseTime?: string | null;
  businessStatus?: string | null;
}

export interface Candidate { place: Place; live: LiveInfo; etaMin?: number | null }

export interface Query {
  category?: Category | null;
  /** free tags from the request or profile (e.g. «عائلة», «هادي») matched against audience/subcategories */
  tags?: string[];
  origin: LatLng | null;
  now: Date;
  todayIso: string; // YYYY-MM-DD in Asia/Riyadh
  includeClosed?: boolean;
  limit?: number;
}

export type Reach = "open" | "closing_soon" | "closed" | "unknown";
export interface Ranked {
  place: Place;
  score: number;
  reach: Reach;
  distanceKm: number | null;
  etaMin: number | null;
  reasonsAr: string[];
}

export interface RankResult {
  items: Ranked[];
  /** Explicit, honest notes for the UI (never silently degrade). */
  notes: ("all_closed" | "no_location" | "price_unknown_excluded" | "ended_events_hidden" | "empty" | "category_required" | "price_basis_mixed")[];
}

/** Bayesian average (IMDb-style). Small samples pull toward the prior. */
export function bayesianRating(r: number | null | undefined, n: number | null | undefined, prior = 4.2, weight = 50): number | null {
  if (r == null || n == null || n <= 0) return null;
  return (n * r + weight * prior) / (n + weight);
}

const CLOSING_BUFFER_MIN = 30;

/** «يمديك؟» — will you arrive with at least 30 min before closing? */
export function reachability(live: LiveInfo, etaMin: number | null, now: Date): Reach {
  if (live.businessStatus && live.businessStatus !== "OPERATIONAL") return "closed";
  if (live.openNow === false) return "closed";
  if (live.openNow !== true) return "unknown";
  if (!live.nextCloseTime) return "open";
  const minsLeft = (Date.parse(live.nextCloseTime) - now.getTime()) / 60000 - (etaMin ?? 0);
  if (minsLeft <= 0) return "closed";
  return minsLeft < CLOSING_BUFFER_MIN ? "closing_soon" : "open";
}

const norm = (s: string) => s.replace(/[\u064B-\u0652ـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").trim();

function relevance(p: Place, q: Query): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0.5; // neutral when the request has no constraints
  if (q.category) score = p.category === q.category ? 1 : 0;
  const tags = (q.tags ?? []).map(norm).filter(Boolean);
  if (tags.length) {
    // Place words (name, real city such as «الدرعية», district) are matched too, not just audience/vibe words.
    const where = norm([p.nameAr, p.nameEn ?? "", p.actualCityAr, p.branchAddressAr ?? ""].join(" ")).toLowerCase();
    const hay = [...p.audience.map((a) => `${a.audienceAr} ${a.reasonAr}`), ...p.subcategories, p.cardDescriptionAr].map(norm).join(" ");
    const hits = p.audience.filter((a) => tags.some((t) => norm(`${a.audienceAr} ${a.reasonAr}`).includes(t)));
    const placeHits = tags.filter((t) => where.includes(t.toLowerCase()));
    const matched = tags.filter((t) => hay.includes(t) || where.includes(t.toLowerCase())).length;
    score = score * 0.6 + (matched / tags.length) * 0.4;
    if (placeHits.length && p.actualCityAr && placeHits.some((t) => norm(p.actualCityAr).includes(t))) reasons.push(`في ${p.actualCityAr}`);
    for (const a of hits.slice(0, 2)) reasons.push(`يناسب ${a.audienceAr}: ${a.reasonAr}`);
  }
  return { score, reasons };
}

function proximity(km: number | null, eta: number | null): number {
  if (eta != null) return Math.exp(-eta / 20); // ~0.37 at 20 min
  if (km != null) return Math.exp(-km / 8);
  return 0.5; // unknown distance is neutral, not a penalty
}

function quality(live: LiveInfo): number {
  const b = bayesianRating(live.rating, live.userRatingCount);
  return b == null ? 0.5 : Math.max(0, Math.min(1, (b - 3) / 2));
}

function prepare(cands: Candidate[], q: Query, notes: Set<RankResult["notes"][number]>) {
  const out: Ranked[] = [];
  for (const c of cands) {
    if (c.place.event) {
      const st = eventStatus(c.place.event, q.todayIso);
      if (st === "ended") { notes.add("ended_events_hidden"); continue; }
    }
    const km = q.origin && c.live.location ? haversineKm(q.origin, c.live.location) : null;
    const eta = c.etaMin ?? null;
    out.push({ place: c.place, score: 0, reach: reachability(c.live, eta, q.now), distanceKm: km, etaMin: eta, reasonsAr: [] });
  }
  return out;
}

function finish(items: Ranked[], q: Query, notes: Set<RankResult["notes"][number]>): RankResult {
  const open = items.filter((i) => i.reach !== "closed");
  let list = items;
  if (!q.includeClosed) {
    if (open.length === 0 && items.length > 0) notes.add("all_closed"); // keep them, flagged, instead of an empty screen
    else list = open;
  }
  if (list.length === 0) notes.add("empty");
  return { items: list.slice(0, q.limit ?? 20), notes: [...notes] };
}

/** «الأنسب لك»: relevance + Bayesian quality + proximity + open state, then diversified. */
export function rankBest(cands: Candidate[], q: Query): RankResult {
  const notes = new Set<RankResult["notes"][number]>();
  if (!q.origin) notes.add("no_location");
  const items = prepare(cands, q, notes).map((r) => {
    const live = cands.find((c) => c.place.id === r.place.id)!.live;
    const rel = relevance(r.place, q);
    const reachW = r.reach === "open" ? 1 : r.reach === "unknown" ? 0.6 : r.reach === "closing_soon" ? 0.3 : 0;
    r.score = 0.45 * rel.score + 0.25 * quality(live) + 0.2 * proximity(r.distanceKm, r.etaMin) + 0.1 * reachW;
    r.reasonsAr = rel.reasons;
    if (r.reach === "closing_soon") r.reasonsAr.push("يقفل قريب، الحق عليه");
    return r;
  });
  items.sort((a, b) => b.score - a.score);
  return finish(diversify(items), q, notes);
}

/** «الأقرب»: by ETA when available, else straight-line distance. Needs a location. */
export function rankNearest(cands: Candidate[], q: Query): RankResult {
  const notes = new Set<RankResult["notes"][number]>();
  if (!q.origin) return { items: [], notes: ["no_location"] };
  const items = prepare(cands, q, notes).filter((r) => r.etaMin != null || r.distanceKm != null);
  // Routed ETAs first (real travel time), then the rest by straight-line distance — never mix the two scales.
  items.sort((a, b) =>
    a.etaMin != null && b.etaMin != null ? a.etaMin - b.etaMin
    : a.etaMin != null ? -1 : b.etaMin != null ? 1
    : a.distanceKm! - b.distanceKm!);
  return finish(items, q, notes);
}

/**
 * «الأوفر» (V2 §8): only comparable full visits of the same category; others are excluded, not guessed.
 */
export function rankCheapest(cands: Candidate[], q: Query): RankResult {
  const notes = new Set<RankResult["notes"][number]>();
  if (!q.category) return { items: [], notes: ["category_required"] }; // never compare a café with a restaurant
  let items = prepare(cands, q, notes).filter((r) => {
    const s = r.place.spend;
    const ok = s.mode === "range" && s.comparable && r.place.category === q.category;
    if (!ok) notes.add("price_unknown_excluded");
    return ok;
  });
  // Same price basis only: keep the most common basis, flag the rest.
  const kindOf = (r: Ranked) => (r.place.spend.mode === "range" ? r.place.spend.kind ?? "unknown" : "unknown");
  const counts = new Map<string, number>();
  items.forEach((r) => counts.set(kindOf(r), (counts.get(kindOf(r)) ?? 0) + 1));
  const main = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (counts.size > 1) { notes.add("price_basis_mixed"); items = items.filter((r) => kindOf(r) === main); }
  const mid = (r: Ranked) => (r.place.spend.mode === "range" ? (r.place.spend.low + (r.place.spend.high ?? r.place.spend.low)) / 2 : Infinity);
  items.sort((a, b) => mid(a) - mid(b));
  return finish(items, q, notes);
}

/** Greedy re-rank: avoid the same subcategory back-to-back in the top results (MMR-lite). */
export function diversify(items: Ranked[], penalty = 0.15): Ranked[] {
  const pool = [...items];
  const out: Ranked[] = [];
  const seen = new Map<string, number>();
  while (pool.length) {
    let best = 0, bestScore = -Infinity;
    for (let i = 0; i < pool.length; i++) {
      const key = pool[i]!.place.subcategories[0] ?? pool[i]!.place.category;
      const s = pool[i]!.score - penalty * (seen.get(key) ?? 0);
      if (s > bestScore) { bestScore = s; best = i; }
    }
    const [pick] = pool.splice(best, 1);
    const key = pick!.place.subcategories[0] ?? pick!.place.category;
    seen.set(key, (seen.get(key) ?? 0) + 1);
    out.push(pick!);
  }
  return out;
}

/** «شبيه مكانك» (V2 §8): candidates are suggestions with notes, never presented as approved matches. */
export function similarTo(placeId: string, all: Place[], pairs: { a: string; b: string; noteAr: string; approved: boolean }[]) {
  const byId = new Map(all.map((p) => [p.id, p]));
  return pairs
    .filter((x) => x.a === placeId || x.b === placeId)
    .map((x) => ({ place: byId.get(x.a === placeId ? x.b : x.a)!, noteAr: x.noteAr, approved: x.approved }))
    .filter((x) => x.place);
}
