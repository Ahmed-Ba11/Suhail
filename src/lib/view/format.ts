/** Arabic-Indic digits. */
export const AR = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]!);

/** Collapse whitespace. */
export const norm = (s: string) => s.trim().replace(/\s+/g, " ");

/** Minutes since midnight → «٩:٣٠ م». */
export function clock(m: number): string {
  m = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mi = m % 60;
  return AR(h % 12 || 12) + ":" + AR(String(mi).padStart(2, "0")) + (h < 12 ? " ص" : " م");
}

/** «٣ أماكن» / «١١ مكانًا» / «١٠٠ مكان»: the counted noun agrees with the number. */
export function placesCount(n: number): string {
  if (n <= 0) return "ما فيه أماكن";
  if (n === 1) return "مكان واحد";
  if (n === 2) return "مكانان";
  const r = n % 100;
  if (r >= 3 && r <= 10) return AR(n) + " أماكن";
  if (r >= 11 && r <= 99) return AR(n) + " مكانًا";
  return AR(n) + " مكان";
}

/** Spend range in prose («١٠٠ إلى ١٤٠»): words, so RTL never flips the numbers. */
export function spendProse(s: { low: number; high: number | null } | null): string | null {
  if (!s) return null;
  const lo = Math.round(s.low), hi = s.high != null ? Math.round(s.high) : lo;
  return hi > lo ? `${AR(lo)} إلى ${AR(hi)}` : AR(lo);
}
