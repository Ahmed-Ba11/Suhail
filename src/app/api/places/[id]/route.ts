import { NextResponse } from "next/server";
import { getPlace } from "@/lib/data/places";
import { eventStatus } from "@/lib/data/transform";
import { getLivePlace, PAGE_MASK } from "@/lib/google/places";
import { apiError, limit } from "@/lib/server/http";
import { limiters } from "@/lib/server/rate-limit";
import { riyadhToday } from "@/lib/server/time";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = limit(req, limiters.light);
  if (blocked) return blocked;
  const { id } = await params;
  const place = getPlace(id);
  if (!place) return apiError(404, "not_found", "ما لقينا المكان");
  const live = place.googlePlaceId ? await getLivePlace(place.googlePlaceId, PAGE_MASK) : null;
  return NextResponse.json({
    place,
    live,
    eventStatus: place.event ? eventStatus(place.event, riyadhToday()) : null,
    // When live is null the UI shows file fallbacks labelled «غير مؤكد».
    attribution: live ? { provider: "Google Maps", uri: live.googleMapsUri } : null,
  });
}
