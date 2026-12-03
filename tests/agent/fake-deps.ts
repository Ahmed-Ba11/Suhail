import { placesInCity } from "@/lib/data/places";
import type { ToolDeps } from "@/lib/agent/tools";

export const fakeDeps = (today = "2026-12-03"): ToolDeps => ({
  feed: async ({ city, category }) => ({
    notes: [],
    items: placesInCity(city).filter((p) => !category || p.category === category).slice(0, 6).map((place) => ({ place, reach: "unknown", etaMin: null, reasonsAr: [], live: null })),
  }),
  live: async () => ({ openNow: true, weekdayHoursAr: ["السبت: 8:00 ص – 12:00 م"], websiteUri: "https://example-live.sa/", phone: "012 000 0000", googleMapsUri: "https://maps.google.com/?cid=1", rating: 4.5, userRatingCount: 300 }),
  describe: async () => null,
  todayIso: () => today,
});
