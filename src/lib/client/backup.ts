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

export function backupText(now = Date.now()): string {
  const s = getState();
  return JSON.stringify({ app: "suhail", v: 1, savedAt: now, saved: s.saved, khutak: s.khutak });
}

const File = z.object({ app: z.literal("suhail"), saved: z.array(z.unknown()).catch([]), khutak: z.array(z.unknown()).catch([]) });

export function restoreBackup(text: string): { ok: true; added: number } | { ok: false } {
  if (text.length > MAX_BYTES) return { ok: false };
  let file: z.infer<typeof File>;
  try { file = File.parse(JSON.parse(text)); } catch { return { ok: false }; }
  const visits = file.khutak.flatMap((v) => { const r = Visit.safeParse(v); return r.success ? [r.data] : []; });
  const saved = file.saved.filter((x): x is string => typeof x === "string" && x.length > 0 && x.length <= 200);
  let added = 0;
  update((s) => {
    const have = new Set(s.khutak.map((v) => v.id + "@" + v.at));
    const fresh = visits.filter((v) => !have.has(v.id + "@" + v.at) && (have.add(v.id + "@" + v.at), true));
    added = fresh.length;
    return {
      ...s,
      khutak: [...s.khutak, ...fresh].sort((a, b) => a.at - b.at).slice(-MAX_VISITS),
      saved: [...new Set([...s.saved, ...saved])],
    };
  });
  return { ok: true, added };
}
