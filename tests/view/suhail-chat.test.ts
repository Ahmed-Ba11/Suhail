import { describe, expect, it } from "vitest";
import { greeting, timeIdeas, turnFrom } from "@/lib/view/suhail-chat";
import type { PlaceVM } from "@/lib/view/types";

const vm = (o: Partial<PlaceVM>): PlaceVM => ({
  id: "x", city: "riyadh", cat: "cafe", name: "س", nameEn: "", hood: "العليا", about: "", desc: "وصف", fit: [], items: [], pos: [], neg: [],
  spend: null, hours: null, phone: null, web: null, menu: null, reserve: null, nav: null, gpid: null, sub: [], img: null, ...o,
});
const at = (h: number) => new Date(2026, 11, 5, h, 0);

describe("greeting", () => {
  it("morning until noon, evening after", () => {
    expect(greeting(at(8))).toBe("صباح الخير");
    expect(greeting(at(21))).toBe("مساء الخير");
    expect(greeting(at(2))).toBe("مساء الخير");
  });
});

describe("timeIdeas: four starters that fit the hour and the city", () => {
  it("morning asks for breakfast, night for dinner; always ends with the city's news", () => {
    const m = timeIdeas(at(8), "مكة"), n = timeIdeas(at(21), "مكة");
    expect(m).toHaveLength(4);
    expect(n).toHaveLength(4);
    expect(m.join(" ")).toMatch(/فطور/);
    expect(n.join(" ")).toMatch(/عشا/);
    expect(m[3]).toBe("وش الجديد في مكة؟");
  });
});

describe("turnFrom: one answer as a chat turn", () => {
  const pool = [vm({ id: "a", name: "ريشيو" }), vm({ id: "b", name: "بينيدكت", cat: "restaurant" }), vm({ id: "c" })];
  it("Suhail's reply keeps its text and its places in its order (unknown ids dropped)", () => {
    const t = turnFrom({ kind: "reply", text: "جرّب ريشيو.", ids: ["c", "zz", "a"] }, "قهوة", pool, {}, "الرياض");
    expect(t.text).toBe("جرّب ريشيو.");
    expect(t.items.map((d) => d.id)).toEqual(["c", "a"]);
    expect(t.note).toBeNull();
  });
  it("busy: our own picks, and it says so", () => {
    const t = turnFrom({ kind: "local", why: "busy" }, "قهوة هادية", pool, {}, "الرياض");
    expect(t.items.length).toBeGreaterThan(0);
    expect(t.items.every((d) => d.cat === "cafe")).toBe(true);
    expect(t.note).toMatch(/مشغول/);
  });
  it("offline says it differently", () => {
    expect(turnFrom({ kind: "local", why: "offline" }, "قهوة", pool, {}, "الرياض").note).toMatch(/اتصال/);
  });
  it("nothing fits: an honest line and a next step, no cards", () => {
    const t = turnFrom({ kind: "reply", text: "", ids: [] }, "مطعم ياباني", [], {}, "الرياض");
    expect(t.items).toEqual([]);
    expect(t.text).toMatch(/ما لقيت/);
  });
  it("at most four cards", () => {
    const many = Array.from({ length: 8 }, (_, i) => vm({ id: "p" + i }));
    expect(turnFrom({ kind: "reply", text: "x", ids: many.map((d) => d.id) }, "q", many, {}, "الرياض").items).toHaveLength(4);
  });
});
