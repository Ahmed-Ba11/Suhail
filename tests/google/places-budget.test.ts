/** Places quota protection for the feed: cached places are free, uncached fetches are capped per request and per day. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getLivePlaces, resetPlacesState, LIVE_FETCH_PER_REQUEST } from "@/lib/google/places";

const ids = Array.from({ length: 23 }, (_, i) => `ChIJplace${String(i).padStart(4, "0")}`);
let calls = 0;

beforeEach(() => {
  vi.stubEnv("SUHAIL_EXTERNAL", "");
  vi.stubEnv("GOOGLE_MAPS_SERVER_KEY", "test");
  vi.stubEnv("PLACES_DAILY_CAP", "40");
  resetPlacesState();
  calls = 0;
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    calls++;
    const id = url.split("/places/")[1]!.split("?")[0];
    return new Response(JSON.stringify({ id, rating: 4.5, userRatingCount: 100 }), { status: 200 });
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("getLivePlaces budget", () => {
  it("fetches at most LIVE_FETCH_PER_REQUEST uncached places in one request, in the given order", async () => {
    const m = await getLivePlaces(ids);
    expect(calls).toBe(LIVE_FETCH_PER_REQUEST);
    expect(m.get(ids[0]!)?.rating).toBe(4.5);
    expect(m.get(ids[22]!)).toBeNull();
  });
  it("cached places cost nothing, so the next request fills the rest", async () => {
    await getLivePlaces(ids);
    calls = 0;
    const m = await getLivePlaces(ids);
    expect(calls).toBe(ids.length - LIVE_FETCH_PER_REQUEST);
    expect([...m.values()].every((v) => v?.rating === 4.5)).toBe(true);
  });
  it("stops calling Google once the daily cap is reached; the feed falls back to file data", async () => {
    const many = Array.from({ length: 60 }, (_, i) => `ChIJother${String(i).padStart(4, "0")}`);
    for (let k = 0; k < 6; k++) await getLivePlaces(many.slice(k * 10, k * 10 + 10));
    expect(calls).toBe(40);
  });
});
