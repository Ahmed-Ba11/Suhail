import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { clientKey, type RateLimiter } from "./rate-limit";

export function apiError(status: number, code: string, message_ar: string, headers?: Record<string, string>) {
  return NextResponse.json({ error: { code, message_ar } }, { status, headers });
}

export function ipOf(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "0.0.0.0";
}

/** Applies limiters in order; returns an error response or null. */
export function limit(req: Request, ...ls: RateLimiter[]) {
  const key = clientKey(ipOf(req));
  for (const l of ls) {
    const r = l.check(key);
    if (!r.ok) return apiError(429, "rate_limited", "طلبات كثيرة، جرّب بعد شوي", { "Retry-After": String(r.retryAfterSec) });
  }
  return null;
}

export async function parseJson<T>(req: Request, schema: ZodType<T>): Promise<{ data: T } | { res: NextResponse }> {
  let body: unknown;
  try { body = await req.json(); } catch { return { res: apiError(400, "bad_json", "الطلب غير صالح") }; }
  const p = schema.safeParse(body);
  if (!p.success) return { res: apiError(400, "invalid_input", "مدخلات غير صالحة") };
  return { data: p.data };
}

export function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 8000) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(ms), cache: "no-store" });
}
