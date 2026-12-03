import { NextResponse } from "next/server";
import { buildFeed } from "@/lib/server/feed";
import { limit, parseJson, apiError } from "@/lib/server/http";
import { limiters } from "@/lib/server/rate-limit";
import { FeedIn } from "@/lib/server/schemas";
import { coarsen, resolveCity } from "@/lib/reco/geo";

export async function POST(req: Request) {
  const blocked = limit(req, limiters.light);
  if (blocked) return blocked;
  const p = await parseJson(req, FeedIn);
  if ("res" in p) return p.res;
  const origin = p.data.origin ? coarsen(p.data.origin) : null;
  const city = resolveCity(origin, p.data.city ?? null);
  if (!city.city) return apiError(422, "city_required", city.outsideCoverage ? "سهيل يغطي جدة والرياض ومكة حالياً، اختر مدينة" : "اختر مدينة");
  const feed = await buildFeed({ city: city.city, category: p.data.category, tags: p.data.tags, origin: city.useDistance ? origin : null, sort: p.data.sort, limit: p.data.limit });
  return NextResponse.json({ city, ...feed });
}
