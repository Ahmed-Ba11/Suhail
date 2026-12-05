import { describe, expect, it } from "vitest";
import { followSort, fromAgent, intent, reply, results, suggest, why } from "@/lib/view/search-local";
import type { LiveMap, PlaceVM } from "@/lib/view/types";

const vm = (o: Partial<PlaceVM>): PlaceVM => ({
  id: "x", city: "riyadh", cat: "cafe", name: "س", nameEn: "", hood: "العليا", about: "", desc: "", fit: [], items: [], pos: [], neg: [],
  spend: null, hours: null, phone: null, web: null, menu: null, reserve: null, nav: null, gpid: null, sub: [], img: null, ...o,
});
const live = (m: Record<string, number>): LiveMap =>
  Object.fromEntries(Object.entries(m).map(([k, etaMin]) => [k, { etaMin, openNow: null, rating: null }]));

const A = vm({ id: "a", name: "قهوة الهدوء", nameEn: "Calm Coffee", pos: ["جلسات هادية", "قهوة ممتازة", "خدمة سريعة"], spend: { low: 40, high: 60, exact: false } });
const B = vm({ id: "b", name: "بن الحي", pos: ["قريب"], spend: { low: 20, high: 30, exact: false } });
const C = vm({ id: "c", name: "مقهى الزاوية", pos: [], spend: null, desc: "مقهى صغير." });
const R = vm({ id: "r", cat: "restaurant", name: "مطعم نجد", pos: ["كبسة لذيذة"], spend: { low: 60, high: 90, exact: false } });
const POOL = [A, B, C, R];

describe("intent", () => {
  it("a place name is a name intent", () => {
    expect(intent("بن الحي", POOL)).toEqual({ kind: "name", place: B });
    expect(intent("calm", POOL)).toMatchObject({ kind: "name", place: A });
  });
  it("describes: category, quiet, work, cheap, near", () => {
    expect(intent("قهوة هادية أقدر أشتغل فيها", POOL)).toEqual({ kind: "describe", cat: "cafe", quiet: true, work: true, cheap: false, near: false });
    expect(intent("عشاء نجدي قريب", POOL)).toMatchObject({ cat: "restaurant", near: true });
    expect(intent("مكان حلو", POOL)).toMatchObject({ cat: null });
  });
});

describe("results", () => {
  it("with live ETA: الأنسب لك, الأقرب, الأوفر — no duplicates", () => {
    const r = results(intent("قهوة هادية", POOL), POOL, live({ a: 9, b: 12, c: 4 }), null);
    expect(r.map((x) => [x.d.id, x.lab])).toEqual([["a", "الأنسب لك"], ["c", "الأقرب"], ["b", "الأوفر"]]);
  });
  it("without ETA: never labels «الأقرب»; fills with the next best", () => {
    const r = results(intent("قهوة", POOL), POOL, {}, null);
    expect(r.map((x) => x.lab)).not.toContain("الأقرب");
    expect(r).toHaveLength(3);
    expect(new Set(r.map((x) => x.d.id)).size).toBe(3);
  });
  it("near re-sort uses only known ETAs; none known → empty", () => {
    expect(results(intent("قهوة", POOL), POOL, live({ a: 9, b: 3 }), "near").map((x) => [x.d.id, x.lab])).toEqual([["b", "الأقرب"], ["a", null]]);
    expect(results(intent("قهوة", POOL), POOL, {}, "near")).toEqual([]);
  });
  it("cheap re-sort skips unknown spend", () => {
    expect(results(intent("قهوة", POOL), POOL, {}, "cheap").map((x) => [x.d.id, x.lab])).toEqual([["b", "الأوفر"], ["a", null]]);
  });
  it("name: the match first, then two of the same category", () => {
    const r = results(intent("مطعم نجد", POOL), POOL, {}, null);
    expect(r[0]).toEqual({ d: R, lab: "المطابق" });
    expect(r.slice(1).every((x) => x.d.cat === "restaurant")).toBe(true);
  });
});

describe("copy", () => {
  it("why: label reason or praise or description", () => {
    expect(why(A, null)).toBe("يمدحون فيه جلسات هادية وقهوة ممتازة.");
    expect(why(C, null)).toBe("مقهى صغير.");
    expect(why(A, "الأوفر")).toBe("أقل صرف تقديري بين الخيارات.");
  });
  it("reply names the three only when all three labels exist", () => {
    const it3 = intent("قهوة هادية", POOL);
    expect(reply(it3, "الرياض", ["الأنسب لك", "الأقرب", "الأوفر"], null)).toBe("فهمت إنك تبي كافيه هادي في الرياض. اخترت لك ثلاثة: الأنسب لطلبك، والأقرب، والأوفر.");
    expect(reply(it3, "الرياض", ["الأنسب لك", "الأوفر", null], null)).toBe("فهمت إنك تبي كافيه هادي في الرياض. اخترت لك ثلاثة، أولها الأنسب لطلبك.");
    expect(reply(it3, "الرياض", ["الأنسب لك"], null)).toBe("فهمت إنك تبي كافيه هادي في الرياض. لقيت خيار واحد بس يناسب طلبك.");
  });
  it("followSort reads «أقرب» and «أرخص»", () => {
    expect(followSort("أبغى أقرب")).toBe("near");
    expect(followSort("شي أرخص")).toBe("cheap");
    expect(followSort("بجلسات برا")).toBeNull();
    expect(followSort("الأقرب")).toBe("near");
    expect(followSort("أبغى شي أوفر")).toBe("cheap");
  });

  it("a new request that mentions «أقرب» is a new request, not a re-sort", () => {
    expect(followSort("أقرب مطعم بحري")).toBeNull();
    expect(followSort("كافيه أرخص فيه جلسات")).toBeNull();
  });
});

describe("suggest", () => {
  it("places by name from 2 letters, phrases that contain the text", () => {
    const s = suggest("بن", POOL);
    expect(s.places.map((p) => p.id)).toEqual(["b"]);
    expect(suggest("قهوة", POOL).phrases.length).toBeGreaterThan(0);
    expect(suggest("قهوة مختصة قريبة", POOL).phrases).not.toContain("قهوة مختصة قريبة");
  });
  it("long text → hint only", () => {
    expect(suggest("أبغى مكان هادي أشتغل فيه وفيه قهوة حلوة", POOL).long).toBe(true);
  });
});

describe("fromAgent", () => {
  it("keeps only known places of the city, in the agent's order", () => {
    expect(fromAgent(["r", "zz", "a"], POOL).map((x) => x.d.id)).toEqual(["r", "a"]);
  });
});
