/** E2E (WebKit iPhone): «كمّل مشوارك» — «دلّني» asks «رحت لـ…؟», recording is the user's choice, then the next stop. */
import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

type Seed = { khutak?: { id: string; at: number }[] };
async function seed(page: Page, extra: Seed = {}) {
  await page.addInitScript((x) => {
    if (!localStorage.getItem("suhail:v1")) localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true }, ...x }));
  }, extra);
}
async function cafes(page: Page): Promise<{ id: string; name: string }[]> {
  const feed = await (await page.request.post("/api/places/feed", { data: { city: "riyadh", sort: "best", limit: 30 } })).json();
  return feed.items.map((i: { place: { id: string; nameAr: string } }) => ({ id: i.place.id, name: i.place.nameAr }));
}
/** a place whose page has «دلّني»; its link opens maps in a new tab, so the test keeps it on this page */
async function openWithNav(page: Page) {
  for (const p of await cafes(page)) {
    await page.goto("/place/" + p.id);
    const cta = page.locator(".dock .cta");
    if (await cta.count()) {
      await cta.evaluate((a) => a.addEventListener("click", (e) => e.preventDefault()));
      return { ...p, cta };
    }
  }
  throw new Error("no place with a navigation link");
}
const store = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("suhail:v1") ?? "{}"));

test.describe("journey", () => {
  test("«دلّني» asks whether you went; «ما رحت» records nothing", async ({ page }) => {
    await seed(page);
    const p = await openWithNav(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.name);
    await p.cta.click();
    const panel = page.getByRole("group", { name: "رحت لـ" + p.name + "؟" });
    await expect(panel).toBeVisible();
    await panel.getByRole("button", { name: "ما رحت" }).click();
    await expect(panel).toHaveCount(0);
    expect((await store(page)).khutak ?? []).toEqual([]);
  });

  test("recording keeps the place and time only, then «كمّل مشوارك» shows the next stop", async ({ page }) => {
    await seed(page);
    const p = await openWithNav(page);
    await p.cta.click();
    await page.getByRole("button", { name: "سجّله في خطاك" }).click();
    const k = (await store(page)).khutak;
    expect(k).toHaveLength(1);
    expect(k[0].id).toBe(p.id);
    expect(JSON.stringify(k)).not.toMatch(/lat|lng/);
    await expect(page.getByRole("link", { name: "كمّل مشوارك" })).toBeFocused();
    await page.getByRole("link", { name: "كمّل مشوارك" }).click();
    await expect(page).toHaveURL(new RegExp("/journey\\?from=" + p.id));
    await expect(page.getByRole("heading", { level: 1, name: "كمّل مشوارك" })).toBeVisible();
    const tl = page.locator("ol.tl");
    await expect(tl.locator(".stop.done")).toContainText(p.name);
    // either a next stop or an honest «ما لقيت…» with the other kind
    await expect(tl.locator(".stop.now, .stop.none")).toHaveCount(1);
  });

  test("home offers «كمّل مشوارك» only for a visit within this outing", async ({ page }) => {
    const [p] = await cafes(page);
    await seed(page, { khutak: [{ id: p!.id, at: Date.now() - 30 * 60e3 }] });
    await page.goto("/");
    const card = page.getByRole("link", { name: /كمّل مشوارك/ });
    await expect(card).toContainText("بعد " + p!.name);
    await card.click();
    await expect(page).toHaveURL(new RegExp("/journey\\?from=" + p!.id));
  });

  test("an old visit offers nothing on home", async ({ page }) => {
    const [p] = await cafes(page);
    await seed(page, { khutak: [{ id: p!.id, at: Date.now() - 9 * 3600e3 }] });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: "على ويـن اليوم؟" })).toBeVisible();
    await expect(page.getByRole("link", { name: /كمّل مشوارك/ })).toHaveCount(0);
  });

  test("a journey link without a place goes home", async ({ page }) => {
    await seed(page);
    await page.goto("/journey?from=nothing");
    await expect(page.getByRole("heading", { level: 1, name: "ما لقيت المكان" })).toBeVisible();
    await expect(page).toHaveURL(/\/$/, { timeout: 15_000 });
  });
});
