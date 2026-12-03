/** What leaves our server for Gemini: everything the answer needs, nothing that identifies or locates the person precisely. */
import { beforeEach, describe, expect, it } from "vitest";
import type { GoogleGenAI } from "@google/genai";
import { resetAgentState, runAgent } from "@/lib/agent/run";
import { SuhailIn } from "@/lib/server/schemas";
import { fakeDeps } from "./fake-deps";

const COORD = /-?\d{1,3}\.\d{3,}\s*[,،]\s*-?\d{1,3}\.\d{3,}/;
const PHONE = /(?:\+?966|0)5\d{8}/;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/;
const TIME = /\b\d{1,2}:\d{2}\b|T\d{2}:\d{2}/;

function capture() {
  const sent: unknown[] = [];
  const client = { models: { generateContent: async (req: unknown) => { sent.push(req); return { functionCalls: [], text: '{"text_ar":"تمام"}' }; } } } as unknown as GoogleGenAI;
  return { sent, client };
}

beforeEach(() => resetAgentState());

describe("Gemini payload minimisation", () => {
  it("keeps what the answer needs: city, area, visitor/local, budget, preferences, recent vibes", async () => {
    const { sent, client } = capture();
    await runAgent([{ role: "user", text: "أبي كافيه هادي" }], {
      city: "jeddah", area: "الروضة", visitor: true, budget: "mid", prefs: ["قهوة مختصة", "هادي"], recent: [{ category: "cafe", vibes: ["هادي"] }],
    }, fakeDeps(), client);
    const s = JSON.stringify(sent[0]);
    for (const w of ["jeddah", "الروضة", "زائر", "mid", "قهوة مختصة", "cafe"]) expect(s).toContain(w);
  });
  it("strips precise coordinates, phone numbers, emails and exact times from the user's text", async () => {
    const { sent, client } = capture();
    await runAgent([{ role: "user", text: "أنا عند 21.54331, 39.17282 الساعة 18:45 رقمي 0551234567 وايميلي a.b@mail.com، وش قريب؟" }], { city: "jeddah" }, fakeDeps(), client);
    const s = JSON.stringify(sent[0]);
    expect(s).not.toMatch(COORD);
    expect(s).not.toMatch(PHONE);
    expect(s).not.toMatch(EMAIL);
    expect(s).not.toMatch(TIME);
    expect(s).toContain("وش قريب");
  });
  it("the API accepts only structured context: no free-text profile, no coordinates, no device or user id", () => {
    const ok = SuhailIn.safeParse({ messages: [{ role: "user", text: "هلا" }], context: { city: "jeddah", area: "الروضة", visitor: false, budget: "low", prefs: ["عائلي"], recent: [{ category: "restaurant", vibes: [] }] } });
    expect(ok.success).toBe(true);
    for (const extra of [{ profile_summary: "اسمي أحمد" }, { origin: { lat: 21.5, lng: 39.1 } }, { device_id: "abc" }, { user_id: "u1" }]) {
      expect(SuhailIn.safeParse({ messages: [{ role: "user", text: "هلا" }], context: { city: "jeddah", ...extra } }).success).toBe(false);
    }
  });
});
