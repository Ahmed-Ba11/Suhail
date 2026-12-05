/**
 * خطاك (flows §9): the places the user recorded, by day, newest first. Only this city's places; a visit whose place
 * is gone from our guide is left out. A day shows its count and what was paid, or «سجّل المبلغ» when any is missing.
 */
import { AR, clock, placesCount } from "./format";
import type { PlaceVM } from "./types";

export type Visit = { id: string; at: number; paid?: number };
export type KhutakItem = { visit: Visit; place: PlaceVM; time: string };
export type KhutakDay = { key: string; word: string; items: KhutakItem[]; paid: number; missing: boolean; tag: string };

const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
export const dayKey = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
export const riyal = (n: number) => AR(Math.round(n)) + " ر.س";

function dayWord(t: number, now: number): string {
  const k = dayKey(t);
  if (k === dayKey(now)) return "اليوم";
  const y = new Date(now); y.setDate(y.getDate() - 1);
  if (k === dayKey(y.getTime())) return "أمس";
  const d = new Date(t);
  // within the last week the weekday is enough; older days carry their date
  return now - t < 6 * 864e5 ? DAYS[d.getDay()]! : `${DAYS[d.getDay()]} ${AR(d.getDate())}/${AR(d.getMonth() + 1)}`;
}

export function khutakDays(visits: Visit[], places: PlaceVM[], city: string, now: number): KhutakDay[] {
  const byId = new Map(places.filter((p) => p.city === city).map((p) => [p.id, p]));
  const groups = new Map<string, KhutakItem[]>();
  for (const v of visits) {
    const place = byId.get(v.id);
    if (!place) continue;
    const d = new Date(v.at);
    const k = dayKey(v.at);
    groups.set(k, [...(groups.get(k) ?? []), { visit: v, place, time: clock(d.getHours() * 60 + d.getMinutes()) }]);
  }
  return [...groups.entries()]
    .map(([key, items]) => {
      items.sort((a, b) => a.visit.at - b.visit.at);
      const paid = items.reduce((s, i) => s + (i.visit.paid ?? 0), 0);
      const missing = items.some((i) => i.visit.paid == null);
      return { key, word: dayWord(items[0]!.visit.at, now), items, paid, missing, tag: placesCount(items.length) + " · " + (missing ? "سجّل المبلغ" : riyal(paid)) };
    })
    .sort((a, b) => b.items[0]!.visit.at - a.items[0]!.visit.at);
}

/** «مكانان · صرفت ٤٠ ر.س»: spending only when any amount is recorded */
export function khutakLine(days: KhutakDay[]): string {
  const n = days.reduce((s, d) => s + d.items.length, 0);
  const paid = days.reduce((s, d) => s + d.paid, 0);
  return placesCount(n) + (paid > 0 ? " · صرفت " + riyal(paid) : "");
}

const r5 = (n: number) => Math.max(0, Math.round(n / 5) * 5);
/** one price: it and its neighbours, a step of about a fifth (at least 5); a free place starts at zero */
function around(p: number): number[] {
  if (p <= 0) return [0, 10, 20];
  const c = Math.max(5, r5(p)), step = Math.max(5, r5(p * 0.2));
  return [...new Set([Math.max(0, c - step), c, c + step])];
}
/** two or three distinct likely amounts per person from the place's range */
export function paidChoices(spend: { low: number; high: number | null; exact?: boolean } | null): number[] {
  if (!spend) return [30, 60, 100];
  const lo = Math.max(0, spend.low), hi = Math.max(lo, spend.high ?? lo);
  if (hi === lo) return around(lo);
  const c = [...new Set([r5(lo), r5((lo + hi) / 2), r5(hi)])];
  return c.length >= 2 ? c : around((lo + hi) / 2);
}
