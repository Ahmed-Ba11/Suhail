/** E2E (WebKit iPhone): خطاك — days of recorded places, what was paid, delete with undo; nothing but id, time, amount. */
import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

async function seed(page: Page, khutak: { id: string; at: number; paid?: number }[] = []) {
  await page.addInitScript((k) => {
    if (!localStorage.getItem("suhail:v1")) localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true }, khutak: k }));
  }, khutak);
}
async function riyadh(page: Page): Promise<{ id: string; name: string }[]> {
  const feed = await (await page.request.post("/api/places/feed", { data: { city: "riyadh", sort: "best", limit: 5 } })).json();
  return feed.items.map((i: { place: { id: string; nameAr: string } }) => ({ id: i.place.id, name: i.place.nameAr }));
}
const ready = (page: Page) => expect(page.locator(".kh[data-ready]")).toBeAttached();
const store = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("suhail:v1") ?? "{}"));
const H = 3600e3;

test.describe("khutak", () => {
  test("empty: says how it starts and that it stays on the phone", async ({ page }) => {
    await seed(page);
    await page.goto("/khutak");
    await ready(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("خطاك في الرياض");
    await expect(page.getByRole("heading", { name: "لسا ما بدأت" })).toBeVisible();
  });

  test("days newest first, today open; a day opens on tap", async ({ page }) => {
    const [a, b] = await riyadh(page);
    await seed(page, [{ id: b!.id, at: Date.now() - 26 * H, paid: 95 }, { id: a!.id, at: Date.now() - 60e3 }]);
    await page.goto("/khutak");
    await ready(page);
    await expect(page.locator(".kh-head p")).toHaveText("مكانان · صرفت ٩٥ ر.س");
    const days = page.locator(".day-hero");
    await expect(days).toHaveCount(2);
    await expect(days.first()).toHaveAttribute("aria-expanded", "true");
    await expect(days.nth(1)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".kli-main b", { hasText: a!.name })).toBeVisible();
    await expect(page.locator(".kli-main b", { hasText: b!.name })).toBeHidden();
    await days.nth(1).click();
    await expect(page.locator(".kli-main b", { hasText: b!.name })).toBeVisible();
    await expect(page.getByText("٩٥ ر.س للشخص")).toBeVisible();
  });

  test("«سجّل المبلغ»: a likely amount, or another number checked before it is kept", async ({ page }) => {
    const [a] = await riyadh(page);
    const at = Date.now() - 60e3;
    await seed(page, [{ id: a!.id, at }]);
    await page.goto("/khutak");
    await ready(page);
    await page.getByRole("button", { name: "سجّل المبلغ", exact: true }).click();
    const picker = page.getByRole("group", { name: /كم دفعت تقريبًا/ });
    await expect(picker.getByRole("button").first()).toBeFocused();
    await picker.getByRole("button", { name: "مبلغ ثاني" }).click();
    const input = picker.getByRole("textbox", { name: "المبلغ بالريال" });
    await expect(input).toBeFocused();
    await input.fill("كثير");
    await picker.getByRole("button", { name: "سجّل", exact: true }).click();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await input.fill("٧٥");
    await picker.getByRole("button", { name: "سجّل", exact: true }).click();
    await expect(page.getByText("٧٥ ر.س للشخص")).toBeVisible();
    await expect(page.locator(".kli-main").first()).toBeFocused();
    const k = (await store(page)).khutak;
    expect(k).toEqual([{ id: a!.id, at, paid: 75 }]);
  });

  test("delete takes the visit off the phone; «تراجع» brings it back", async ({ page }) => {
    const [a] = await riyadh(page);
    await seed(page, [{ id: a!.id, at: Date.now() - 60e3 }]);
    await page.goto("/khutak");
    await ready(page);
    await page.getByRole("button", { name: "احذف " + a!.name + " من خطاك" }).click();
    await expect(page.getByRole("heading", { name: "لسا ما بدأت" })).toBeVisible();
    expect((await store(page)).khutak).toEqual([]);
    await page.getByRole("button", { name: "تراجع" }).click();
    await expect(page.locator(".kli-main b", { hasText: a!.name })).toBeVisible();
    await expect(page.locator(".kli-main").first()).toBeFocused();
    expect((await store(page)).khutak).toHaveLength(1);
  });

  test("a visit in this outing offers «وش بعده؟» to the next stop", async ({ page }) => {
    const [a] = await riyadh(page);
    await seed(page, [{ id: a!.id, at: Date.now() - 20 * 60e3 }]);
    await page.goto("/khutak");
    await ready(page);
    await page.getByRole("link", { name: /وش بعده؟/ }).click();
    await expect(page).toHaveURL(new RegExp("/journey\\?from=" + a!.id));
  });

  test("360px: no horizontal overflow", async ({ page }) => {
    const [a, b] = await riyadh(page);
    await page.setViewportSize({ width: 360, height: 740 });
    await seed(page, [{ id: a!.id, at: Date.now() - 60e3 }, { id: b!.id, at: Date.now() - 30e3 }]);
    await page.goto("/khutak");
    await ready(page);
    await page.getByRole("button", { name: "سجّل المبلغ", exact: true }).first().click();
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(w).toBeLessThanOrEqual(360);
  });
});
