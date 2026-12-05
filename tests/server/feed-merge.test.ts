import { describe, expect, it } from "vitest";
import { dataset } from "@/lib/data/places";
import type { LivePlace } from "@/lib/google/places";
import { mergeLive } from "@/lib/server/feed";

describe("mergeLive", () => {
  const p = dataset().places[0]!;
  it("passes the live Google location through for the map (live only, never from our files)", () => {
    const live = { location: { lat: 24.7, lng: 46.6 }, rating: 4.4 } as unknown as LivePlace;
    expect(mergeLive(p, live).live?.location).toEqual({ lat: 24.7, lng: 46.6 });
  });
  it("no live data → no location", () => {
    expect(mergeLive(p, null).live).toBeNull();
  });
});
