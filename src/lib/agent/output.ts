import { z } from "zod";
import type { ToolLedger } from "./ledger";

export const LinkKind = z.enum(["booking", "menu", "website", "call", "tickets", "directions"]);

export const AgentReply = z.object({
  text_ar: z.string().max(1500),
  place_ids: z.array(z.string()).max(6).default([]),
  actions: z
    .array(z.object({ type: z.literal("open_link"), kind: LinkKind, url: z.string(), label_ar: z.string().max(40) }))
    .max(4)
    .default([]),
  confidence: z.enum(["confirmed", "partial", "unknown"]).default("partial"),
  /** Set by the server (never by the model) when tool results included live Google fields. */
  attribution: z.object({ provider: z.literal("Google Maps"), uris: z.array(z.string()) }).optional(),
  /** Set by the server (never by the model): Gemini is unavailable; the UI shows the message and keeps local suggestions working. */
  degraded: z.enum(["quota", "busy"]).optional(),
});
export type AgentReply = z.infer<typeof AgentReply>;

export const NO_INFO_AR = "ما لقيت معلومة مؤكدة عن هذا الشيء.";

/** Strip anything the tools did not return; plain text only. */
export function sanitizeReply(input: unknown, ledger: ToolLedger): AgentReply {
  const p = AgentReply.safeParse(input);
  if (!p.success) return { text_ar: NO_INFO_AR, place_ids: [], actions: [], confidence: "unknown" };
  const r = p.data;
  const text = r.text_ar
    .replace(/<[^>]*>/g, "")
    // Links and phone numbers in prose must also come from the tools.
    .replace(/(?:https?:\/\/|www\.)[^\s)»"']+/gi, (u) => (ledger.urls.has(u) ? u : ""))
    .replace(/tel:\+?[0-9]{5,15}/gi, (u) => (ledger.urls.has(u) ? u : ""))
    .replace(/[ \t]{2,}/g, " ")
    .trim();
  return {
    text_ar: text || NO_INFO_AR,
    place_ids: r.place_ids.filter((id) => ledger.placeIds.has(id)),
    actions: r.actions.filter((a) => ledger.urls.has(a.url)),
    confidence: r.confidence,
    ...(ledger.googleUsed ? { attribution: { provider: "Google Maps" as const, uris: [...ledger.googleUris] } } : {}),
  };
}
