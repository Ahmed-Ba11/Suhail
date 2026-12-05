import { describe, expect, it } from "vitest";
import { filterHoods, hoodsOf } from "@/lib/view/start";

const pool = [
  { id: "a", hood: "العليا" }, { id: "b", hood: "العليا" }, { id: "c", hood: "حطين" }, { id: "d", hood: "" },
];

describe("«وين أنت؟» neighbourhoods", () => {
  it("only the city's own neighbourhoods, most places first, blanks dropped", () => {
    expect(hoodsOf(pool, {}).map((h) => [h.name, h.count])).toEqual([["العليا", 2], ["حطين", 1]]);
  });
  it("placed at the centre of live positions; none live → no origin (no times)", () => {
    const live = { a: { etaMin: null, openNow: null, rating: null, loc: { lat: 24, lng: 46 } }, b: { etaMin: null, openNow: null, rating: null, loc: { lat: 25, lng: 47 } } };
    const [olaya, hittin] = hoodsOf(pool, live);
    expect(olaya!.origin).toEqual({ lat: 24.5, lng: 46.5 });
    expect(hittin!.origin).toBeNull();
  });
  it("search ignores «ال» and hamza forms", () => {
    const hs = hoodsOf(pool, {});
    expect(filterHoods(hs, "عليا").map((h) => h.name)).toEqual(["العليا"]);
    expect(filterHoods(hs, "  ").length).toBe(2);
  });
});
