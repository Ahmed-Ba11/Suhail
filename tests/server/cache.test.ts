import { describe, expect, it } from "vitest";
import { TTLCache } from "@/lib/server/cache";

describe("TTLCache.wrap", () => {
  it("does not keep a failure (null) for the full TTL", async () => {
    const c = new TTLCache<string | null>(300_000);
    let n = 0;
    await c.wrap("k", async () => { n++; return null; });
    const v = await c.wrap("k", async () => { n++; return "ok"; });
    expect(v).toBe("ok");
    expect(n).toBe(2);
  });
  it("shares one in-flight call between identical concurrent requests", async () => {
    const c = new TTLCache<string>(300_000);
    let n = 0;
    const slow = () => new Promise<string>((ok) => { n++; setTimeout(() => ok("v"), 20); });
    const [a, b] = await Promise.all([c.wrap("k", slow), c.wrap("k", slow)]);
    expect([a, b]).toEqual(["v", "v"]);
    expect(n).toBe(1);
  });
});
