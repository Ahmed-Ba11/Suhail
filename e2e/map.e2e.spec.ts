/** E2E (WebKit iPhone): map — list without a map, kind chips, ask bar, pins ↔ cards (Google stubbed: no real calls). */
import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

async function seed(page: Page) {
  await page.addInitScript(() => localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true } })));
}
const noGoogle = (page: Page) => page.route("https://maps.googleapis.com/**", (r) => r.abort());

/** a tiny stand-in for Google Maps: markers are plain elements inside the map box */
async function stubGoogle(page: Page) {
  await page.route("https://maps.googleapis.com/maps/api/js**", (r) => r.fulfill({ contentType: "text/javascript", body: "window.__suhailMaps && window.__suhailMaps();" }));
  await page.addInitScript(() => {
    class M { el: HTMLElement; constructor(el: HTMLElement) { this.el = el; (window as any).__map = { pans: 0 }; } panTo() { (window as any).__map.pans++; } fitBounds() {} setCenter() {} setZoom() {} }
    class K {
      map: any; content: HTMLElement; zIndex = 0; position: unknown;
      constructor(o: { map: M; content: HTMLElement; position: unknown; title?: string }) {
        this.map = o.map; this.content = o.content; this.position = o.position;
        o.content.dataset.title = o.title ?? ""; o.map.el.appendChild(o.content);
      }
      addListener(_e: string, fn: () => void) { this.content.addEventListener("click", fn); }
    }
    class B { extend() {} }
    (window as any).google = { maps: { importLibrary: async (n: string) => (n === "maps" ? { Map: M } : n === "marker" ? { AdvancedMarkerElement: K } : { LatLngBounds: B }) } };
  });
  // live positions for the city's places (Google's, live in the real app)
  await page.route("**/api/places/feed", async (r) => {
    const res = await r.fetch();
    const j = await res.json();
    j.items.forEach((it: any, i: number) => { it.live = { ...(it.live ?? {}), location: { lat: 24.7 + i / 100, lng: 46.6 + i / 100 } }; });
    await r.fulfill({ response: res, json: j });
  });
}

test.describe("map", () => {
  test("without Google's map the places still show as cards, with a calm note", async ({ page }) => {
    await noGoogle(page);
    await seed(page);
    await page.goto("/map");
    await expect(page.locator(".mrail .hc").first()).toBeVisible();
    await expect(page.locator(".mcount")).not.toBeEmpty();
  });

  test("kind chips filter the cards and can be combined", async ({ page }) => {
    await noGoogle(page);
    await seed(page);
    await page.goto("/map");
    await expect(page.locator(".mrail .hc").first()).toBeVisible();
    const all = await page.locator(".mrail .hc").count();
    await page.getByRole("button", { name: "مطاعم" }).click();
    await expect(page.getByRole("button", { name: "مطاعم" })).toHaveAttribute("aria-pressed", "true");
    const kinds = await page.locator(".mrail .hc .hd p").allTextContents();
    expect(kinds.length).toBeGreaterThan(0);
    expect(kinds.every((k) => k.startsWith("مطعم"))).toBe(true);
    await page.getByRole("button", { name: "قهوة وحلا" }).click();
    const both = await page.locator(".mrail .hc .hd p").allTextContents();
    expect(both.every((k) => k.startsWith("مطعم") || k.startsWith("كافيه"))).toBe(true);
    expect(both.length).toBeLessThanOrEqual(all);
  });

  test("the ask bar takes the request to Suhail's results", async ({ page }) => {
    await noGoogle(page);
    await page.route("**/api/suhail", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await seed(page);
    await page.goto("/map");
    await expect(page.locator(".mrail .hc").first()).toBeVisible(); // hydrated
    await page.getByRole("textbox", { name: "اوصف لي المكان اللي تبيه" }).fill("قهوة هادية");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/\?q=/);
  });

  test("a pin brings its card, and a card in the rail lights its pin", async ({ page }) => {
    await stubGoogle(page);
    await seed(page);
    await page.goto("/map");
    const pins = page.locator(".mapc .pin");
    if (!(await page.locator(".mapc .pin").first().isVisible().catch(() => false))) {
      await page.waitForTimeout(1500);
      test.skip((await pins.count()) === 0, "this build has no browser map key, so the map never loads");
    }
    const third = pins.nth(2);
    const title = await third.getAttribute("data-title");
    await third.dispatchEvent("click"); // the stub lays pins out in flow, under the top bar
    await expect(third).toHaveClass(/\bon\b/);
    const card = page.locator(".mslot.on");
    await expect(card.locator("h3")).toHaveText(title!);
    await expect.poll(async () => card.evaluate((el) => {
      const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth;
    })).toBe(true);
    // scrolling the rail to the first card lights the first pin
    await page.locator(".mrail .mslot").first().scrollIntoViewIfNeeded();
    await expect(pins.first()).toHaveClass(/\bon\b/, { timeout: 4000 });
  });

  test("360px: no horizontal overflow", async ({ page }) => {
    await noGoogle(page);
    await page.setViewportSize({ width: 360, height: 740 });
    await seed(page);
    await page.goto("/map");
    await expect(page.locator(".mrail .hc").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});
