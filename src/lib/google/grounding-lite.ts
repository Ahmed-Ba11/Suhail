/**
 * Maps Grounding Lite (MCP over HTTP, JSON-RPC) — live AI summary of a place with attribution.
 * Shown to the requesting user only; never stored. ~1000 req/day per project → 10 min cache.
 */
import "server-only";
import { TTLCache } from "../server/cache";
import { fetchWithTimeout } from "../server/http";
import { mapsKey } from "../server/env";

export interface GroundedSummary { text: string; attributions: { title: string | null; uri: string | null }[] }
const cache = new TTLCache<GroundedSummary | null>(10 * 60_000, 200);

export async function describePlace(query: string): Promise<GroundedSummary | null> {
  const key = mapsKey();
  if (!key) return null;
  return cache.wrap(query, async () => {
    try {
      const r = await fetchWithTimeout("https://mapstools.googleapis.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "X-Goog-Api-Key": key },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "search_places", arguments: { text_query: query, language_code: "ar" } } }),
      });
      if (!r.ok) return null;
      const raw = await r.text();
      const json = JSON.parse(raw.startsWith("{") ? raw : (raw.split("\n").find((l) => l.startsWith("data:"))?.slice(5) ?? "{}"));
      const content = json?.result?.content as { type: string; text?: string }[] | undefined;
      const text = content?.filter((c) => c.type === "text").map((c) => c.text).join("\n").trim();
      if (!text) return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped MCP payload, read defensively
      let parsed: any = null;
      try { parsed = JSON.parse(text); } catch { /* plain text */ }
      const summary = parsed?.summary ?? parsed?.places?.[0]?.summary ?? text;
      const atts = (parsed?.places ?? []).map((p: { displayName?: string; googleMapsUri?: string }) => ({ title: p?.displayName ?? null, uri: p?.googleMapsUri ?? null }));
      return { text: String(summary).slice(0, 1200), attributions: atts };
    } catch {
      return null;
    }
  });
}
