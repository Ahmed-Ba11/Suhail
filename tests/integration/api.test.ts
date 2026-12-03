/**
 * Integration: real route handlers + real data + transform + ranking, with Google stubbed at the fetch boundary.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as feed } from "@/app/api/places/feed/route";
import { GET as placeGet } from "@/app/api/places/[id]/route";
import { GET as events } from "@/app/api/events/route";
import { POST as confirm } from "@/app/api/confirm/route";
import { POST as suhail } from "@/app/api/suhail/route";
import { POST as eta } from "@/app/api/routes/eta/route";

let ipN = 0;
const req = (url: string, body?: unknown) =>
  new Request(`http://localhost${url}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${++ipN % 250}` },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

const fakeGoogle = vi.fn(async (url: string | URL | Request) => {
  const u = String(url);
  if (u.includes("places.googleapis.com/v1/places/")) {
    const id = u.split("/places/")[1]!.split("?")[0]!;
    return Response.json({ id, displayName: { text: "اسم حي" }, location: { latitude: 21.55, longitude: 39.15 }, rating: 4.5, userRatingCount: 400, currentOpeningHours: { openNow: true, nextCloseTime: "2099-01-01T00:00:00Z" }, businessStatus: "OPERATIONAL" });
  }
  if (u.includes("computeRoutes")) return Response.json({ routes: [{ duration: "600s" }] });
  return new Response("nope", { status: 404 });
});

beforeEach(() => {
  vi.stubEnv("GOOGLE_MAPS_SERVER_KEY", "test-key-not-real");
  vi.stubEnv("GEMINI_API_KEY", "");
  vi.stubEnv("SUPABASE_SECRET_KEY", "");
  vi.stubGlobal("fetch", fakeGoogle);
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("POST /api/places/feed", () => {
  it("returns ranked live+curated items for a city", async () => {
    const r = await feed(req("/api/places/feed", { city: "jeddah", category: "cafe" }));
    expect(r.status).toBe(200);
    const j = await r.json();
    expect(j.items.length).toBeGreaterThan(0);
    expect(j.items.every((i: { place: { category: string } }) => i.place.category === "cafe")).toBe(true);
    expect(j.items[0].live.rating).toBe(4.5);
    expect(j.attribution).toBe("Google Maps");
  });
  it("user in Jeddah gets ETAs from Routes", async () => {
    const j = await (await feed(req("/api/places/feed", { city: "jeddah", origin: { lat: 21.5433, lng: 39.1728 }, sort: "nearest" }))).json();
    expect(j.city).toMatchObject({ city: "jeddah", useDistance: true });
    expect(j.items[0].etaMin).toBe(10);
  });
  it("outside coverage without a chosen city → 422 with Arabic message", async () => {
    const r = await feed(req("/api/places/feed", { origin: { lat: 26.4, lng: 50.1 } }));
    expect(r.status).toBe(422);
    expect((await r.json()).error.message_ar).toContain("جدة والرياض ومكة");
  });
  it("location denied + nearest → empty with no_location note", async () => {
    const j = await (await feed(req("/api/places/feed", { city: "riyadh", sort: "nearest" }))).json();
    expect(j.items).toEqual([]);
    expect(j.notes).toContain("no_location");
  });
  it("Google down → still serves curated data (fallback, unverified)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 500 })));
    const j = await (await feed(req("/api/places/feed", { city: "makkah" }))).json();
    expect(j.items.length).toBeGreaterThan(0);
    expect(j.items[0].live).toBeNull();
  });
  it("rejects invalid input", async () => {
    expect((await feed(req("/api/places/feed", "{bad"))).status).toBe(400);
    expect((await feed(req("/api/places/feed", { city: "dammam" }))).status).toBe(400);
  });
});

describe("GET /api/places/[id]", () => {
  it("404 for unknown id", async () => {
    expect((await placeGet(req("/api/places/x"), { params: Promise.resolve({ id: "x" }) })).status).toBe(404);
  });
  it("returns place, live details and attribution", async () => {
    const j = await (await placeGet(req("/api/places/jeddah_kuuru_01"), { params: Promise.resolve({ id: "jeddah_kuuru_01" }) })).json();
    expect(j.place.id).toBe("jeddah_kuuru_01");
    expect(j.live.displayName).toBe("اسم حي");
    expect(j.attribution.provider).toBe("Google Maps");
  });
});

describe("GET /api/events", () => {
  it("never returns ended events", async () => {
    const j = await (await events(req("/api/events?city=riyadh"))).json();
    expect(j.events.every((e: { status: string }) => e.status !== "ended")).toBe(true);
  });
  it("400 on unknown city", async () => {
    expect((await events(req("/api/events?city=x"))).status).toBe(400);
  });
});

describe("POST /api/routes/eta", () => {
  it("rejects origins or destinations outside the three cities (quota abuse)", async () => {
    expect((await eta(req("/api/routes/eta", { origin: { lat: 51.5, lng: -0.1 }, destinations: [{ lat: 21.55, lng: 39.15 }] }))).status).toBe(400);
    expect((await eta(req("/api/routes/eta", { origin: { lat: 21.54, lng: 39.17 }, destinations: [{ lat: 40.7, lng: -74 }] }))).status).toBe(400);
  });
  it("accepts a trip inside one city", async () => {
    const j = await (await eta(req("/api/routes/eta", { origin: { lat: 21.54, lng: 39.17 }, destinations: [{ lat: 21.55, lng: 39.15 }] }))).json();
    expect(j.minutes).toEqual([10]);
  });
});

describe("POST /api/confirm", () => {
  it("503 (not a silent 204) when the store is not configured", async () => {
    expect((await confirm(req("/api/confirm", { place_id: "jeddah_kuuru_01", amount_bucket: 12, matched: true }))).status).toBe(503);
  });
  it("404 for unknown place", async () => {
    expect((await confirm(req("/api/confirm", { place_id: "nope", amount_bucket: 1, matched: true }))).status).toBe(404);
  });
});

describe("POST /api/suhail", () => {
  it("503 when the agent key is missing (no crash)", async () => {
    const r = await suhail(req("/api/suhail", { messages: [{ role: "user", text: "هلا" }], context: { city: "jeddah" } }));
    expect(r.status).toBe(503);
  });
});

describe("rate limiting", () => {
  it("returns 429 after 60 light requests from one client", async () => {
    const mk = () => new Request("http://localhost/api/events?city=jeddah", { headers: { "x-forwarded-for": "9.9.9.9" } });
    let last = 200;
    for (let i = 0; i < 62; i++) last = (await events(mk())).status;
    expect(last).toBe(429);
  });
});
