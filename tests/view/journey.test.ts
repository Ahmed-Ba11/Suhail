import { describe, expect, it } from "vitest";
import { journeyCard, nextKinds, nextStops, recentVisit } from "@/lib/view/journey";
import type { LiveMap, PlaceVM } from "@/lib/view/types";

const vm = (o: Partial<PlaceVM>): PlaceVM => ({
  id: "x", city: "riyadh", cat: "cafe", name: "س", nameEn: "", hood: "العليا", about: "", desc: "", fit: [], items: [], pos: [], neg: [],
  spend: null, hours: null, phone: null, web: null, menu: null, reserve: null, nav: null, gpid: null, sub: [], img: null, ...o,
});
const at = (h: number) => new Date(2026, 11, 5, h, 0);

describe("nextKinds: what usually comes after", () => {
  it("after a meal, coffee", () => expect(nextKinds("restaurant", at(21))[0]).toBe("cafe"));
  it("after coffee in the evening, dinner; in the morning, a place to see", () => {
    expect(nextKinds("cafe", at(20))[0]).toBe("restaurant");
    expect(nextKinds("cafe", at(10))[0]).toBe("tourism");
  });
  it("after a sight or an event, coffee", () => {
    expect(nextKinds("tourism", at(16))[0]).toBe("cafe");
    expect(nextKinds("event", at(22))[0]).toBe("cafe");
  });
});

describe("nextStops: the next stop and a ready alternative", () => {
  const prev = vm({ id: "p", cat: "restaurant" });
  const pool = [
    prev,
    vm({ id: "c1" }), vm({ id: "c2" }), vm({ id: "c3" }),
    vm({ id: "shut", hours: "06:00–07:00" }),
    vm({ id: "j", city: "jeddah" }),
    vm({ id: "r", cat: "restaurant" }),
  ];
  it("same city, the chosen kind, never the place you came from", () => {
    const s = nextStops(prev, pool, {}, at(21), "cafe");
    expect(s.map((d) => d.id)).toEqual(["c1", "c2"]);
  });
  it("closed now (our hours or Google's open-now) is skipped", () => {
    const live: LiveMap = { c1: { etaMin: null, openNow: false, rating: null } };
    expect(nextStops(prev, pool, live, at(21), "cafe").map((d) => d.id)).toEqual(["c2", "c3"]);
  });
  it("nearest first when arrival times exist", () => {
    const live: LiveMap = { c3: { etaMin: 3, openNow: true, rating: null }, c2: { etaMin: 9, openNow: true, rating: null } };
    expect(nextStops(prev, pool, live, at(21), "cafe").map((d) => d.id)).toEqual(["c3", "c2"]);
  });
  it("nothing of that kind → empty (the screen offers the other kind)", () => {
    expect(nextStops(prev, pool, {}, at(21), "event")).toEqual([]);
  });
});

describe("recentVisit: the home card shows only for a fresh outing", () => {
  const now = at(21).getTime();
  it("the last place you set out to, within six hours", () => {
    expect(recentVisit([{ id: "a", at: now - 7 * 3600e3 }, { id: "b", at: now - 3600e3 }], now)?.id).toBe("b");
  });
  it("older than six hours, or nothing yet → none", () => {
    expect(recentVisit([{ id: "a", at: now - 7 * 3600e3 }], now)).toBeNull();
    expect(recentVisit([], now)).toBeNull();
  });
});

describe("journeyCard: the line under «كمّل مشوارك»", () => {
  it("names what comes after what", () => {
    expect(journeyCard(vm({ name: "بينيدكت", cat: "restaurant" }), "cafe")).toBe("بعد بينيدكت: قهوة قريبة تكمّل فيها طلعتك.");
  });
});
