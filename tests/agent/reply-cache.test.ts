import { describe, expect, it } from "vitest";
import { replyCacheKey } from "@/lib/agent/reply-cache";

const one = (text: string) => [{ role: "user" as const, text }];

describe("replyCacheKey (repeated questions)", () => {
  it("same question and city → same key, ignoring case/spaces/punctuation", () => {
    expect(replyCacheKey(one("أبي كافيه هادي؟"), { city: "jeddah" })).toBe(replyCacheKey(one("  أبي   كافيه هادي "), { city: "jeddah" }));
  });
  it("different city → different key", () => {
    expect(replyCacheKey(one("أبي مطعم"), { city: "jeddah" })).not.toBe(replyCacheKey(one("أبي مطعم"), { city: "riyadh" }));
  });
  it("never caches personal context: a profile summary or a multi-turn chat gives no key", () => {
    expect(replyCacheKey(one("أبي مطعم"), { city: "jeddah", profileSummary: "يحب القهوة المختصة" })).toBeNull();
    expect(replyCacheKey([...one("هلا"), { role: "assistant", text: "هلا" }, ...one("أبي مطعم")], { city: "jeddah" })).toBeNull();
  });
  it("the key is a hash, not the question text", () => {
    const k = replyCacheKey(one("أبي مطعم"), { city: "jeddah" })!;
    expect(k).toMatch(/^[a-f0-9]{64}$/);
  });
});
