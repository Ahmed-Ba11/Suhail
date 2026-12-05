import { describe, expect, it } from "vitest";
import { activeCount, BUDGET_CAP, effective, filterAvail, filterLabel, NO_FILTER, passes } from "@/lib/view/list-filter";
import type { PlaceVM } from "@/lib/view/types";

const base: PlaceVM = {
  id: "a", city: "riyadh", cat: "cafe", name: "أ", nameEn: "A", hood: "العليا", about: "", desc: "", fit: [], items: [], pos: [], neg: [],
  spend: null, hours: null, phone: null, web: null, menu: null, reserve: null, nav: null, gpid: null, sub: [], img: null,
};
const p = (o: Partial<PlaceVM>): PlaceVM => ({ ...base, ...o });
const now = new Date("2026-12-05T18:00:00+03:00");

describe("list filter", () => {
  it("no filter passes everything", () => {
    expect(passes(p({}), undefined, now, NO_FILTER)).toBe(true);
    expect(activeCount(NO_FILTER)).toBe(0);
  });

  it("budget keeps only places with a known spend under the cap", () => {
    const f = { ...NO_FILTER, budget: true };
    expect(passes(p({ spend: { low: 60, high: 90, exact: false } }), undefined, now, f)).toBe(true);
    expect(passes(p({ spend: { low: BUDGET_CAP, high: 150, exact: false } }), undefined, now, f)).toBe(false);
    expect(passes(p({ spend: null }), undefined, now, f)).toBe(false); // unknown never passes as cheap
  });

  it("«مفتوح الحين» trusts live openNow first, never guesses when unknown", () => {
    const f = { ...NO_FILTER, open: true };
    expect(passes(p({}), { etaMin: null, rating: null, openNow: true }, now, f)).toBe(true);
    expect(passes(p({}), { etaMin: null, rating: null, openNow: false }, now, f)).toBe(false);
    expect(passes(p({ hours: null }), undefined, now, f)).toBe(false);
  });

  it("type matches any chosen type", () => {
    const f = { ...NO_FILTER, type: ["مختصة"] };
    const types = filterAvail([p({ sub: ["قهوة مختصة"] }), p({ id: "b", sub: [] })], {}, now).types;
    expect(types.length).toBe(1);
    const g = { ...NO_FILTER, type: [types[0]!] };
    expect(passes(p({ sub: ["قهوة مختصة"] }), undefined, now, g)).toBe(true);
    expect(passes(p({ id: "b", sub: [] }), undefined, now, g)).toBe(false);
    expect(passes(p({ sub: [] }), undefined, now, f)).toBe(false);
  });

  it("offers a group only when some place can answer it", () => {
    const none = filterAvail([p({}), p({ id: "b" })], {}, now);
    expect(none).toMatchObject({ hasOpen: false, hasBudget: false });
    const some = filterAvail([p({ spend: { low: 40, high: 60, exact: false } }), p({ id: "b" })], { b: { etaMin: null, rating: null, openNow: true } }, now);
    expect(some).toMatchObject({ hasOpen: true, hasBudget: true });
  });

  it("a choice the list can no longer answer is dropped (city or live data changed)", () => {
    const f = { type: ["قهوة مختصة", "غير موجود"], budget: true, open: true };
    expect(effective(f, { types: ["قهوة مختصة"], hasOpen: false, hasBudget: true })).toEqual({ type: ["قهوة مختصة"], budget: true, open: false });
  });

  it("names the active count in Arabic", () => {
    expect(filterLabel(0)).toBe("تصفية");
    expect(filterLabel(1)).toBe("تصفية، خيار واحد مفعّل");
    expect(filterLabel(2)).toBe("تصفية، خياران مفعّلان");
    expect(filterLabel(3)).toBe("تصفية، ٣ خيارات مفعّلة");
  });

  it("counts active choices", () => {
    expect(activeCount({ type: ["x", "y"], budget: true, open: true })).toBe(4);
  });
});
