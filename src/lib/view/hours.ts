/* Place hours: only simple, explicit schedules become open/closed; anything vague is "unknown".
   Ported from design/prototype/src-v25/app-core-v2.js (tested there and in tests/view/hours.test.ts). */
import { clock } from "./format";

const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const VAGUE = /الغداء|العشاء|\sأو\s|حسب|راجع|صباح|مساء|ظهر|يحتاج|غير واضح|الويكند|أيام الأسبوع|منتصف/;
const UNCONF = /يحتاج تأكيد|تقرير صحفي/;
const AMPM = /(\d{1,2})(?::(\d\d))?\s*(صباحًا|صباحا|ص|ظهرًا|ظهرا|مساءً|مساء|م)(?![ء-ي])/g;
const mm = (h: string, m: string) => +h * 60 + +m;
const DAY = 864e5;

export interface Span { open: number; close: number }

/** null = every day; undefined = could not read the days. */
function dayset(s: string): number[] | null | undefined {
  s = s.replace(/من|إلى/g, (m) => (m === "إلى" ? "–" : "")).trim();
  if (!s || /يومي/.test(s)) return null;
  const r = s.match(/(\S+)\s*–\s*(\S+)/);
  if (r) {
    const a = DAYS.indexOf(r[1]!), b = DAYS.indexOf(r[2]!);
    if (a < 0 || b < 0) return undefined;
    const out: number[] = [];
    for (let i = a; ; i = (i + 1) % 7) { out.push(i); if (i === b) break; }
    return out;
  }
  const ds = s.split(/\s*و\s*|\s+/).map((x) => DAYS.indexOf(x.replace(/^و/, "")));
  return ds.length && ds.every((d) => d >= 0) ? ds : undefined;
}

/** Hours as the UI may show them: hedged text → null; bracketed side notes dropped; Arabic 12h → 24h. */
function cleanHours(text: string | null): string | null {
  if (!text || UNCONF.test(text)) return null;
  return text
    .replace(/\s*\([^)]*\)\.?/g, "")
    .replace(/منتصف الليل/g, "00:00")
    .replace(AMPM, (_, h: string, m = "00", p: string) => {
      let hh = +h % 12;
      if (/^(م|مساء|ظهر)/.test(p)) hh += 12;
      return String(hh).padStart(2, "0") + ":" + m;
    })
    .replace(/\s*–\s*/g, "–")
    .trim();
}

export function hoursToday(raw: string | null, date: Date): Span | null {
  const text = cleanHours(raw);
  if (!text || VAGUE.test(text)) return null;
  const day = date.getDay();
  let base: Span | null = null, hit: Span | null = null;
  for (const seg of text.split("؛").map((s) => s.replace(/يوميًا|يوميا/g, "").trim())) {
    const full = seg.match(/(\d\d):(\d\d)–(\d\d):(\d\d)/), until = seg.match(/حتى\s*(\d\d):(\d\d)/);
    const m = full ?? until;
    if (!m) return null;
    const ds = dayset(seg.slice(0, m.index));
    if (ds === undefined) return null;
    const prev: Span | null = hit ?? base;
    const open: number | undefined = full ? mm(full[1]!, full[2]!) : prev?.open;
    if (open == null) return null;
    let close = full ? mm(full[3]!, full[4]!) : mm(until![1]!, until![2]!);
    if (close <= open) close += 1440;
    const v: Span = { open, close };
    if (ds === null) { if (!base) base = v; else return null; }
    else if (ds.includes(day)) hit = v;
  }
  return hit ?? base;
}

export type OpenState = { state: "open" | "closed" | "unknown"; label: string };

export function openState(text: string | null, date: Date): OpenState {
  const now = date.getHours() * 60 + date.getMinutes();
  const t = hoursToday(text, date);
  if (!t) return { state: "unknown", label: "الدوام غير مؤكد" };
  const y = hoursToday(text, new Date(date.getTime() - DAY));
  if (y && y.close > 1440 && now < y.close - 1440) return { state: "open", label: "مفتوح · يقفل " + clock(y.close) };
  if (now >= t.open && now < t.close) return { state: "open", label: "مفتوح · يقفل " + clock(t.close) };
  const nx = now < t.open ? t : hoursToday(text, new Date(date.getTime() + DAY));
  return { state: "closed", label: nx ? "مغلق · يفتح " + clock(nx.open) : "مغلق" };
}

/** Hours text → readable lines (12h, Arabic digits). Unparsed text is returned as-is, never rewritten. */
export function hoursLines(raw: string | null): string[] {
  const text = cleanHours(raw) ?? raw;
  if (!text) return [];
  const t = (s: string) => { const [h, m] = s.split(":"); return clock(mm(h!, m!)); };
  const segs = text.split("؛").map((s) => s.trim()).filter(Boolean);
  if (!segs.every((s) => /\d\d:\d\d–\d\d:\d\d|حتى\s*\d\d:\d\d/.test(s))) return [text];
  return segs.map((s) => {
    const r = s.match(/(\d\d:\d\d)–(\d\d:\d\d)/), u = s.match(/حتى\s*(\d\d:\d\d)/);
    const m = (r ?? u)!;
    const days = s.slice(0, m.index).replace(/[:،]\s*$/, "").trim() || "يوميًا";
    return days + ": " + (r ? t(r[1]!) + " إلى " + t(r[2]!) : "حتى " + t(u![1]!)) + s.slice(m.index! + m[0].length).replace(/^\s*يوميًا/, "");
  });
}

export function todayLine(text: string | null, date: Date): string | null {
  const t = hoursToday(text, date);
  return t ? clock(t.open) + " – " + clock(t.close) : null;
}

/** The hours row on the place page, or null (row hidden). Never states what the data does not say. */
export function hoursView(raw: string | null, date: Date): { label: string; value: string; lines: string[] } | null {
  const today = todayLine(raw, date);
  const week = [0, 1, 2, 3, 4, 5, 6].some((i) => hoursToday(raw, new Date(date.getTime() + i * DAY)));
  const lines = week ? hoursLines(raw) : [];
  if (today) return { label: "اليوم", value: today, lines };
  if (week) return { label: "اليوم", value: "مغلق اليوم", lines };
  if (raw && !UNCONF.test(raw) && /حسب اليوم/.test(raw)) return { label: "الدوام", value: "يختلف حسب اليوم", lines: [] };
  return null;
}
