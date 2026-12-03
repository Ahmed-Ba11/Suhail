/** Tiny in-memory TTL cache (per server instance). Google content lives here ≤ TTL and never in a database. */
export class TTLCache<V> {
  private m = new Map<string, { v: V; exp: number }>();
  constructor(private ttlMs: number, private max = 500, private clock: () => number = Date.now) {}
  get(k: string): V | undefined {
    const e = this.m.get(k);
    if (!e) return undefined;
    if (e.exp <= this.clock()) { this.m.delete(k); return undefined; }
    return e.v;
  }
  set(k: string, v: V) {
    if (this.m.size >= this.max) this.m.delete(this.m.keys().next().value!);
    this.m.set(k, { v, exp: this.clock() + this.ttlMs });
  }
  async wrap(k: string, fn: () => Promise<V>): Promise<V> {
    const hit = this.get(k);
    if (hit !== undefined) return hit;
    const v = await fn();
    this.set(k, v);
    return v;
  }
}
