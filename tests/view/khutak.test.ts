import { describe, expect, it } from "vitest";
import { khutakDays, khutakLine, paidChoices } from "@/lib/view/khutak";
import type { PlaceVM } from "@/lib/view/types";

const P = (id: string, city = "riyadh", cat: PlaceVM["cat"] = "cafe") => ({ id, name: "مكان " + id, city, cat, img: null, spend: null } as unknown as PlaceVM);
const places = [P("a"), P("b", "riyadh", "restaurant"), P("j", "jeddah")];
// local noon, Thu 2026-12-03
const now = new Date(2026, 11, 3, 12, 0).getTime();
const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();

describe("khutakDays: the city's visits by day, newest first", () => {
  it("groups by local day, names today and yesterday, keeps other cities out", () => {
    const days = khutakDays([
      { id: "a", at: at(1, 18) }, { id: "b", at: at(3, 9, 30) }, { id: "a", at: at(2, 21) }, { id: "j", at: at(3, 10) }, { id: "gone", at: at(3, 11) },
    ], places, "riyadh", now);
    expect(days.map((d) => d.word)).toEqual(["اليوم", "أمس", "الثلاثاء"]);
    expect(days[0]!.items.map((i) => i.place.id)).toEqual(["b"]);
    expect(days[0]!.items[0]!.time).toBe("٩:٣٠ ص");
  });
  it("orders a day's places by time and sums what was paid", () => {
    const [d] = khutakDays([{ id: "a", at: at(3, 11), paid: 40 }, { id: "b", at: at(3, 9), paid: 95 }], places, "riyadh", now);
    expect(d!.items.map((i) => i.place.id)).toEqual(["b", "a"]);
    expect(d!.paid).toBe(135);
    expect(d!.tag).toBe("مكانان · ١٣٥ ر.س");
  });
  it("a day with an unrecorded amount says so", () => {
    const [d] = khutakDays([{ id: "a", at: at(3, 11) }], places, "riyadh", now);
    expect(d!.tag).toBe("مكان واحد · سجّل المبلغ");
  });
});

describe("khutakLine", () => {
  it("counts places and adds spending only when any is recorded", () => {
    const days = khutakDays([{ id: "a", at: at(3, 11), paid: 40 }, { id: "b", at: at(2, 9) }], places, "riyadh", now);
    expect(khutakLine(days)).toBe("مكانان · صرفت ٤٠ ر.س");
    expect(khutakLine(khutakDays([{ id: "a", at: at(3, 11) }], places, "riyadh", now))).toBe("مكان واحد");
  });
});

describe("paidChoices: three likely amounts from the place's range, rounded to 5", () => {
  it("spreads low, middle and high", () => expect(paidChoices({ low: 30, high: 60, exact: false })).toEqual([30, 45, 60]));
  it("a single price gives it and its neighbours", () => expect(paidChoices({ low: 50, high: null, exact: true })).toEqual([40, 50, 60]));
  it("no range: common amounts", () => expect(paidChoices(null)).toEqual([30, 60, 100]));
  it("a free place offers zero first, never the same amount twice", () => {
    expect(paidChoices({ low: 0, high: null })).toEqual([0, 10, 20]);
    expect(paidChoices({ low: 0, high: 30 })).toEqual([0, 15, 30]);
  });
  it("a cheap place gives distinct amounts", () => {
    for (const s of [{ low: 3, high: null }, { low: 1, high: 3 }, { low: 5, high: 6 }]) {
      const c = paidChoices(s);
      expect(new Set(c).size).toBe(c.length);
      expect(c.length).toBeGreaterThanOrEqual(2);
    }
  });
});
