/**
 * Live smoke test against Google with the real key (skipped without it). Prints no secrets.
 * Run: node --env-file=.env.local node_modules/vitest/vitest.mjs run tests/live
 */
import { describe, expect, it } from "vitest";
import { getLivePlace, PAGE_MASK } from "@/lib/google/places";
import { etaMinutes } from "@/lib/google/routes";
import { describePlace } from "@/lib/google/grounding-lite";
import { getPlace } from "@/lib/data/places";

describe.skipIf(!process.env.GOOGLE_MAPS_SERVER_KEY || !process.env.LIVE)("Google live", { timeout: 30_000 }, () => {
  it("Place Details returns live fields for a curated place", async () => {
    const p = getPlace("jeddah_kuuru_01")!;
    const live = await getLivePlace(p.googlePlaceId!, PAGE_MASK);
    console.log("places:", JSON.stringify({ name: live?.displayName, rating: live?.rating, n: live?.userRatingCount, open: live?.openNow, loc: !!live?.location, hours: live?.weekdayHoursAr?.length }));
    expect(live?.location).toBeTruthy();
  });
  it("Route Matrix returns minutes", async () => {
    const m = await etaMinutes({ lat: 21.543, lng: 39.172 }, [{ lat: 21.6, lng: 39.11 }]);
    console.log("eta:", m);
    expect(typeof m[0]).toBe("number");
  });
  it("Grounding Lite returns a summary", async () => {
    const g = await describePlace("كورو مطعم جدة");
    console.log("grounding:", g ? g.text.slice(0, 200) : null, g?.attributions.length);
    expect(g).not.toBeNull();
  });
});
