import { describe, expect, it } from "vitest";
import { actions, directionsUrl, factCells, mapsUrl, ratingLabel, simReason, sortItems, sortOpts, typeOf, typeOpts } from "@/lib/view/facts";
import type { PlaceVM } from "@/lib/view/types";

const THU10 = new Date(2026, 11, 3, 10);
const vm = (o: Partial<PlaceVM>): PlaceVM => ({
  id: "x", city: "riyadh", cat: "cafe", name: "س", nameEn: "", hood: "العليا", about: "", desc: "", fit: [], items: [], pos: [], neg: [],
  spend: null, hours: null, phone: null, web: null, menu: null, reserve: null, nav: null, gpid: null, sub: [], img: null, ...o,
});

describe("factCells", () => {
  it("no live ETA → no arrival cell (never invented)", () => {
    expect(factCells(vm({}), null, THU10)).toEqual([]);
  });
  it("live ETA → «≈ N د» بالسيارة", () => {
    const [c] = factCells(vm({}), { etaMin: 7, openNow: null, rating: null }, THU10);
    expect(c).toMatchObject({ key: "eta", value: "≈ ٧ د", label: "بالسيارة", approx: true });
  });
  it("estimated spend: ≈ low–high للشخص", () => {
    const s = factCells(vm({ spend: { low: 100, high: 140, exact: false } }), null, THU10).find((x) => x.key === "spend")!;
    expect([s.value, s.label, s.approx]).toEqual(["≈ ١٠٠–١٤٠", "للشخص", true]);
  });
  it("exact published price has no ≈", () => {
    const s = factCells(vm({ spend: { low: 50, high: null, exact: true } }), null, THU10).find((x) => x.key === "spend")!;
    expect([s.value, s.approx]).toEqual(["٥٠", false]);
  });
  it("hours: open with closing time; vague → no cell, never «غير مؤكد»", () => {
    const h = factCells(vm({ hours: "09:00–23:00" }), null, THU10).find((x) => x.key === "hours")!;
    expect([h.value, h.label, h.state]).toEqual(["مفتوح", "يقفل ١١:٠٠ م", "open"]);
    const v = factCells(vm({ hours: "الغداء والعشاء حسب اليوم" }), null, THU10);
    expect(v.some((x) => x.key === "hours")).toBe(false);
    expect(JSON.stringify(v)).not.toContain("غير مؤكد");
  });
  it("live openNow wins over file hours", () => {
    const h = factCells(vm({ hours: "09:00–23:00" }), { etaMin: null, openNow: false, rating: null }, THU10).find((x) => x.key === "hours")!;
    expect([h.value, h.state]).toEqual(["مغلق", "closed"]);
  });
});

describe("links and labels", () => {
  it("actions keep only real links", () => {
    const a = actions(vm({ phone: "920035739", menu: "https://x.example/m", reserve: "https://eatapp.co/r" }));
    expect(a.map((x) => x.k)).toEqual(["call", "reserve"]);
    expect(a[0]!.href).toBe("tel:920035739");
  });
  it("mapsUrl uses the stored place_id only", () => {
    expect(mapsUrl({ name: "روكا", gpid: "ChIJabc" })).toBe("https://www.google.com/maps/search/?api=1&query=%D8%B1%D9%88%D9%83%D8%A7&query_place_id=ChIJabc");
    expect(mapsUrl({ name: "روكا", gpid: null })).toBeNull();
  });
  it("ratingLabel only for a real 1–5 rating", () => {
    expect(ratingLabel(4.6)).toBe("٤٫٦");
    expect(ratingLabel(null)).toBeNull();
    expect(ratingLabel(7)).toBeNull();
  });
  it("simReason: shared fit, then lower known spend, then same kind", () => {
    const base = vm({ fit: ["عوائل", "جلسات خارجية"], spend: { low: 60, high: null, exact: false } });
    expect(simReason(base, vm({ fit: ["جلسات خارجية"], spend: { low: 90, high: null, exact: false } }))).toBe("مثله: جلسات خارجية");
    expect(simReason(base, vm({ spend: { low: 40, high: null, exact: false } }))).toBe("صرفه أقل");
    expect(simReason(base, vm({}))).toBe("من نفس النوع");
  });
});

describe("types and sorting", () => {
  it("typeOf folds subcategories; ambience tags are not types", () => {
    expect(typeOf(vm({ cat: "restaurant", sub: ["ستيك", "تركي"] }))).toEqual(["شرقي ومشاوي", "ستيك"]);
    expect(typeOf(vm({ cat: "cafe", sub: ["قهوة مختصة", "عمل ومذاكرة"] }))).toEqual(["قهوة مختصة"]);
  });
  it("typeOpts: only types that split the list, most common first", () => {
    const L = [vm({ cat: "restaurant", sub: ["برجر"] }), vm({ cat: "restaurant", sub: ["برجر", "أمريكي"] }), vm({ cat: "restaurant", sub: ["لبناني"] }), vm({ cat: "restaurant" })];
    expect(typeOpts(L)).toEqual(["برجر", "شرقي ومشاوي"]);
  });
  it("sortOpts adds top rated only with ≥2 ratings", () => {
    expect(sortOpts([null, null]).map((o) => o.value)).toEqual(["cheap", "near"]);
    expect(sortOpts([4.5, 4.1]).map((o) => o.value)).toEqual(["rated", "cheap", "near"]);
  });
  it("sortItems near: known ETA first ascending, unknown keep order at the end", () => {
    const a = vm({ id: "a" }), b = vm({ id: "b" }), c = vm({ id: "c" });
    const live = { a: { etaMin: 12, openNow: null, rating: null }, c: { etaMin: 4, openNow: null, rating: null } };
    expect(sortItems([a, b, c], live, "near").map((x) => x.id)).toEqual(["c", "a", "b"]);
  });
  it("sortItems cheap: known spend ascending, unknown last", () => {
    const a = vm({ id: "a", spend: { low: 80, high: null, exact: false } }), b = vm({ id: "b" }), c = vm({ id: "c", spend: { low: 20, high: 40, exact: false } });
    expect(sortItems([a, b, c], {}, "cheap").map((x) => x.id)).toEqual(["c", "a", "b"]);
  });
});

describe("directionsUrl: «دلّني» opens Google Maps directions (the app on iPhone when installed)", () => {
  it("builds directions from the stored place_id first", () => {
    expect(directionsUrl({ name: "روكا ميدتاون", gpid: "ChIJ12", fallback: "https://maps.app.goo.gl/x" })).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent("روكا ميدتاون") + "&destination_place_id=ChIJ12&travelmode=driving");
  });
  it("without a place_id, uses our own navigation link when it is a real web link", () => {
    expect(directionsUrl({ name: "x", gpid: null, fallback: "https://maps.app.goo.gl/x" })).toBe("https://maps.app.goo.gl/x");
    expect(directionsUrl({ name: "x", gpid: null, fallback: "javascript:alert(1)" })).toBeNull();
  });
  it("with neither, nothing (the button hides)", () => expect(directionsUrl({ name: "x", gpid: null, fallback: null })).toBeNull());
});
