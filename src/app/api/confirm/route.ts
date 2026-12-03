import { getPlace } from "@/lib/data/places";
import { apiError, limit, parseJson } from "@/lib/server/http";
import { limiters } from "@/lib/server/rate-limit";
import { ConfirmIn } from "@/lib/server/schemas";
import { supabaseAdmin } from "@/lib/supabase/server";

/** Anonymous price confirmation: no IP, no location, date only. */
export async function POST(req: Request) {
  const blocked = limit(req, limiters.light);
  if (blocked) return blocked;
  const p = await parseJson(req, ConfirmIn);
  if ("res" in p) return p.res;
  if (!getPlace(p.data.place_id)) return apiError(404, "not_found", "ما لقينا المكان");
  const db = supabaseAdmin();
  // Never tell the user it was saved when it was not.
  if (!db) return apiError(503, "store_unavailable", "ما قدرنا نحفظ تأكيدك الحين");
  const { error } = await db.from("price_confirmations").insert({ place_id: p.data.place_id, amount_bucket: p.data.amount_bucket, matched: p.data.matched });
  if (error) return apiError(502, "store_failed", "ما قدرنا نحفظ تأكيدك");
  return new Response(null, { status: 204 });
}
