/**
 * Asks /api/suhail. Sends only the structured context the server accepts (no coordinates). A newer request aborts
 * the older one and the older answer comes back as «stale», so an old reply never overwrites a newer one.
 * Busy/quota/HTTP errors → «local» (the UI ranks our own places and says so).
 */
import type { CityId } from "../data/types";

export type AskCtx = { city: CityId; visitor?: boolean | null };
export type Asked = { kind: "reply"; text: string; ids: string[] } | { kind: "local"; why: "busy" | "offline" } | { kind: "stale" };
type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

export function createAsker(f: Fetch) {
  let seq = 0;
  let ctl: AbortController | null = null;
  return async function ask(text: string, ctx: AskCtx): Promise<Asked> {
    const id = ++seq;
    ctl?.abort();
    const mine = (ctl = new AbortController());
    const context: AskCtx = { city: ctx.city, ...(ctx.visitor != null ? { visitor: ctx.visitor } : {}) };
    try {
      const res = await f("/api/suhail", {
        method: "POST", headers: { "content-type": "application/json" }, signal: mine.signal,
        body: JSON.stringify({ messages: [{ role: "user", text }], context }),
      });
      if (id !== seq) return { kind: "stale" };
      if (!res.ok) return { kind: "local", why: "busy" };
      const body = (await res.json()) as { text_ar?: string; place_ids?: string[]; degraded?: string };
      if (id !== seq) return { kind: "stale" };
      if (body.degraded || typeof body.text_ar !== "string") return { kind: "local", why: "busy" };
      return { kind: "reply", text: body.text_ar, ids: Array.isArray(body.place_ids) ? body.place_ids : [] };
    } catch {
      return id !== seq ? { kind: "stale" } : { kind: "local", why: "offline" };
    }
  };
}

export const askSuhail = createAsker((u, i) => fetch(u, i));
