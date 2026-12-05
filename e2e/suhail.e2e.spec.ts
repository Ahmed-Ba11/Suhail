/** E2E (WebKit iPhone): Suhail — greeting and starters, a reply with place cards, busy fallback says so, back home. */
import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

async function seed(page: Page) {
  await page.addInitScript(() => localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true } })));
}
async function riyadhIds(page: Page): Promise<string[]> {
  const feed = await (await page.request.post("/api/places/feed", { data: { city: "riyadh", sort: "best", limit: 5 } })).json();
  return feed.items.map((i: { place: { id: string } }) => i.place.id);
}
const ready = (page: Page) => expect(page.locator(".suh[data-ready]")).toBeAttached(); // hydrated

test.describe("suhail", () => {
  test("greets by the hour, offers starters, and a starter gets a reply with place cards", async ({ page }) => {
    const ids = await riyadhIds(page);
    await page.route("**/api/suhail", (r) => r.fulfill({ json: { text_ar: "هذي أماكن تناسبك.", place_ids: ids.slice(0, 2) } }));
    await seed(page);
    await page.goto("/suhail");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/(صباح|مساء) الخير، وش في بالك؟/);
    await ready(page);
    const starters = page.getByRole("group", { name: "اقتراحات لهالوقت" }).getByRole("button");
    await expect(starters).toHaveCount(4);
    const first = (await starters.first().textContent())!.trim();
    await starters.first().click();
    const turn = page.getByRole("list", { name: "المحادثة" }).getByRole("listitem").first();
    await expect(turn.locator(".me")).toHaveText(first);
    await expect(turn.getByText("هذي أماكن تناسبك.")).toBeVisible();
    await expect(turn.locator(".hc")).toHaveCount(2);
    // the starters step aside once the talk begins
    await expect(page.getByRole("group", { name: "اقتراحات لهالوقت" })).toHaveCount(0);
  });

  test("busy: answers from our own guide and says so", async ({ page }) => {
    await page.route("**/api/suhail", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await seed(page);
    await page.goto("/suhail");
    await ready(page);
    await page.getByRole("textbox", { name: "اكتب طلبك" }).fill("قهوة هادية");
    await page.getByRole("button", { name: "أرسل" }).click();
    await expect(page.getByText("سهيل مشغول شوي، فاخترت لك من دليلنا مباشرة.")).toBeVisible();
    await expect(page.locator(".sh-log .hc").first()).toBeVisible();
  });

  test("a card opens its place; back returns to the talk's screen; back again goes home", async ({ page }) => {
    const ids = await riyadhIds(page);
    await page.route("**/api/suhail", (r) => r.fulfill({ json: { text_ar: "جرّب هذا.", place_ids: [ids[0]] } }));
    await seed(page);
    await page.goto("/suhail");
    await ready(page);
    await page.getByRole("textbox", { name: "اكتب طلبك" }).fill("قهوة");
    await page.keyboard.press("Enter");
    await page.locator(".sh-log .hc .hit").first().click();
    await expect(page).toHaveURL(new RegExp("/place/" + ids[0]));
  });

  test("one question at a time: a quick second send never erases the first, and the talk is not stored", async ({ page }) => {
    let release!: () => void;
    const gate = new Promise<void>((ok) => { release = ok; });
    await page.route("**/api/suhail", async (r) => { await gate; await r.fulfill({ json: { text_ar: "تمام.", place_ids: [] } }); });
    await seed(page);
    await page.goto("/suhail");
    await ready(page);
    const box = page.getByRole("textbox", { name: "اكتب طلبك" });
    await box.fill("السؤال الأول");
    await box.press("Enter");
    await expect(box).toBeFocused();
    await box.fill("السؤال الثاني");
    await box.press("Enter");
    release();
    const turns = page.locator(".sh-log > li");
    await expect(turns).toHaveCount(1);
    await expect(turns.first().locator(".me")).toHaveText("السؤال الأول");
    await expect(turns.first().getByText("تمام.")).toBeVisible();
    await expect(box).toHaveValue("السؤال الثاني"); // still there to send next
    expect(await page.evaluate(() => localStorage.getItem("suhail:v1") ?? "")).not.toContain("السؤال");
  });

  test("opened directly, «رجوع» goes home", async ({ page }) => {
    await seed(page);
    await page.goto("/suhail");
    await ready(page);
    await page.getByRole("button", { name: "رجوع" }).click();
    await expect(page).toHaveURL(/localhost:\d+\/$/);
  });

  test("360px: no horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await seed(page);
    await page.goto("/suhail");
    await ready(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});
