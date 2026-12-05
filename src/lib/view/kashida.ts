/**
 * Kashida (tatweel) for the category cards: the big word stretches to the card's width.
 * A tatweel only goes between two letters that are joined in writing; its count comes from real
 * text measurement (the caller passes the measure), never a hand-written number.
 */
const TATWEEL = "ـ";
/** letters that join only to the letter before them: nothing may be stretched after them */
const RIGHT_ONLY = new Set([..."اأإآٱدذرزوؤة"]);
const ALEF = new Set([..."اأإآٱ"]);
const isLetter = (ch: string) => /[ؠ-يٮ-ۓ]/.test(ch) && ch !== "ء";
/** most tatweels one word ever gets, whatever the width */
const CAP = 40;

const plain = (w: string) => w.replaceAll(TATWEEL, "");

/** positions k (in the plain word) where a tatweel can sit between letter k-1 and letter k */
export function joints(word: string): number[] {
  const s = [...plain(word)];
  const out: number[] = [];
  for (let k = 1; k < s.length; k++) {
    const a = s[k - 1]!, b = s[k]!;
    if (!isLetter(a) || !isLetter(b) || RIGHT_ONLY.has(a)) continue;
    if (a === "ل" && ALEF.has(b)) continue; // keep lam-alef one ligature
    out.push(k);
  }
  return out;
}

/** the word with n tatweels at the joint nearest its middle */
export function stretch(word: string, n: number): string {
  const s = [...plain(word)];
  const js = joints(word);
  if (n <= 0 || js.length === 0) return s.join("");
  const mid = s.length / 2;
  const at = js.reduce((best, k) => (Math.abs(k - mid) < Math.abs(best - mid) ? k : best), js[0]!);
  return s.slice(0, at).join("") + TATWEEL.repeat(n) + s.slice(at).join("");
}

/** the most tatweels whose measured width still fits in `room` */
export function fitKashida(word: string, room: number, measure: (s: string) => number): number {
  if (joints(word).length === 0) return 0;
  let n = 0;
  while (n < CAP && measure(stretch(word, n + 1)) <= room) n++;
  return n;
}
