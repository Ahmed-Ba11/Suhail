import { NextResponse } from "next/server";
import { etaMinutes } from "@/lib/google/routes";
import { limit, parseJson } from "@/lib/server/http";
import { limiters } from "@/lib/server/rate-limit";
import { EtaIn } from "@/lib/server/schemas";

export async function POST(req: Request) {
  const blocked = limit(req, limiters.light);
  if (blocked) return blocked;
  const p = await parseJson(req, EtaIn);
  if ("res" in p) return p.res;
  return NextResponse.json({ minutes: await etaMinutes(p.data.origin, p.data.destinations, p.data.mode) });
}
