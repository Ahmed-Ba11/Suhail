/**
 * «من وين نجيب المعلومات؟» (prototype v25 sources): for each place, where each kind of fact comes from and when we
 * last checked it. What we show as certain is published by the place; estimates carry «≈»; what we can't back is hidden.
 */
import type { Place, Source, SpendView } from "@/lib/data/types";
import { AR } from "./format";

const TYPE: Record<string, string> = {
  official: "الموقع الرسمي",
  visitsaudi: "روح السعودية",
  article: "مقال",
  news: "خبر",
  menu_or_price_reference: "منيو أو قائمة أسعار",
  secondary_review_summary: "ملخص مراجعات",
  direct_review_excerpt: "مراجعات زوار",
  limited_review_excerpt: "مراجعات قليلة",
  third_party_ai_summary: "ملخص آلي من طرف ثالث",
};

export const sourceType = (t: string | null) => (t && TYPE[t]) || "مصدر";

/** the host only: a page link is shown by its site, never as a raw address */
export function host(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.hostname.replace(/^www\./, "") : null;
  } catch { return null; }
}

/** «٢٠٢٦/١١/٢٨» from an ISO date; nothing for a missing or odd one */
export function checked(iso: string | null): string | null {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? AR(`${m[1]}/${+m[2]!}/${+m[3]!}`) : null;
}

export function spendTrust(s: SpendView): string {
  if (s.mode === "ticket") return s.archived ? "قديم، ما نعرضه" : "مؤكد: سعر التذكرة المنشور";
  if (s.mode === "range") return s.archived ? "قديم، ما نعرضه" : "تقديري (≈): من مراجعات أو قوائم أسعار";
  if (s.mode === "variable") return "يختلف حسب الطلب";
  return "غير مؤكد: ما نعرضه";
}

/** sources with a real web address, one per site, newest check first */
export function placeSources(p: Pick<Place, "sources">): (Source & { host: string })[] {
  const seen = new Set<string>();
  return p.sources
    .map((s) => ({ ...s, host: host(s.url) ?? "" }))
    .filter((s) => s.host && !seen.has(s.host + s.type) && (seen.add(s.host + s.type), true))
    .sort((a, b) => (b.checkedAt ?? "").localeCompare(a.checkedAt ?? ""));
}
