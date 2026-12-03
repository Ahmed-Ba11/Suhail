/** /api/suhail with a mocked Gemini: quota exhaustion, repeated-question cache, and the feed working without Gemini. No live calls. */
import { beforeEach, describe, expect, it, vi } from "vitest";

const gen = vi.fn();
vi.mock("@google/genai", () => ({ GoogleGenAI: class { models = { generateContent: gen }; } }));

import { POST as suhail } from "@/app/api/suhail/route";
import { POST as feed } from "@/app/api/places/feed/route";
import { QUOTA_AR, resetAgentState } from "@/lib/agent/run";

let ip = 0;
const req = (path: string, body: unknown) =>
  new Request(`http://localhost${path}`, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `10.1.0.${++ip}` }, body: JSON.stringify(body) });
const ask = (text: string) => suhail(req("/api/suhail", { messages: [{ role: "user", text }], context: { city: "jeddah" } }));

beforeEach(() => {
  vi.stubEnv("SUHAIL_EXTERNAL", "");
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.stubEnv("GOOGLE_MAPS_SERVER_KEY", "");
  gen.mockReset();
  resetAgentState();
});

describe("Suhail with Gemini quota exhausted", () => {
  it("returns 200 with a friendly message, and the feed still works", async () => {
    gen.mockRejectedValue(Object.assign(new Error("RESOURCE_EXHAUSTED"), { status: 429 }));
    const r = await ask("أبي كافيه");
    expect(r.status).toBe(200);
    const body = await r.json();
    expect(body.text_ar).toBe(QUOTA_AR);
    expect(body.degraded).toBe("quota");
    const f = await feed(req("/api/places/feed", { city: "jeddah", sort: "best" }));
    expect(f.status).toBe(200);
    expect((await f.json()).items.length).toBeGreaterThan(0);
  });
});

describe("Suhail repeated-question cache", () => {
  it("answers the same question twice with one Gemini call", async () => {
    gen.mockResolvedValue({ functionCalls: [], text: '{"text_ar":"جرّب كورو"}' });
    const a = await (await ask("سؤال مكرر للكاش")).json();
    const b = await (await ask("سؤال  مكرر للكاش؟")).json();
    expect(a.text_ar).toBe("جرّب كورو");
    expect(b).toEqual(a);
    expect(gen).toHaveBeenCalledTimes(1);
  });
  it("does not cache a quota/busy reply", async () => {
    gen.mockRejectedValueOnce(Object.assign(new Error("x"), { status: 500 })).mockRejectedValue(Object.assign(new Error("x"), { status: 500 }));
    await ask("سؤال بدون كاش");
    resetAgentState();
    gen.mockReset();
    gen.mockResolvedValue({ functionCalls: [], text: '{"text_ar":"تمام"}' });
    expect((await (await ask("سؤال بدون كاش")).json()).text_ar).toBe("تمام");
  });
});
