import { describe, expect, it } from "vitest";
import { createAsker } from "@/lib/client/suhail-client";

const ok = (body: unknown) => async () => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
const ctx = { city: "riyadh" as const, visitor: true };

describe("askSuhail", () => {
  it("returns the agent reply", async () => {
    const ask = createAsker(ok({ text_ar: "هلا", place_ids: ["a"], actions: [], confidence: "partial" }));
    expect(await ask("قهوة", ctx)).toEqual({ kind: "reply", text: "هلا", ids: ["a"] });
  });
  it("degraded or HTTP error → local", async () => {
    expect(await createAsker(ok({ text_ar: "x", place_ids: [], degraded: "quota" }))("قهوة", ctx)).toEqual({ kind: "local", why: "busy" });
    expect(await createAsker(async () => new Response("{}", { status: 503 }))("قهوة", ctx)).toEqual({ kind: "local", why: "busy" });
    expect(await createAsker(async () => { throw new TypeError("offline"); })("قهوة", ctx)).toEqual({ kind: "local", why: "offline" });
  });
  it("a newer request makes the older one stale", async () => {
    let release!: () => void;
    const slow = () => new Promise<Response>((r) => { release = () => r(new Response(JSON.stringify({ text_ar: "قديم", place_ids: [] }))); });
    const calls: (() => Promise<Response>)[] = [slow, ok({ text_ar: "جديد", place_ids: [] })];
    const ask = createAsker(() => calls.shift()!());
    const first = ask("أول", ctx);
    const second = await ask("ثاني", ctx);
    release();
    expect(await first).toEqual({ kind: "stale" });
    expect(second).toMatchObject({ text: "جديد" });
  });
  it("sends only the structured context (no coordinates)", async () => {
    let sent = "";
    const ask = createAsker(async (_u, init) => { sent = String((init as RequestInit).body); return new Response(JSON.stringify({ text_ar: "x", place_ids: [] })); });
    await ask("قهوة", ctx);
    expect(JSON.parse(sent)).toEqual({ messages: [{ role: "user", text: "قهوة" }], context: { city: "riyadh", visitor: true } });
  });
});
