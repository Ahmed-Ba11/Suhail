/**
 * System: the built app over real HTTP from Safari (WebKit), exercising data → transform → ranking → API.
 * Google keys are blank on the server, so this also proves graceful fallback without live services.
 */
import { expect, test } from "@playwright/test";

test("feed from the browser: Riyadh places with Diriyah kept as its own city", async ({ page }) => {
  await page.goto("/~offline"); // a page that stays put ("/" redirects a first visit, which would cut the fetch)
  const j = await page.evaluate(async () => (await fetch("/api/places/feed", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ city: "riyadh", category: "tourism", limit: 30 }) })).json());
  expect(j.items.length).toBeGreaterThan(0);
  expect(j.items.some((i: { place: { actualCityAr: string } }) => i.place.actualCityAr === "الدرعية")).toBe(true);
  expect(j.notes).toContain("no_location");
});

test("place detail falls back to file values, marked unverified", async ({ request }) => {
  const j = await (await request.get("/api/places/jeddah_kuuru_01")).json();
  expect(j.live).toBeNull();
  expect(j.attribution).toBeNull();
  expect(j.place.photos[0].card).toMatch(/^\/places\//);
});

test("events never include ended ones, in all three cities", async ({ request }) => {
  for (const city of ["jeddah", "riyadh", "makkah"]) {
    const j = await (await request.get(`/api/events?city=${city}`)).json();
    expect(j.events.every((e: { status: string }) => e.status !== "ended")).toBe(true);
  }
});

test("API errors are Arabic, JSON, and uncached", async ({ request }) => {
  const r = await request.post("/api/places/feed", { data: { city: "dammam" } });
  expect(r.status()).toBe(400);
  expect(r.headers()["cache-control"]).toContain("no-store");
  expect((await r.json()).error.message_ar).toBeTruthy();
});

test("agent degrades honestly when unavailable", async ({ request }) => {
  const r = await request.post("/api/suhail", { data: { messages: [{ role: "user", text: "أبي كافيه" }], context: { city: "jeddah" } } });
  expect(r.status()).toBe(503);
});
