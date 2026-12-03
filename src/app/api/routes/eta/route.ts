import { NextResponse } from "next/server";
import { etaMinutes } from "@/lib/google/routes";
import { apiError, limit, parseJson } from "@/lib/server/http";
import { cityAt } from "@/lib/reco/geo";
import { limiters } from "@/lib/server/rate-limit";
import { EtaIn } from "@/lib/server/schemas";

export async function POST(req: Request) {
  const blocked = limit(req, limiters.light, limiters.eta);
  if (blocked) return blocked;
  const p = await parseJson(req, EtaIn);
  if ("res" in p) return p.res;
  // Only trips inside one of our cities: otherwise this endpoint is a free Routes proxy for anyone.
  const city = cityAt(p.data.origin);
  if (!city || p.data.destinations.some((d) => cityAt(d) !== city)) return apiError(400, "outside_coverage", "الحساب متاح داخل جدة والرياض ومكة فقط");
  return NextResponse.json({ minutes: await etaMinutes(p.data.origin, p.data.destinations, p.data.mode) });
}
