/**
 * Integration against the real Supabase project (skipped without keys/LIVE).
 * Run: LIVE=1 node --env-file=.env.local node_modules/vitest/vitest.mjs run tests/live/supabase.live.test.ts
 * Proves: the import landed (68 places), and RLS lets the public key read published data only — never write.
 */
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { dataset } from "@/lib/data/places";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const pub = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const run = !!(process.env.LIVE && url && pub);

describe.skipIf(!run)("Supabase (live)", { timeout: 30_000 }, () => {
  const anon = () => createClient(url!, pub!, { auth: { persistSession: false } });

  it("public key reads all 68 published places, ids match the dataset", async () => {
    const { data, error } = await anon().from("places").select("id");
    expect(error).toBeNull();
    const ids = new Set((data ?? []).map((r) => r.id));
    expect(ids.size).toBe(68);
    for (const p of dataset().places) expect(ids.has(p.id)).toBe(true);
  });

  it("stores no Google content columns", async () => {
    const { data } = await anon().from("places").select("*").limit(1);
    const cols = Object.keys(data?.[0] ?? {});
    for (const banned of ["rating", "user_rating_count", "opening_hours", "formatted_address", "lat", "lng"]) expect(cols).not.toContain(banned);
  });

  it("similarity candidates are readable", async () => {
    const { data, error } = await anon().from("similarity_candidates").select("place_a");
    expect(error).toBeNull();
    expect(data?.length).toBe(dataset().similar.length);
  });

  it("public key cannot insert, update or delete places", async () => {
    const db = anon();
    const ins = await db.from("places").insert({ id: "rls_probe", city_id: "jeddah", actual_city_ar: "x", category: "cafe", name_ar: "x", card_description_ar: "x", overview_ar: "x", spend: {}, reviews: {} });
    expect(ins.error).not.toBeNull();
    const upd = await db.from("places").update({ name_ar: "hacked" }).eq("id", "jeddah_kuuru_01").select();
    expect(upd.data ?? []).toHaveLength(0);
    const del = await db.from("places").delete().eq("id", "jeddah_kuuru_01").select();
    expect(del.data ?? []).toHaveLength(0);
    const { data } = await db.from("places").select("name_ar").eq("id", "jeddah_kuuru_01").single();
    expect(data?.name_ar).not.toBe("hacked");
  });

  it("anonymous logs are invisible and unwritable to the public key", async () => {
    const db = anon();
    expect((await db.from("price_confirmations").insert({ place_id: "jeddah_kuuru_01", amount_bucket: 1, matched: true })).error).not.toBeNull();
    const read = await db.from("price_confirmations").select("*");
    expect(read.error !== null || (read.data ?? []).length === 0).toBe(true);
    expect((await db.from("usage_events").insert({ session_rand: crypto.randomUUID(), kind: "open" })).error).not.toBeNull();
    const stats = await db.from("place_price_stats").select("*");
    expect(stats.error).not.toBeNull();
  });

  it("server path: /api/confirm stores an anonymous row with the secret key (then cleaned up)", async () => {
    const { POST } = await import("@/app/api/confirm/route");
    const r = await POST(new Request("http://localhost/api/confirm", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.7" }, body: JSON.stringify({ place_id: "jeddah_kuuru_01", amount_bucket: 199, matched: false }) }));
    expect(r.status).toBe(204);
    const admin = createClient(url!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
    const { data } = await admin.from("price_confirmations").select("*").eq("amount_bucket", 199).eq("place_id", "jeddah_kuuru_01");
    expect(data?.length).toBeGreaterThan(0);
    expect(Object.keys(data![0]!).sort()).toEqual(["amount_bucket", "created_on", "id", "matched", "place_id"]); // no IP, no time, no location
    await admin.from("price_confirmations").delete().eq("amount_bucket", 199).eq("place_id", "jeddah_kuuru_01");
  });
});
