/**
 * Local search over our own reviewed places (ported from prototype app-core.js). Used for suggestions, for
 * «أبغى أقرب / شي أرخص» re-sorting, and when Suhail is busy or offline. Arrival time comes only from live
 * ETAs: with no ETA nothing is labelled «الأقرب» and nothing is sorted by distance.
 */
import type { CityId } from "../data/types";
import { norm } from "./format";
import type { LiveMap, PlaceVM } from "./types";

export const IDEAS: Record<CityId, string[]> = {
  riyadh: ["قهوة هادية أقدر أشتغل فيها", "عشاء نجدي قريب", "مطعم يناسب جمعة الربع"],
  jeddah: ["قهوة مختصة قريبة", "عشاء على البحر", "كافيه بجلسة هادية"],
  makkah: ["قهوة مختصة في العوالي", "عشاء عائلي قريب", "حلا وقهوة بعد العشاء"],
};
const PHRASES = ["قهوة مختصة قريبة", "قهوة هادية أقدر أشتغل فيها", "قهوة وحلا", "قهوة بجلسات خارجية", "عشاء عائلي قريب", "عشاء هادي لشخصين",
  "عشاء على البحر", "مطعم سعره معقول", "مطعم يناسب جمعة الربع", "فطور متأخر"];

export type Intent =
  | { kind: "name"; place: PlaceVM }
  | { kind: "describe"; cat: "cafe" | "restaurant" | null; quiet: boolean; work: boolean; cheap: boolean; near: boolean };
export type Sort = "near" | "cheap" | null;
export type Label = "المطابق" | "الأنسب لك" | "الأقرب" | "الأوفر";
export type Ranked = { d: PlaceVM; lab: Label | null };

export function intent(q: string, pool: PlaceVM[]): Intent {
  const t = norm(q), lt = t.toLowerCase();
  const cafe = /قهو|كافي|كوفي|حلا|شتغل|مذاكر/.test(t), food = /عشا|غدا|مطعم|فطور|اكل|أكل|نجدي|بحري|جمعة/.test(t);
  // a name prefix counts only when the text is not a description: «قهوة» is a wish, not «قهوة الهدوء»
  const prefixOk = t.length >= 3 && !cafe && !food;
  const place = pool.find((p) => {
    const en = p.nameEn.toLowerCase();
    return (p.name.length > 2 && t.includes(p.name)) || (en && (lt.includes(en) || (prefixOk && en.startsWith(lt)))) || (prefixOk && p.name.startsWith(t));
  });
  if (place) return { kind: "name", place };
  return {
    kind: "describe", cat: cafe && !food ? "cafe" : food && !cafe ? "restaurant" : null,
    quiet: /هاد|هدو/.test(t), work: /شتغل|مذاكر|لابتوب/.test(t), cheap: /رخيص|أرخص|ارخص|معقول|اوفر|أوفر/.test(t), near: /قريب|أقرب|اقرب/.test(t),
  };
}

const eta = (d: PlaceVM, live: LiveMap) => live[d.id]?.etaMin ?? null;
const lab = (i: number, l: Label): Ranked["lab"] => (i ? null : l);

function rank(cat: string | null, quiet: boolean, work: boolean, pool: PlaceVM[], live: LiveMap, sort: Sort): Ranked[] {
  const set = pool.filter((p) => !cat || p.cat === cat);
  if (sort === "near") {
    return set.filter((p) => eta(p, live) != null).sort((a, b) => eta(a, live)! - eta(b, live)!).slice(0, 3).map((d, i) => ({ d, lab: lab(i, "الأقرب") }));
  }
  if (sort === "cheap") return set.filter((p) => p.spend).sort((a, b) => a.spend!.low - b.spend!.low).slice(0, 3).map((d, i) => ({ d, lab: lab(i, "الأوفر") }));
  const kw = [quiet && /هاد|هدو|جلس/, work && /عمل|شغل|هاد|جلس/].filter((x): x is RegExp => !!x);
  const score = (p: PlaceVM) => p.pos.length + kw.reduce((a, r) => a + (r.test(p.pos.join(" ") + p.desc) ? 3 : 0), 0) - (eta(p, live) ?? 0) * 0.05;
  const byScore = [...set].sort((a, b) => score(b) - score(a));
  const best = byScore[0];
  if (!best) return [];
  const near = set.filter((p) => p !== best && eta(p, live) != null).sort((a, b) => eta(a, live)! - eta(b, live)!)[0];
  const cheap = set.filter((p) => p !== best && p !== near && p.spend).sort((a, b) => a.spend!.low - b.spend!.low)[0];
  const out: Ranked[] = [{ d: best, lab: "الأنسب لك" }];
  if (near) out.push({ d: near, lab: "الأقرب" });
  if (cheap) out.push({ d: cheap, lab: "الأوفر" });
  for (const p of byScore) if (out.length < 3 && !out.some((r) => r.d === p)) out.push({ d: p, lab: null });
  return out;
}

export function results(it: Intent, pool: PlaceVM[], live: LiveMap, sort: Sort): Ranked[] {
  if (it.kind === "name") {
    const others = rank(it.place.cat, false, false, pool, live, null).filter((r) => r.d !== it.place).slice(0, 2);
    return [{ d: it.place, lab: "المطابق" }, ...others.map((r) => ({ d: r.d, lab: null }))];
  }
  return rank(it.cat, it.quiet, it.work, pool, live, sort);
}

export function why(d: PlaceVM, l: Ranked["lab"]): string {
  if (l === "الأقرب") return "أقرب خيار لك بين الأماكن اللي تناسب طلبك.";
  if (l === "الأوفر") return "أقل صرف تقديري بين الخيارات.";
  return d.pos.length ? "يمدحون فيه " + d.pos.slice(0, 2).join(" و") + "." : d.desc;
}

export function reply(it: Intent, city: string, labs: Ranked["lab"][], sort: Sort): string {
  if (it.kind === "name") return labs.length > 1 ? `هذا «${it.place.name}» في ${city}، وتحته خيارات من نفس النوع لو حاب تقارن.` : `هذا «${it.place.name}» في ${city}.`;
  if (sort === "near") return "رتبت لك نفس الطلب حسب الأقرب لك.";
  if (sort === "cheap") return "رتبت لك نفس الطلب من الأوفر، والأسعار تقديرية.";
  const what = it.cat === "cafe" ? "كافيه" : it.cat === "restaurant" ? "مطعم" : "مكان";
  const q = [it.quiet && "هادي", it.work && "تقدر تشتغل فيه", it.cheap && "سعره معقول"].filter(Boolean).join(" و");
  const lead = `فهمت إنك تبي ${what}${q ? " " + q : ""} في ${city}.`;
  const n = labs.length;
  if (n >= 3 && ["الأنسب لك", "الأقرب", "الأوفر"].every((l) => labs.includes(l as Label))) return `${lead} اخترت لك ثلاثة: الأنسب لطلبك، والأقرب، والأوفر.`;
  if (n >= 3) return `${lead} اخترت لك ثلاثة، أولها الأنسب لطلبك.`;
  return `${lead} ${n === 1 ? "لقيت خيار واحد بس يناسب طلبك." : "لقيت خيارين بس يناسبون طلبك."}`;
}

/** A follow-up typed in the bar after results: «أقرب» re-sorts by arrival time, «أرخص» by spend. */
const FOLLOW_FILL = new Set(["أبغى", "ابغى", "أبي", "ابي", "أبغي", "ابغي", "بغيت", "شي", "شيء", "شوي", "لي", "واحد", "مكان", "خيار", "يكون", "الحين", "بليز", "طيب", "و"]);
/** A follow-up typed in the bar after results: «أقرب» re-sorts by arrival time, «أرخص» by spend.
 *  Only a bare follow-up counts; anything else in the text («أقرب مطعم بحري») makes it a new request. */
export function followSort(t: string): Sort {
  const words = norm(t).replace(/[؟?!.،]/g, "").split(" ").filter((w) => w && !FOLLOW_FILL.has(w));
  if (words.length !== 1) return null;
  const w = words[0]!;
  return /^(ال)?(أقرب|اقرب|قريب)$/.test(w) ? "near" : /^(ال)?(أرخص|ارخص|أوفر|اوفر|رخيص)$/.test(w) ? "cheap" : null;
}

export function suggest(q: string, pool: PlaceVM[]) {
  const t = norm(q), lt = t.toLowerCase();
  return {
    t,
    long: t.length > 28,
    places: t.length >= 2 ? pool.filter((p) => p.name.includes(t) || (p.nameEn && p.nameEn.toLowerCase().includes(lt))).slice(0, 3) : [],
    phrases: t ? PHRASES.filter((s) => s.includes(t) && s !== t).slice(0, 4) : [],
  };
}

/** Suhail's place ids → our places in the city, in its order (unknown ids dropped). */
export function fromAgent(ids: string[], pool: PlaceVM[]): Ranked[] {
  return ids.map((id) => pool.find((p) => p.id === id)).filter((d): d is PlaceVM => !!d).map((d) => ({ d, lab: null }));
}
