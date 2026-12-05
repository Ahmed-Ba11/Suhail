import { describe, expect, it } from "vitest";
import { hoursLines, hoursToday, hoursView, openState, todayLine } from "@/lib/view/hours";

const at = (d: number, hh: number, mm = 0) => new Date(2026, 11, d, hh, mm); // Dec 2026: 3=Thu, 4=Fri, 7=Mon

describe("hoursToday", () => {
  it("daily range with a Thursday late close", () => {
    expect(hoursToday("13:00–23:30؛ الخميس والجمعة حتى 00:30", at(3, 12))).toEqual({ open: 780, close: 1470 });
    expect(hoursToday("13:00–23:30؛ الخميس والجمعة حتى 00:30", at(7, 12))).toEqual({ open: 780, close: 1410 });
  });
  it("day ranges pick today's segment", () => {
    const t = "السبت–الأربعاء 06:00–00:00؛ الخميس 06:00–00:30؛ الجمعة 08:00–00:30";
    expect(hoursToday(t, at(7, 10))).toEqual({ open: 360, close: 1440 });
    expect(hoursToday(t, at(4, 10))).toEqual({ open: 480, close: 1470 });
  });
  it("ambiguous text returns null", () => {
    expect(hoursToday("الغداء الأحد–الأربعاء 12:30–15:30؛ العشاء يوميًا 18:30–23:00", at(7, 12))).toBeNull();
    expect(hoursToday("حتى 2 صباحًا أو 3 صباحًا بحسب اليوم", at(7, 12))).toBeNull();
    expect(hoursToday(null, at(7, 12))).toBeNull();
  });
});

describe("openState", () => {
  it("open, closed, after-midnight and unknown", () => {
    const t = "السبت–الأربعاء 06:00–00:00؛ الخميس 06:00–00:30؛ الجمعة 08:00–00:30";
    expect(openState(t, at(7, 10))).toEqual({ state: "open", label: "مفتوح · يقفل ١٢:٠٠ ص" });
    expect(openState(t, at(7, 5))).toEqual({ state: "closed", label: "مغلق · يفتح ٦:٠٠ ص" });
    expect(openState("13:00–23:30؛ الخميس والجمعة حتى 00:30", at(4, 0, 15)).state).toBe("open");
    expect(openState("قريبًا", at(7, 10))).toEqual({ state: "unknown", label: "الدوام غير مؤكد" });
  });
  it("crossing midnight: 13:00–01:00 is open at 00:30 the next day", () => {
    expect(openState("13:00–01:00", at(7, 0, 30)).state).toBe("open");
  });
  it("does not invent tomorrow's opening time", () => {
    expect(openState("الاثنين 09:00–17:00", at(7, 23))).toEqual({ state: "closed", label: "مغلق" });
  });
});

describe("hoursLines / todayLine / hoursView", () => {
  it("turns 24h ranges into readable Arabic lines", () => {
    expect(hoursLines("السبت–الأربعاء 06:00–00:00؛ الجمعة 08:00–00:30")).toEqual(["السبت–الأربعاء: ٦:٠٠ ص إلى ١٢:٠٠ ص", "الجمعة: ٨:٠٠ ص إلى ١٢:٣٠ ص"]);
    expect(hoursLines("13:00–23:30؛ الخميس والجمعة حتى 00:30")).toEqual(["يوميًا: ١:٠٠ م إلى ١١:٣٠ م", "الخميس والجمعة: حتى ١٢:٣٠ ص"]);
    expect(hoursLines("9 صباحًا–11 مساءً يوميًا")).toEqual(["يوميًا: ٩:٠٠ ص إلى ١١:٠٠ م"]);
  });
  it("keeps unparseable segments as raw text", () => {
    expect(hoursLines("13:00–23:30؛ الغداء 13:00")).toEqual(["13:00–23:30؛ الغداء 13:00"]);
  });
  it("todayLine gives today's span or null for vague hours", () => {
    expect(todayLine("13:00–23:30؛ الخميس والجمعة حتى 00:30", new Date(2026, 11, 3, 10))).toBe("١:٠٠ م – ١٢:٣٠ ص");
    expect(todayLine("13:00–23:30؛ الخميس والجمعة حتى 00:30", new Date(2026, 11, 1, 10))).toBe("١:٠٠ م – ١١:٣٠ م");
    expect(todayLine("الغداء والعشاء حسب اليوم", new Date(2026, 11, 3, 10))).toBeNull();
    expect(todayLine("", new Date())).toBeNull();
  });
  const FRI = new Date(2026, 11, 4, 12), SAT = new Date(2026, 11, 5, 12);
  it("hoursView: today, closed today, varies, hidden", () => {
    const v = hoursView("9 صباحًا–11 مساءً يوميًا", SAT)!;
    expect([v.label, v.value]).toEqual(["اليوم", "٩:٠٠ ص – ١١:٠٠ م"]);
    expect(v.lines.length).toBeGreaterThan(0);
    expect(hoursView("السبت–الخميس 08:00–23:00", FRI)!.value).toBe("مغلق اليوم");
    expect(hoursView("الغداء 13:00؛ العشاء حتى 00:00 أو 00:30 حسب اليوم؛ راجع جدول الصفحة.", SAT)!.value).toBe("يختلف حسب اليوم");
    expect(hoursView("4 م–2 ص بحسب تقرير صحفي؛ يحتاج تأكيد المنظم", SAT)).toBeNull();
    expect(hoursView(null, SAT)).toBeNull();
  });
  it("a bracketed side note never reaches the UI", () => {
    const t = "السبت–الأربعاء 11:00–00:00؛ الخميس والجمعة 11:00–01:30 (الموقع يعرض توقيتًا إضافيًا غير واضح).";
    const v = hoursView(t, SAT)!;
    expect(v.value).toBe("١١:٠٠ ص – ١٢:٠٠ ص");
    expect(v.lines.every((l) => !/غير واضح|\(/.test(l))).toBe(true);
  });
});
