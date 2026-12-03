import { createHash } from "node:crypto";

/**
 * Fixed-window limiter keyed by SHA-256(ip + daily salt). The raw IP is never stored or logged.
 * In-memory per instance — adequate for the demo; a Supabase-backed bucket is the upgrade path.
 */
export function clientKey(ip: string, seed = process.env.RATE_SALT_SEED ?? "suhail", day = new Date().toISOString().slice(0, 10)) {
  return createHash("sha256").update(`${seed}:${day}:${ip}`).digest("hex").slice(0, 32);
}

export class RateLimiter {
  private hits = new Map<string, { start: number; n: number }>();
  constructor(private limit: number, private windowMs: number, private clock: () => number = Date.now) {}
  check(key: string): { ok: boolean; retryAfterSec: number } {
    const now = this.clock();
    const h = this.hits.get(key);
    if (!h || now - h.start >= this.windowMs) {
      this.hits.set(key, { start: now, n: 1 });
      return { ok: true, retryAfterSec: 0 };
    }
    h.n++;
    if (h.n > this.limit) return { ok: false, retryAfterSec: Math.ceil((h.start + this.windowMs - now) / 1000) };
    return { ok: true, retryAfterSec: 0 };
  }
}

export const limiters = {
  light: new RateLimiter(60, 60_000),
  suhailMinute: new RateLimiter(10, 60_000),
  suhailDay: new RateLimiter(100, 86_400_000),
  groundingGlobal: new RateLimiter(800, 86_400_000),
  eta: new RateLimiter(20, 60_000),
};
