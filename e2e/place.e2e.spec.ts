/** E2E (WebKit iPhone): place page — identity, facts, ask, similar, dock, back to where you came from. */
import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

async function seed(page: Page) {
  await page.goto("/~offline");
  await page.evaluate(() => localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true } })));
}
async function firstPlace(page: Page): Promise<{ id: string; nameAr: string }> {
  const feed = await (await page.request.post("/api/places/feed", { data: { city: "riyadh", sort: "best", limit: 5 } })).json();
  return feed.items[0].place;
}

test.describe("place page", () => {
  test("«دلّني» opens Google Maps directions to this place (dock and card)", async ({ page }) => {
    const feed = await (await page.request.post("/api/places/feed", { data: { city: "riyadh", sort: "best", limit: 10 } })).json();
    const p = feed.items.map((i: { place: { id: string; nameAr: string; googlePlaceId: string | null } }) => i.place).find((x: { googlePlaceId: string | null }) => x.googlePlaceId);
    const want = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(p.nameAr) + "&destination_place_id=" + encodeURIComponent(p.googlePlaceId) + "&travelmode=driving";
    await seed(page);
    await page.goto("/place/" + p.id);
    await expect(page.locator(".dock .cta")).toHaveAttribute("href", want);
    // a rail card (similar places) uses the same directions link
    const card = page.locator(".sim .hc a[aria-label^='دلّني على']").first();
    if (await card.count()) await expect(card).toHaveAttribute("href", /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=[^&]+&destination_place_id=[^&]+&travelmode=driving$/);
  });

  test("an unknown place is a 404", async ({ page }) => {
    const r = await page.goto("/place/not-a-place");
    expect(r?.status()).toBe(404);
  });

  test("shows the place: name, kind · area, decision facts, and Google Maps from the stored id", async ({ page }) => {
    await seed(page);
    const p = await firstPlace(page);
    await page.goto("/place/" + p.id);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.nameAr);
    await expect(page.locator(".facts")).toBeVisible();
    await expect(page.locator(".gal .cred")).not.toBeEmpty(); // the photo credits who took it
    await expect(page.locator(".prac2 dl > div > :not(dt):not(dd)")).toHaveCount(0); // valid definition list
    await expect(page.getByText("بالسيارة")).toHaveCount(0); // no location → no arrival time
    // the glass over the photo follows the photo (adaptive glyph), even when the photo loaded before hydration
    await expect(page.locator(".psave [data-glyph]").first()).toBeAttached();
    const maps = page.getByRole("link", { name: /في خرائط قوقل$/ }).first();
    if (await maps.count()) await expect(maps).toHaveAttribute("href", /query_place_id=/);
  });

  test("an ask chip sends the question with the place name to Suhail's results", async ({ page }) => {
    await page.route("**/api/suhail", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await seed(page);
    const p = await firstPlace(page);
    await page.goto("/place/" + p.id);
    const chip = page.locator(".aq-chips button").first();
    const q = (await chip.textContent())!.trim();
    await chip.click();
    await expect(page).toHaveURL(/\/\?q=/);
    expect(decodeURIComponent(new URL(page.url()).searchParams.get("q")!)).toBe(q + " " + p.nameAr);
  });

  test("a similar place opens its own page", async ({ page }) => {
    await seed(page);
    const p = await firstPlace(page);
    await page.goto("/place/" + p.id);
    const sim = page.locator(".sim .hc .hit").first();
    if (!(await sim.count())) test.skip(true, "no similar places for this one");
    await sim.click();
    await expect(page).toHaveURL(/\/place\//);
    await expect(page).not.toHaveURL(new RegExp(p.id + "$"));
  });

  test("results → place → back shows the same results without asking again", async ({ page }) => {
    let asks = 0;
    await page.route("**/api/suhail", (r) => { asks++; return r.fulfill({ status: 503, contentType: "application/json", body: "{}" }); });
    await seed(page);
    await page.goto("/");
    await page.getByRole("textbox", { name: "اوصف لي طلعتك، وأنا أدلّك" }).click();
    await page.getByRole("button", { name: "قهوة هادية أقدر أشتغل فيها" }).click();
    const card = page.locator(".res .card").first();
    await expect(card).toBeVisible();
    const name = await card.locator("h3").textContent();
    await card.click();
    await expect(page).toHaveURL(/\/place\//);
    await page.getByRole("button", { name: "رجوع" }).click();
    await expect(page).toHaveURL(/\?q=/);
    await expect(page.locator(".res .card h3").first()).toHaveText(name!);
    expect(asks).toBe(1);
  });

  test("opened directly, «رجوع» goes home", async ({ page }) => {
    await seed(page);
    const p = await firstPlace(page);
    await page.goto("/place/" + p.id);
    await page.getByRole("button", { name: "رجوع" }).click();
    await expect(page).toHaveURL(/localhost:\d+\/$/);
  });

  test("360px: no horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await seed(page);
    const p = await firstPlace(page);
    await page.goto("/place/" + p.id);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});
