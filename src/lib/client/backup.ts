"use client";
/**
 * «احفظ نسخة من خطاك» (privacy promise: a file you carry to a new phone). The file holds خطاك and saved places
 * only. A restored file is untrusted input: size-capped, parsed, checked item by item through the store's schema,
 * merged (nothing already here is lost), and never able to write a position.
 */
import { z } from "zod";
import { getState, update, Visit } from "./store";

const MAX_BYTES = 2_000_000;
const MAX_VISITS = 500;
const MAX_SAVED = 500;
const MAX_ID = 200;

export function backupText(now = Date.now()): string {
  const s = getState();
  return JSON.stringify({ app: "suhail", v: 1, savedAt: now, saved: s.saved, khutak: s.khutak });
}

const File = z.object({ app: z.literal("suhail"), saved: z.array(z.unknown()).catch([]), khutak: z.array(z.unknown()).catch([]) });

export function restoreBackup(text: string): { ok: true; added: number } | { ok: false } {
  if (text.length > MAX_BYTES) return { ok: false };
  let file: z.infer<typeof File>;
  try { file = File.parse(JSON.parse(text)); } catch { return { ok: false }; }
  const latest = Date.now() + 86_400_000;
  const visits = file.khutak.flatMap((v) => {
    const r = Visit.safeParse(v);
    return r.success && Number.isInteger(r.data.at) && r.data.at > 0 && r.data.at <= latest && r.data.id.length > 0 && r.data.id.length <= MAX_ID ? [r.data] : [];
  });
  const saved = file.saved.filter((x): x is string => typeof x === "string" && x.length > 0 && x.length <= MAX_ID);
  let added = 0;
  update((s) => {
    const key = (v: { id: string; at: number }) => v.id + "@" + v.at;
    const have = new Set(s.khutak.map(key));
    const fresh = visits.filter((v) => !have.has(key(v)) && (have.add(key(v)), true));
    const kept = [...s.khutak, ...fresh].sort((a, b) => a.at - b.at).slice(-MAX_VISITS);
    const keptKeys = new Set(kept.map(key));
    added = fresh.filter((v) => keptKeys.has(key(v))).length;
    return { ...s, khutak: kept, saved: [...new Set([...s.saved, ...saved])].slice(0, MAX_SAVED) };
  });
  return { ok: true, added };
}
