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
/** What Gemini may know: enough to answer well, nothing that identifies or precisely locates the person. */
export interface AgentContext {
  city: "jeddah" | "riyadh" | "makkah" | null;
  area?: string;
  visitor?: boolean | null;
  budget?: "low" | "mid" | "high";
  prefs?: string[];
  /** Recently visited places as categories and vibes only, never dates. */
  recent?: { category: string; vibes: string[] }[];
}

/** Removes precise location, contact details and exact clock times from free text before it leaves our server. */
export function redact(t: string): string {
  return t
    .replace(/-?\d{1,3}\.\d{3,}\s*[,،]\s*-?\d{1,3}\.\d{3,}/g, "[موقع محذوف]")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[إيميل محذوف]")
    .replace(/(?:\+?966|0)5\d{8}/g, "[رقم محذوف]")
    .replace(/\b(\d{1,2}):\d{2}\b/g, "حوالي الساعة $1");
}

export function contextLine(ctx: AgentContext): string {
  const who = ctx.visitor === true ? "زائر للمدينة" : ctx.visitor === false ? "من أهل المدينة" : null;
  const parts = [
    `المدينة=${ctx.city ?? "غير محددة"}`,
    ctx.area ? `الحي التقريبي=${redact(ctx.area)}` : null,
    who ? `المستخدم=${who}` : null,
    ctx.budget ? `الميزانية=${ctx.budget}` : null,
    ctx.prefs?.length ? `التفضيلات=${ctx.prefs.map(redact).join("، ")}` : null,
    ctx.recent?.length ? `زار مؤخراً (فئات وأجواء)=${ctx.recent.map((r) => [r.category, ...r.vibes].join("/")).join("، ")}` : null,
  ].filter(Boolean);
  return `السياق (من جهاز المستخدم، بلا هوية ولا موقع دقيق): ${parts.join("؛ ")}`;
}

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
  const ctxLine = contextLine(ctx);
  const contents: Content[] = [
    { role: "user", parts: [{ text: ctxLine }] },
    ...messages.slice(-12).map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: redact(m.text.slice(0, 1000)) }] })),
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
