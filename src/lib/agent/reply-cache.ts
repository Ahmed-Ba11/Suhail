import { createHash } from "node:crypto";
import { TTLCache } from "../server/cache";
import type { AgentReply } from "./output";
import type { AgentContext, ChatMsg } from "./run";

/**
 * Short cache for repeated questions, to protect the free Gemini quota.
 * Only a single-turn question with no profile summary is cached (nothing personal), keyed by a SHA-256 hash,
 * in memory for 10 minutes. Busy/quota replies are never cached.
 */
export const replyCache = new TTLCache<AgentReply>(10 * 60_000, 300);

const norm = (t: string) => t.normalize("NFKC").toLowerCase().replace(/[\p{P}\p{S}]/gu, " ").replace(/\s+/g, " ").trim();

export function replyCacheKey(messages: ChatMsg[], ctx: AgentContext): string | null {
  const [only] = messages;
  if (messages.length !== 1 || !only || only.role !== "user" || ctx.profileSummary?.trim()) return null;
  return createHash("sha256").update(`${ctx.city ?? "-"}|${norm(only.text)}`).digest("hex");
}
