import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseSecret } from "../server/env";

/** Server-side client with the secret key. Never import from client components. */
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = supabaseSecret();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
