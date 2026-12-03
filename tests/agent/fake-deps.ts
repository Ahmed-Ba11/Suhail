import { placesInCity } from "@/lib/data/places";
import type { ToolDeps } from "@/lib/agent/tools";
import { rankBest, rankCheapest } from "@/lib/reco/rank";

export interface FakeOpts { today?: string; openNow?: boolean }

/** Real data + real ranking; only Google live fields are faked. */
export const fakeDeps = (o: FakeOpts | string = {}): ToolDeps => {
  const { today = "2026-12-03", openNow = true } = typeof o === "string" ? { today: o } : o;
  const live = { rating: 4.5, userRatingCount: 300, openNow };
  return {
    feed: async ({ city, category, tags, sort, limit }) => {
      const cands = placesInCity(city).filter((p) => !category || p.category === category).map((place) => ({ place, live }));
      const q = { category: category ?? null, tags, origin: null, now: new Date(`${today}T18:00:00+03:00`), todayIso: today, limit };
      const r = sort === "cheapest" ? rankCheapest(cands, q) : rankBest(cands, q);
      return { notes: r.notes, items: r.items.map((i) => ({ place: i.place, reach: i.reach, etaMin: null, reasonsAr: i.reasonsAr, live })) };
    },
    live: async () => ({ openNow, weekdayHoursAr: ["السبت: 1:00–11:30 م"], websiteUri: "https://example-live.sa/", phone: "012 000 0000", googleMapsUri: "https://maps.google.com/?cid=1", rating: 4.5, userRatingCount: 300 }),
    describe: async () => null,
    todayIso: () => today,
  };
};
