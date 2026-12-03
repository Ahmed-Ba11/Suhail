import { z } from "zod";
import { CATEGORIES, CITY_IDS } from "../data/raw-schema";

export const LatLngIn = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });
export const FeedIn = z.object({
  city: z.enum(CITY_IDS).nullable().optional(),
  category: z.enum(CATEGORIES).nullable().optional(),
  tags: z.array(z.string().max(40)).max(6).optional(),
  origin: LatLngIn.nullable().optional(),
  sort: z.enum(["best", "nearest", "cheapest"]).default("best"),
  limit: z.number().int().min(1).max(30).optional(),
});
export const EtaIn = z.object({ origin: LatLngIn, destinations: z.array(LatLngIn).min(1).max(10), mode: z.enum(["DRIVE", "WALK"]).default("DRIVE") });
export const SuhailIn = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1).max(1000) })).min(1).max(12),
  // Structured only (privacy minimisation): no free-text profile, coordinates, or device/user ids; unknown keys are rejected.
  context: z
    .object({
      city: z.enum(CITY_IDS).nullable(),
      area: z.string().max(40).optional(),
      visitor: z.boolean().nullable().optional(),
      budget: z.enum(["low", "mid", "high"]).optional(),
      prefs: z.array(z.string().max(30)).max(8).optional(),
      recent: z.array(z.object({ category: z.enum(CATEGORIES), vibes: z.array(z.string().max(20)).max(4) }).strict()).max(5).optional(),
    })
    .strict(),
});
export const ConfirmIn = z.object({ place_id: z.string().max(80), amount_bucket: z.number().int().min(0).max(200), matched: z.boolean() });
