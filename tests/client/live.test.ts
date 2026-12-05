import { describe, expect, it } from "vitest";
import { feedToLive } from "@/lib/client/live";

describe("feedToLive", () => {
  it("maps feed items to live values by our place id; missing live → nulls", () => {
    const m = feedToLive([
      { place: { id: "a" }, live: { rating: 4.5, openNow: true }, etaMin: 7 },
      { place: { id: "b" }, live: null, etaMin: null },
    ]);
    expect(m).toEqual({ a: { etaMin: 7, openNow: true, rating: 4.5 }, b: { etaMin: null, openNow: null, rating: null } });
  });
  it("ignores malformed items", () => {
    expect(feedToLive([null, { place: {} }, "x"] as unknown[])).toEqual({});
  });
});
