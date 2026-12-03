import { describe, expect, it } from "vitest";
import { bayesianRating, rankBest, rankCheapest, rankNearest, reachability, similarTo, type Candidate, type Query } from "@/lib/reco/rank";
import { resolveCity, coarsen } from "@/lib/reco/geo";
import { mkPlace } from "./fixtures";

const now = new Date("2026-12-03T18:00:00+03:00");
const q = (o: Partial<Query> = {}): Query => ({ origin: { lat: 24.7, lng: 46.68 }, now, todayIso: "2026-12-03", ...o });
const c = (id: string, live: Candidate["live"] = {}, extra: Partial<Parameters<typeof mkPlace>[0]> = {}, etaMin?: number): Candidate => ({
  place: mkPlace({ id, ...extra }), live, etaMin,
});

describe("geo / city resolution", () => {
  it("user inside Riyadh (incl. Diriyah) resolves to riyadh from location", () => {
    expect(resolveCity({ lat: 24.734, lng: 46.575 }, null)).toMatchObject({ city: "riyadh", source: "location", useDistance: true });
  });
  it("user outside the three cities: no distance, falls back to choice", () => {
    expect(resolveCity({ lat: 26.4, lng: 50.1 }, "jeddah")).toMatchObject({ city: "jeddah", source: "choice", outsideCoverage: true, useDistance: false });
    expect(resolveCity({ lat: 26.4, lng: 50.1 }, null)).toMatchObject({ city: null, outsideCoverage: true });
  });
  it("location denied: city from choice, no distance", () => {
    expect(resolveCity(null, "makkah")).toMatchObject({ city: "makkah", source: "choice", outsideCoverage: false, useDistance: false });
  });
  it("in Jeddah but chose Riyadh (trip planning): respect choice, no distance", () => {
    expect(resolveCity({ lat: 21.5, lng: 39.2 }, "riyadh")).toMatchObject({ city: "riyadh", useDistance: false });
  });
  it("coarsens to ~100 m", () => {
    expect(coarsen({ lat: 24.71234, lng: 46.67891 })).toEqual({ lat: 24.712, lng: 46.679 });
  });
});

describe("bayesianRating", () => {
  it("a 5.0 with 3 reviews ranks below a 4.6 with 2000", () => {
    expect(bayesianRating(5, 3)!).toBeLessThan(bayesianRating(4.6, 2000)!);
  });
  it("missing rating is null, not zero", () => {
    expect(bayesianRating(null, 10)).toBeNull();
  });
});

describe("reachability («يمديك؟»)", () => {
  it("arrives after close → closed", () => {
    expect(reachability({ openNow: true, nextCloseTime: "2026-12-03T18:20:00+03:00" }, 25, now)).toBe("closed");
  });
  it("arrives with <30 min left → closing_soon", () => {
    expect(reachability({ openNow: true, nextCloseTime: "2026-12-03T18:40:00+03:00" }, 15, now)).toBe("closing_soon");
  });
  it("no live hours → unknown (not closed)", () => {
    expect(reachability({}, 10, now)).toBe("unknown");
  });
  it("permanently closed business → closed", () => {
    expect(reachability({ businessStatus: "CLOSED_PERMANENTLY", openNow: true }, 5, now)).toBe("closed");
  });
});

describe("rankBest", () => {
  it("filters closed places when others are open", () => {
    const r = rankBest([c("open", { openNow: true }), c("shut", { openNow: false })], q());
    expect(r.items.map((i) => i.place.id)).toEqual(["open"]);
  });
  it("all closed → keeps them flagged instead of an empty list", () => {
    const r = rankBest([c("a", { openNow: false }), c("b", { openNow: false })], q());
    expect(r.items).toHaveLength(2);
    expect(r.notes).toContain("all_closed");
  });
  it("hides ended events", () => {
    const ended = c("ev", {}, { category: "event", event: { startDate: "2026-10-01", endDate: "2026-11-01", dateNoteAr: null, ticketUrl: null, bookingUrl: null, declared: null, dateConflict: false } });
    const r = rankBest([ended, c("x")], q());
    expect(r.items.map((i) => i.place.id)).toEqual(["x"]);
    expect(r.notes).toContain("ended_events_hidden");
  });
  it("location denied still ranks, and says so", () => {
    const r = rankBest([c("a", { rating: 4.8, userRatingCount: 900 }), c("b", { rating: 3.5, userRatingCount: 900 })], q({ origin: null }));
    expect(r.items[0]!.place.id).toBe("a");
    expect(r.notes).toContain("no_location");
  });
  it("category relevance beats rating", () => {
    const r = rankBest([c("rest", { rating: 4.9, userRatingCount: 5000 }, { category: "restaurant" }), c("cafe", { rating: 4.0, userRatingCount: 50 })], q({ category: "cafe" }));
    expect(r.items[0]!.place.id).toBe("cafe");
  });
  it("audience match produces a reason from the data", () => {
    const p = c("fam", {}, { audience: [{ audienceAr: "العائلات", reasonAr: "جلسات واسعة", sourceIds: [] }] });
    const r = rankBest([p, c("other")], q({ tags: ["العائلات"] }));
    expect(r.items[0]!.place.id).toBe("fam");
    expect(r.items[0]!.reasonsAr[0]).toContain("جلسات واسعة");
  });
});

describe("rankBest — place words", () => {
  it("a tag naming the real city (Diriyah) ranks its places first", () => {
    const r = rankBest([c("riy", {}, { category: "tourism" }), c("dir", {}, { category: "tourism", actualCityAr: "الدرعية" })], q({ tags: ["الدرعية"], origin: null }));
    expect(r.items[0]!.place.id).toBe("dir");
    expect(r.items[0]!.reasonsAr).toContain("في الدرعية");
  });
});

describe("rankNearest", () => {
  it("without location returns nothing and says why (never invents distance)", () => {
    expect(rankNearest([c("a", { location: { lat: 24.7, lng: 46.7 } })], q({ origin: null }))).toEqual({ items: [], notes: ["no_location"] });
  });
  it("orders by ETA", () => {
    const r = rankNearest([c("far", { location: { lat: 24.8, lng: 46.7 } }, {}, 30), c("near", { location: { lat: 24.71, lng: 46.68 } }, {}, 5)], q());
    expect(r.items.map((i) => i.place.id)).toEqual(["near", "far"]);
  });
});

describe("rankNearest — mixed ETA/distance", () => {
  it("places with a routed ETA come before distance-only ones", () => {
    const r = rankNearest([c("noEta", { location: { lat: 24.7001, lng: 46.68 } }), c("eta", { location: { lat: 24.75, lng: 46.7 } }, {}, 15)], q());
    expect(r.items.map((i) => i.place.id)).toEqual(["eta", "noEta"]);
  });
});

describe("rankCheapest", () => {
  const range = (low: number, high: number, comparable = true) => ({ spend: { mode: "range" as const, low, high, qualifierAr: "", comparable, archived: false, sourceIds: [] } });
  it("needs a category: never ranks restaurants against cafés", () => {
    const r = rankCheapest([c("cafe", {}, { category: "cafe", ...range(20, 30) }), c("rest", {}, { category: "restaurant", ...range(10, 15) })], q());
    expect(r.items).toEqual([]);
    expect(r.notes).toContain("category_required");
  });
  it("compares only prices of the same basis", () => {
    const basket = { spend: { mode: "range" as const, low: 30, high: 40, qualifierAr: "", comparable: true, archived: false, sourceIds: [], kind: "estimated_basket" } };
    const guide = { spend: { mode: "range" as const, low: 10, high: 20, qualifierAr: "", comparable: true, archived: false, sourceIds: [], kind: "guide_estimate" } };
    const r = rankCheapest([c("a", {}, basket), c("b", {}, guide), c("c", {}, basket)], q({ category: "cafe" }));
    expect(r.items.map((i) => i.place.id)).toEqual(["a", "c"]);
    expect(r.notes).toContain("price_basis_mixed");
  });
  it("excludes uncertain and non-comparable prices instead of guessing", () => {
    const r = rankCheapest([c("cheap", {}, range(20, 30)), c("unk"), c("noncomp", {}, range(5, 10, false)), c("mid", {}, range(40, 60))], q({ category: "cafe" }));
    expect(r.items.map((i) => i.place.id)).toEqual(["cheap", "mid"]);
    expect(r.notes).toContain("price_unknown_excluded");
  });
});

describe("similarTo", () => {
  it("returns candidates with their notes, never marked approved", () => {
    const a = mkPlace({ id: "a" }), b = mkPlace({ id: "b" });
    const s = similarTo("a", [a, b], [{ a: "a", b: "b", noteAr: "ياباني", approved: false }]);
    expect(s).toEqual([{ place: b, noteAr: "ياباني", approved: false }]);
  });
});
