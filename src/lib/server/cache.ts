/**
 * Tiny in-memory TTL cache (per server instance). Google content lives here ≤ TTL and never in a database.
 * Failures (null/undefined) are not cached, so a Google blip does not hide live data for the whole TTL.
 * Identical concurrent calls share one in-flight promise.
 */
export class TTLCache<V> {
  private m = new Map<string, { v: V; exp: number }>();
  private inflight = new Map<string, Promise<V>>();
  constructor(private ttlMs: number, private max = 500, private clock: () => number = Date.now) {}
  get(k: string): V | undefined {
    const e = this.m.get(k);
    if (!e) return undefined;
    if (e.exp <= this.clock()) { this.m.delete(k); return undefined; }
    return e.v;
  }
  has(k: string) { return this.get(k) !== undefined; }
  clear() { this.m.clear(); this.inflight.clear(); }
  set(k: string, v: V) {
    if (this.m.size >= this.max) this.m.delete(this.m.keys().next().value!);
    this.m.set(k, { v, exp: this.clock() + this.ttlMs });
  }
  async wrap(k: string, fn: () => Promise<V>): Promise<V> {
    const hit = this.get(k);
    if (hit !== undefined) return hit;
    const pending = this.inflight.get(k);
    if (pending) return pending;
    const p = fn()
      .then((v) => { if (v !== null && v !== undefined) this.set(k, v); return v; })
      .finally(() => this.inflight.delete(k));
    this.inflight.set(k, p);
    return p;
  }
}
