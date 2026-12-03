import "server-only";
import { GoogleGenAI, type Content, type FunctionDeclaration } from "@google/genai";
import { ToolLedger } from "./ledger";
import { NO_INFO_AR, sanitizeReply, type AgentReply } from "./output";
import { SYSTEM_AR } from "./prompt";
import { runTool, toolDecls, type ToolDeps } from "./tools";
import { geminiKey } from "../server/env";

export interface ChatMsg { role: "user" | "assistant"; text: string }
export interface AgentContext { city: "jeddah" | "riyadh" | "makkah" | null; profileSummary?: string }

const MAX_ROUNDS = 4;
export const BUSY_AR = "سهيل مشغول شوي، جرّب بعد دقيقة.";

export function parseFinal(text: string): unknown {
  const t = text.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
  try { return JSON.parse(t); } catch { return { text_ar: t.slice(0, 1500), place_ids: [], actions: [], confidence: "partial" }; }
}

export async function runAgent(messages: ChatMsg[], ctx: AgentContext, deps: ToolDeps, client?: GoogleGenAI): Promise<AgentReply> {
  const ai = client ?? new GoogleGenAI({ apiKey: geminiKey()!, apiVersion: "v1beta" });
  const ledger = new ToolLedger();
  const ctxLine = `السياق (بيانات من جهاز المستخدم): المدينة=${ctx.city ?? "غير محددة"}. ${(ctx.profileSummary ?? "").slice(0, 500)}`;
  const contents: Content[] = [
    { role: "user", parts: [{ text: ctxLine }] },
    ...messages.slice(-12).map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.text.slice(0, 1000) }] })),
  ];
  // Free-tier quotas are per model: walk a chain and stay on the first model that answers for the rest of the request.
  let models = [
    process.env.GEMINI_MODEL ?? "gemini-flash-latest",
    process.env.GEMINI_MODEL_FALLBACK ?? "gemini-3.5-flash-lite",
    ...(process.env.GEMINI_MODEL_EXTRA ?? "gemini-3.1-flash-lite,gemini-2.5-flash-lite").split(",").map((s) => s.trim()).filter(Boolean),
  ];

  for (let round = 0; round <= MAX_ROUNDS; round++) {
    let res;
    for (const model of models) {
      try {
        res = await ai.models.generateContent({
          model,
          contents,
          config: { systemInstruction: SYSTEM_AR, temperature: 0.3, tools: round < MAX_ROUNDS ? [{ functionDeclarations: toolDecls as unknown as FunctionDeclaration[] }] : undefined },
        });
        models = models.slice(models.indexOf(model));
        break;
      } catch (e) {
        const status = (e as { status?: number })?.status;
        if (status !== 429 && status !== 503) throw e;
      }
    }
    if (!res) return { text_ar: BUSY_AR, place_ids: [], actions: [], confidence: "unknown" };
    const calls = res.functionCalls ?? [];
    if (calls.length === 0) return sanitizeReply(parseFinal(res.text ?? ""), ledger);
    contents.push(res.candidates?.[0]?.content ?? { role: "model", parts: calls.map((c) => ({ functionCall: c })) });
    const parts = [];
    for (const c of calls) {
      let out: unknown;
      try { out = await runTool(c.name ?? "", c.args ?? {}, ledger, deps); } catch { out = { error: "bad_args" }; }
      parts.push({ functionResponse: { name: c.name, response: { result: out } } });
    }
    contents.push({ role: "user", parts });
  }
  return { text_ar: NO_INFO_AR, place_ids: [], actions: [], confidence: "unknown" };
}
