// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULTS, KEY, clearAll, getState, subscribe, update } from "@/lib/client/store";

beforeEach(async () => { vi.restoreAllMocks(); await clearAll(); localStorage.clear(); });

describe("on-device store (one key, schema-validated)", () => {
  it("uses the single key suhail:v1", () => {
    expect(KEY).toBe("suhail:v1");
  });
  it("starts from defaults when nothing is stored", () => {
    expect(getState()).toEqual(DEFAULTS);
    expect(getState().city).toBeNull();
  });
  it("storage full (setItem throws, getItem works) → the update still holds in memory", () => {
    localStorage.setItem(KEY, JSON.stringify({ city: "riyadh" }));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("full", "QuotaExceededError"); });
    update((s) => ({ ...s, city: "makkah" }));
    expect(getState().city).toBe("makkah");
  });
  it("recent keeps the last 20, never wipes the history", () => {
    localStorage.setItem(KEY, JSON.stringify({ recent: Array.from({ length: 21 }, (_, i) => "q" + i) }));
    const r = getState().recent;
    expect(r).toHaveLength(20);
    expect(r[19]).toBe("q20");
  });
  it("bad JSON → defaults, never a crash", () => {
    localStorage.setItem(KEY, "{not json");
    expect(getState()).toEqual(DEFAULTS);
  });
  it("one invalid field falls back alone; the rest is kept", () => {
    localStorage.setItem(KEY, JSON.stringify({ city: "dubai", who: "local", saved: ["a"] }));
    const s = getState();
    expect(s.city).toBeNull();
    expect(s.who).toBe("local");
    expect(s.saved).toEqual(["a"]);
  });
  it("update persists and notifies subscribers", () => {
    const fn = vi.fn();
    const off = subscribe(fn);
    update((s) => ({ ...s, city: "jeddah" }));
    expect(fn).toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem(KEY)!).city).toBe("jeddah");
    expect(getState().city).toBe("jeddah");
    off();
  });
  it("never persists a location, whatever a caller passes (privacy promise)", () => {
    update((s) => ({ ...s, city: "riyadh", origin: { lat: 24.7, lng: 46.6 }, lat: 24.7, lng: 46.6 }) as typeof s);
    const raw = localStorage.getItem(KEY)!;
    expect(raw).not.toMatch(/lat|lng|origin|24\.7|46\.6/);
  });
  it("works when storage is blocked (private mode): defaults in memory, no throw", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("SecurityError"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("QuotaExceeded"); });
    expect(() => update((s) => ({ ...s, city: "makkah" }))).not.toThrow();
    expect(getState().city).toBe("makkah");
  });
  it("clearAll removes everything we stored", async () => {
    update((s) => ({ ...s, city: "riyadh", saved: ["x"] }));
    await clearAll();
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(getState()).toEqual(DEFAULTS);
  });
});
