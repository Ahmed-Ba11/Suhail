import { NextResponse } from "next/server";
import { z } from "zod";
import { placesInCity } from "@/lib/data/places";
import { CITY_IDS } from "@/lib/data/raw-schema";
import { eventStatus } from "@/lib/data/transform";
import { apiError, limit } from "@/lib/server/http";
import { limiters } from "@/lib/server/rate-limit";
import { riyadhToday } from "@/lib/server/time";

const ORDER = { ongoing: 0, upcoming: 1, permanent: 2, unconfirmed: 3, ended: 9 } as const;

export async function GET(req: Request) {
  const blocked = limit(req, limiters.light);
  if (blocked) return blocked;
  const city = z.enum(CITY_IDS).safeParse(new URL(req.url).searchParams.get("city"));
  if (!city.success) return apiError(400, "invalid_city", "مدينة غير معروفة");
  const today = riyadhToday();
  const events = placesInCity(city.data)
    .filter((p) => p.event)
    .map((p) => ({ place: p, status: eventStatus(p.event!, today) }))
    .filter((e) => e.status !== "ended") // never show an ended event as available
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || (a.place.event!.startDate ?? "").localeCompare(b.place.event!.startDate ?? ""));
  return NextResponse.json({ today, events });
}
