/**
 * Stands in for lib/client/suhail-client in the Artifact. The page around the phone (index.html) owns
 * claude.use("sample"): the app posts the question up, the page answers with {text, ids}. Tools the agent calls
 * (add_to_mishwar, save_place, open_place, get_directions) come back down and run here on the app's own store.
 * Same contract as the server client: a newer question makes the older one «stale»; failure → «local».
 */
import type { CityId } from "@/lib/data/types";
import { getState, subscribe, update } from "@/lib/client/store";

export type AskCtx = { city: CityId; visitor?: boolean | null };
export type Asked = { kind: "reply"; text: string; ids: string[] } | { kind: "local"; why: "busy" | "offline" } | { kind: "stale" };

const alone = window.parent === window; // app.html opened on its own: no agent, local answers at once
const up = (m: object) => { try { parent.postMessage({ suhail: 1, ...m }, "*"); } catch { /* no parent */ } };
const waiting = new Map<number, (a: Asked) => void>();
let seq = 0;

window.addEventListener("message", (e) => {
  const m = e.data;
  if (!m || m.suhail !== 1 || e.source !== parent) return;
  if (m.t === "answer") { const f = waiting.get(m.id); if (f) { waiting.delete(m.id); f(m.ok ? { kind: "reply", text: String(m.text || ""), ids: Array.isArray(m.ids) ? m.ids.map(String) : [] } : { kind: "local", why: m.why === "offline" ? "offline" : "busy" }); } }
  if (m.t === "tool") runTool(String(m.name), String(m.place_id));
  if (m.t === "state" && m.state && typeof m.state === "object") {
    const s = m.state;
    update((x) => ({ ...x, ...(Array.isArray(s.saved) ? { saved: s.saved } : {}), ...(Array.isArray(s.khutak) ? { khutak: s.khutak } : {}), ...(s.city && !x.city ? { city: s.city } : {}) }));
  }
  if (m.t === "nav" && typeof m.href === "string" && m.href.startsWith("/")) location.hash = "#" + encodeURI(m.href);
});

function runTool(name: string, id: string) {
  if (name === "add_to_mishwar") update((x) => (x.khutak.some((v) => v.id === id) ? x : { ...x, khutak: [...x.khutak, { id, at: Date.now() }] }));
  if (name === "save_place") update((x) => (x.saved.includes(id) ? x : { ...x, saved: [...x.saved, id] }));
}

/* memory: every change goes up so the page can keep it in the user's db */
let last = "";
const send = () => { const s = getState(); const j = JSON.stringify({ city: s.city, saved: s.saved, khutak: s.khutak }); if (j !== last) { last = j; up({ t: "save", state: JSON.parse(j) }); } };
subscribe(send);
setTimeout(send, 0);
up({ t: "ready" });

export function createAsker() {
  return async function ask(text: string, ctx: AskCtx): Promise<Asked> {
    if (alone) return { kind: "local", why: "offline" };
    const id = ++seq;
    for (const [k, f] of waiting) { waiting.delete(k); f({ kind: "stale" }); }
    return new Promise<Asked>((res) => {
      waiting.set(id, res);
      up({ t: "ask", id, text, city: ctx.city, visitor: ctx.visitor ?? null });
      setTimeout(() => { if (waiting.has(id)) { waiting.delete(id); res({ kind: "local", why: "busy" }); } }, 90000);
    });
  };
}
export const askSuhail = createAsker();

/* «اسألني عن المكان»: one place, its own data only; the answer streams into the section */
export type PlaceAnswer = { ok: true; text: string } | { ok: false; why: "busy" | "offline" };
const placeWait = new Map<number, { done: (a: PlaceAnswer) => void; part?: (t: string) => void }>();
window.addEventListener("message", (e) => {
  const m = e.data;
  if (!m || m.suhail !== 1 || e.source !== parent) return;
  const w = placeWait.get(m.id);
  if (!w) return;
  if (m.t === "place-part") w.part?.(String(m.text || ""));
  if (m.t === "place-answer") { placeWait.delete(m.id); w.done(m.ok ? { ok: true, text: String(m.text || "") } : { ok: false, why: m.why === "offline" ? "offline" : "busy" }); }
});
export function askPlace(placeId: string, q: string, part?: (t: string) => void): Promise<PlaceAnswer> {
  if (alone) return Promise.resolve({ ok: false, why: "offline" });
  const id = ++seq;
  return new Promise((res) => {
    placeWait.set(id, { done: res, part });
    up({ t: "ask-place", id, place_id: placeId, q });
    setTimeout(() => { if (placeWait.has(id)) { placeWait.delete(id); res({ ok: false, why: "busy" }); } }, 90000);
  });
}
