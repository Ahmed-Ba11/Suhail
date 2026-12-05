import { describe, expect, it } from "vitest";
import { askQuery, similarTo } from "@/lib/view/place-page";
import type { PlaceVM } from "@/lib/view/types";

const vm = (o: Partial<PlaceVM>): PlaceVM => ({
  id: "x", city: "riyadh", cat: "cafe", name: "س", nameEn: "", hood: "العليا", about: "", desc: "", fit: [], items: [], pos: [], neg: [],
  spend: null, hours: null, phone: null, web: null, menu: null, reserve: null, nav: null, gpid: null, sub: [], img: null, ...o,
});

describe("place page helpers", () => {
  const base = vm({ id: "a" });
  const pool = [base, vm({ id: "b" }), vm({ id: "c" }), vm({ id: "d", cat: "restaurant" }), vm({ id: "e", city: "jeddah" }), vm({ id: "f" }), vm({ id: "g" }), vm({ id: "h" })];

  it("similar: same city and kind, never itself, at most four", () => {
    const s = similarTo(base, pool, {});
    expect(s.map((x) => x.id)).toEqual(["b", "c", "f", "g"]);
  });

  it("similar: nearest first when arrival times are known; unknown keep their order after", () => {
    const live = { g: { etaMin: 5, openNow: null, rating: null }, c: { etaMin: 9, openNow: null, rating: null } };
    expect(similarTo(base, pool, live).map((x) => x.id)).toEqual(["g", "c", "b", "f"]);
  });

  it("ask: a chip carries the place name; typed text names the place it is about", () => {
    expect(askQuery(vm({ name: "بتيل" }), "يناسب الشغل؟", true)).toBe("يناسب الشغل؟ بتيل");
    expect(askQuery(vm({ name: "بتيل" }), "  فيه مواقف؟ ", false)).toBe("عن بتيل: فيه مواقف؟");
  });
});
