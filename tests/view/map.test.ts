import { describe, expect, it } from "vitest";
import { mapList, pinLabel, toggleCat } from "@/lib/view/map";
import type { LiveMap, PlaceVM } from "@/lib/view/types";

const vm = (o: Partial<PlaceVM>): PlaceVM => ({
  id: "x", city: "riyadh", cat: "cafe", name: "س", nameEn: "", hood: "العليا", about: "", desc: "", fit: [], items: [], pos: [], neg: [],
  spend: null, hours: null, phone: null, web: null, menu: null, reserve: null, nav: null, gpid: null, sub: [], img: null, ...o,
});

describe("pinLabel: what the pin says", () => {
  it("the per-person spend, in Arabic digits", () => {
    expect(pinLabel(vm({ spend: { low: 45, high: 60, exact: false } }))).toBe("٤٥ ر.س");
  });
  it("no spend we can back → the place's kind, never a made-up price", () => {
    expect(pinLabel(vm({ cat: "event", spend: null }))).toBe("فعالية");
  });
});

describe("mapList: the places on the map", () => {
  const pool = [
    vm({ id: "a" }), vm({ id: "b", cat: "restaurant" }), vm({ id: "c", cat: "event" }), vm({ id: "j", city: "jeddah" }),
  ];
  it("the chosen city only; no kind chosen → every kind", () => {
    expect(mapList(pool, "riyadh", [], {}).map((d) => d.id)).toEqual(["a", "b", "c"]);
  });
  it("the chosen kinds only", () => {
    expect(mapList(pool, "riyadh", ["restaurant", "event"], {}).map((d) => d.id)).toEqual(["b", "c"]);
  });
  it("nearest first when we have arrival times; unknown times go last", () => {
    const live: LiveMap = { a: { etaMin: 20, openNow: null, rating: null }, c: { etaMin: 5, openNow: null, rating: null } };
    expect(mapList(pool, "riyadh", [], live).map((d) => d.id)).toEqual(["c", "a", "b"]);
  });
});

describe("toggleCat: kind chips are multi-select", () => {
  it("adds and removes", () => {
    expect(toggleCat([], "cafe")).toEqual(["cafe"]);
    expect(toggleCat(["cafe", "event"], "cafe")).toEqual(["event"]);
  });
});
