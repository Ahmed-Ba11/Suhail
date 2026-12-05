/**
 * Suhail screen (v24 agent, flows §11): greeting and starters by the hour, and one answer turned into a chat turn.
 * When Suhail is busy or offline the turn comes from our own reviewed places and says so.
 */
import type { Asked } from "../client/suhail-client";
import { fromAgent, intent, reply, results } from "./search-local";
import type { LiveMap, PlaceVM } from "./types";

const MAX_CARDS = 4;

export const greeting = (now: Date) => (now.getHours() >= 4 && now.getHours() < 12 ? "صباح الخير" : "مساء الخير");

export function timeIdeas(now: Date, city: string): string[] {
  const h = now.getHours();
  const band =
    h >= 4 && h < 11 ? ["فطور قريب يستاهل", "قهوة هادية أشتغل فيها", "مكان أبدأ فيه يومي"]
    : h >= 11 && h < 16 ? ["غدا يناسب العائلة", "قهوة وحلا العصر", "مكان مكيّف أقضي فيه وقت"]
    : ["عشا يناسب العائلة", "قهوة هادية الحين", "وش فيه فعاليات الليلة؟"];
  return [...band, `وش الجديد في ${city}؟`];
}

export type Turn = { text: string; items: PlaceVM[]; note: string | null };

export function turnFrom(a: Exclude<Asked, { kind: "stale" }>, q: string, pool: PlaceVM[], live: LiveMap, city: string): Turn {
  if (a.kind === "reply") {
    const items = fromAgent(a.ids, pool).map((r) => r.d).slice(0, MAX_CARDS);
    return { text: a.text || (items.length ? "" : nothing(city)), items, note: null };
  }
  const it = intent(q, pool);
  const ranked = results(it, pool, live, null).slice(0, MAX_CARDS);
  if (!ranked.length) return { text: nothing(city), items: [], note: null };
  return {
    text: reply(it, city, ranked.map((r) => r.lab), null),
    items: ranked.map((r) => r.d),
    note: a.why === "offline" ? "ما فيه اتصال الحين، فاخترت لك من دليلنا مباشرة." : "سهيل مشغول شوي، فاخترت لك من دليلنا مباشرة.",
  };
}

const nothing = (city: string) => `ما لقيت شي يطابق طلبك في ${city}. جرّب تختصر الوصف أو تغيّر النوع.`;
