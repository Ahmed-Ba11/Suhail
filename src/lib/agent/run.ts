import "server-only";
import { GoogleGenAI, type Content, type FunctionDeclaration, type GenerateContentResponse } from "@google/genai";

/** Resolves with the promise's value, or undefined once `ms` runs out (the call itself is aborted separately). */
function withDeadline<T>(p: Promise<T>, ms: number): Promise<T | undefined> {
  if (ms <= 0) return Promise.resolve(undefined);
  let t: ReturnType<typeof setTimeout>;
  return Promise.race([p, new Promise<undefined>((ok) => { t = setTimeout(() => ok(undefined), ms); })]).finally(() => clearTimeout(t));
}
import { ToolLedger } from "./ledger";
import { NO_INFO_AR, sanitizeReply, type AgentReply } from "./output";
import { SYSTEM_AR } from "./prompt";
import { runTool, toolDecls, type ToolDeps } from "./tools";
import { geminiKey } from "../server/env";

export interface ChatMsg { role: "user" | "assistant"; text: string }
export interface AgentContext { city: "jeddah" | "riyadh" | "makkah" | null; profileSummary?: string }

const MAX_ROUNDS = 4;
export const BUSY_AR = "سهيل مشغول شوي، جرّب بعد دقيقة.";
export const QUOTA_AR = "سهيل أخذ استراحة قصيرة. الاقتراحات والبطاقات شغّالة كالعادة، وارجع له بعد شوي.";

/** A model that answered 429 is skipped for this long, so an exhausted free-tier quota is not hammered by every request. */
const COOLDOWN_MS = 60_000;
const cooldown = new Map<string, number>();
/** Test hook: forget cooldowns. */
export function resetAgentState() { cooldown.clear(); }

export function parseFinal(text: string): unknown {
  const t = text.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
  try { return JSON.parse(t); } catch { return { text_ar: t.slice(0, 1500), place_ids: [], actions: [], confidence: "partial" }; }
}

export interface RunOptions {
  /** Whole-request budget; Vercel kills the function at maxDuration (30 s), so answer «مشغول» before that. */
  deadlineMs?: number;
}

const busy = (): AgentReply => ({ text_ar: BUSY_AR, place_ids: [], actions: [], confidence: "unknown", degraded: "busy" });
const quota = (): AgentReply => ({ text_ar: QUOTA_AR, place_ids: [], actions: [], confidence: "unknown", degraded: "quota" });

/** Errors where trying the next model can help: quota, overload, missing/retired model, network. */
function shouldFallBack(e: unknown): boolean {
  const status = (e as { status?: number })?.status;
  return status === undefined || status === 429 || status === 503 || status === 500 || status === 404 || status === 400;
}

export async function runAgent(messages: ChatMsg[], ctx: AgentContext, deps: ToolDeps, client?: GoogleGenAI, opts: RunOptions = {}): Promise<AgentReply> {
  const deadline = Date.now() + (opts.deadlineMs ?? 25_000);
  const left = () => deadline - Date.now();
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
    let res: GenerateContentResponse | undefined;
    let quotaOnly = true; // every model was out of quota (429) or still cooling down from it
    for (const model of models) {
      if (left() <= 0) return busy();
      if ((cooldown.get(model) ?? 0) > Date.now()) continue;
      try {
        res = await withDeadline(
          ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction: SYSTEM_AR,
              temperature: 0.3,
              abortSignal: AbortSignal.timeout(Math.max(1, left())),
              tools: round < MAX_ROUNDS ? [{ functionDeclarations: toolDecls as unknown as FunctionDeclaration[] }] : undefined,
            },
          }),
          left(),
        );
        if (res === undefined) return busy(); // deadline hit
        models = models.slice(models.indexOf(model));
        break;
      } catch (e) {
        if (!shouldFallBack(e)) throw e;
        if ((e as { status?: number })?.status === 429) cooldown.set(model, Date.now() + COOLDOWN_MS);
        else quotaOnly = false;
      }
    }
    if (!res) return quotaOnly ? quota() : busy();
    const calls = res.functionCalls ?? [];
    if (calls.length === 0) return sanitizeReply(parseFinal(res.text ?? ""), ledger);
    contents.push(res.candidates?.[0]?.content ?? { role: "model", parts: calls.map((c) => ({ functionCall: c })) });
    const parts = [];
    for (const c of calls) {
      let out: unknown;
      try { out = await withDeadline(runTool(c.name ?? "", c.args ?? {}, ledger, deps), left()); } catch { out = { error: "bad_args" }; }
      if (out === undefined) return busy();
      parts.push({ functionResponse: { name: c.name, response: { result: out } } });
    }
    contents.push({ role: "user", parts });
  }
  return { text_ar: NO_INFO_AR, place_ids: [], actions: [], confidence: "unknown" };
}
