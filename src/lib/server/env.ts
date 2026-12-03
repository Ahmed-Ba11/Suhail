/**
 * Server secrets. SUHAIL_EXTERNAL=off disables every external call (deterministic E2E/System runs),
 * because Next.js treats an empty env var as unset and would fall back to .env.local.
 */
const off = () => process.env.SUHAIL_EXTERNAL === "off";
export const mapsKey = () => (off() ? undefined : process.env.GOOGLE_MAPS_SERVER_KEY || undefined);
export const geminiKey = () => (off() ? undefined : process.env.GEMINI_API_KEY || undefined);
export const supabaseSecret = () => (off() ? undefined : process.env.SUPABASE_SECRET_KEY || undefined);
