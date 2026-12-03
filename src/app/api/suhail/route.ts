import { NextResponse } from "next/server";
import { runAgent, type AgentContext } from "@/lib/agent/run";
import { replyCache, replyCacheKey } from "@/lib/agent/reply-cache";
import { agentDeps } from "@/lib/server/agent-deps";
import { apiError, limit, parseJson } from "@/lib/server/http";
import { limiters } from "@/lib/server/rate-limit";
import { SuhailIn } from "@/lib/server/schemas";
import { geminiKey } from "@/lib/server/env";

export const maxDuration = 30;

export async function POST(req: Request) {
  const blocked = limit(req, limiters.suhailMinute, limiters.suhailDay);
  if (blocked) return blocked;
  const p = await parseJson(req, SuhailIn);
  if ("res" in p) return p.res;
  if (!geminiKey()) return apiError(503, "agent_unavailable", "سهيل غير متاح الحين");
  try {
    const ctx: AgentContext = { city: p.data.context.city, profileSummary: p.data.context.profile_summary };
    const key = replyCacheKey(p.data.messages, ctx);
    const cached = key ? replyCache.get(key) : undefined;
    if (cached) return NextResponse.json(cached);
    const reply = await runAgent(p.data.messages, ctx, agentDeps(null));
    if (key && !reply.degraded) replyCache.set(key, reply);
    return NextResponse.json(reply);
  } catch {
    return apiError(502, "agent_error", "صار خلل، جرّب مرة ثانية");
  }
}
