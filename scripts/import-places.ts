/**
 * Import the V2 dataset into Supabase (idempotent upsert).
 * Run: node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/import-places.ts [--dry]
 */
import { createClient } from "@supabase/supabase-js";
import { dataset } from "../src/lib/data/places";
import { placeRow, similarityRow } from "../src/lib/data/rows";

const dry = process.argv.includes("--dry");
const d = dataset();
const places = d.places.map(placeRow);
const sims = d.similar.map(similarityRow);
console.log(`places: ${places.length}, similarity: ${sims.length}`);
if (dry) process.exit(0);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY missing");
const db = createClient(url, key, { auth: { persistSession: false } });

const r1 = await db.from("places").upsert(places, { onConflict: "id" });
if (r1.error) throw new Error(`places: ${r1.error.message}`);
const r2 = await db.from("similarity_candidates").upsert(sims, { onConflict: "place_a,place_b" });
if (r2.error) throw new Error(`similarity: ${r2.error.message}`);
const { count } = await db.from("places").select("id", { count: "exact", head: true });
console.log(`imported. rows in places: ${count}`);
