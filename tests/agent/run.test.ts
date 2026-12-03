import { describe, expect, it } from "vitest";
import type { GoogleGenAI } from "@google/genai";
import { beforeEach } from "vitest";
import { BUSY_AR, QUOTA_AR, resetAgentState, runAgent } from "@/lib/agent/run";
import { fakeDeps } from "./fake-deps";

const client = (impl: (a: { model: string }) => Promise<unknown>) => ({ models: { generateContent: impl } }) as unknown as GoogleGenAI;
const ask = (c: GoogleGenAI, deadlineMs?: number) => runAgent([{ role: "user", text: "هلا" }], { city: "jeddah" }, fakeDeps(), c, { deadlineMs });

describe("runAgent loop", () => {
  beforeEach(() => resetAgentState());
  it("returns the busy reply instead of hanging past the deadline", async () => {
    const t0 = Date.now();
    const r = await ask(client(() => new Promise(() => {})), 300);
    expect(r.text_ar).toBe(BUSY_AR);
    expect(Date.now() - t0).toBeLessThan(2000);
  });
  it("falls back to the next model when one is missing (404), not only on 429", async () => {
    const seen: string[] = [];
    const r = await ask(client(async ({ model }) => {
      seen.push(model);
      if (seen.length === 1) throw Object.assign(new Error("not found"), { status: 404 });
      return { functionCalls: [], text: '{"text_ar":"هلا والله"}' };
    }));
    expect(r.text_ar).toBe("هلا والله");
    expect(seen.length).toBe(2);
  });
  it("attaches Google attribution when tools returned live Google fields", async () => {
    let round = 0;
    const r = await ask(client(async () => {
      round++;
      if (round === 1) return { functionCalls: [{ name: "get_place", args: { id: "jeddah_kuuru_01" } }], candidates: [{ content: { role: "model", parts: [{ functionCall: { name: "get_place", args: { id: "jeddah_kuuru_01" } } }] } }] };
      return { functionCalls: [], text: '{"text_ar":"تقييمه 4.5","place_ids":["jeddah_kuuru_01"]}' };
    }));
    expect(r.attribution).toEqual({ provider: "Google Maps", uris: ["https://maps.google.com/?cid=1"] });
  });
  it("answers with a friendly quota message when every model is out of quota", async () => {
    const r = await ask(client(async () => { throw Object.assign(new Error("quota"), { status: 429 }); }));
    expect(r.text_ar).toBe(QUOTA_AR);
    expect(r.degraded).toBe("quota");
    expect(r.place_ids).toEqual([]);
  });
  it("does not call Gemini again while every model is cooling down after 429", async () => {
    let calls = 0;
    const c = client(async () => { calls++; throw Object.assign(new Error("quota"), { status: 429 }); });
    await ask(c);
    const first = calls;
    const r = await ask(c);
    expect(calls).toBe(first);
    expect(r.degraded).toBe("quota");
  });
});
