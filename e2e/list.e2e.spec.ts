/** E2E (WebKit iPhone): category list — city places, sort, filter sheet, save, empty state, back. */
import { expect, test, type Page } from "@playwright/test";
import { placesCount } from "../src/lib/view/format";

test.use({ serviceWorkers: "block" });
const AR = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]!);

async function list(page: Page, cat = "restaurant", query = "") {
  await page.goto("/~offline");
  await page.evaluate(() => localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true } })));
  await page.goto("/list/" + cat + query);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".lbody article").first()).toBeVisible(); // past the loading skeleton
}
const cards = (page: Page) => page.locator(".lbody article");

test.describe("category list", () => {
  test("shows the city's places of that category, with an honest count", async ({ page }) => {
    await list(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("مطاعم");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("في الرياض");
    const n = await cards(page).count();
    expect(n).toBeGreaterThan(0);
    await expect(page.getByRole("heading", { level: 1 }).locator("small")).toHaveText(placesCount(n) + " في الرياض");
  });

  test("a deep link before any city was chosen goes to the first run, never a silent «الرياض»", async ({ page }) => {
    await page.goto("/~offline");
    await page.evaluate(() => localStorage.removeItem("suhail:v1"));
    await page.goto("/list/cafe");
    await expect(page).toHaveURL(/localhost:\d+\/(welcome)?$/);
  });

  test("without location there is no «الأقرب» sort", async ({ page }) => {
    await list(page);
    await expect(cards(page).first()).toBeVisible();
    await expect(page.getByText("الأقرب", { exact: true })).toHaveCount(0);
    await expect(page.getByText("بالسيارة")).toHaveCount(0);
  });

  test("with live arrival times: «الأقرب» is offered, chosen first, and the nearest card leads", async ({ page }) => {
    const feed = await (await page.request.post("/api/places/feed", { data: { city: "riyadh", sort: "best", limit: 30 } })).json();
    type It = { place: { id: string; nameAr: string; category?: string } };
    const items: It[] = feed.items;
    await page.route("**/api/places/feed", (r) => r.fulfill({
      status: 200, contentType: "application/json",
      body: JSON.stringify({ items: items.map((it, i) => ({ ...it, live: { rating: 4 + (i % 9) / 10, openNow: null }, etaMin: 40 - i })) }),
    }));
    await list(page);
    await expect(page.getByText("بالسيارة").first()).toBeVisible();
    await expect(page.getByText("الأقرب", { exact: true }).first()).toBeVisible();
    // sorted by arrival time: the «≈ N د» values never go down
    const etas = await page.locator(".lbody article").evaluateAll((els) => els.map((e) => {
      const m = /≈\s*([٠-٩]+)\s*د/.exec(e.textContent ?? "");
      return m ? Number(m[1]!.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))) : null;
    }));
    const known = etas.filter((x): x is number => x != null);
    expect(known.length).toBeGreaterThan(1);
    expect(known).toEqual([...known].sort((a, b) => a - b));
  });

  test("«التفاصيل» opens the place page; back returns home", async ({ page }) => {
    await list(page);
    await cards(page).first().getByRole("button", { name: /^التفاصيل، / }).click();
    await expect(page).toHaveURL(/\/place\//);
    await list(page);
    await page.getByRole("button", { name: "رجوع", exact: true }).click();
    await expect(page).toHaveURL(/\/$/); // opened directly: the fallback
  });

  test("filter: the sheet shows a live count; applying narrows the list, badges the button, and clears", async ({ page }) => {
    await list(page);
    const all = await cards(page).count();
    await page.getByRole("button", { name: "تصفية", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "تصفية" });
    await expect(dialog).toBeVisible();
    const budget = dialog.getByRole("button", { name: /^أقل من/ });
    await budget.click();
    await expect(budget).toHaveAttribute("aria-pressed", "true");
    const show = dialog.getByRole("button", { name: /^عرض النتائج/ });
    const label = (await show.textContent()) ?? "";
    await show.click();
    await expect(dialog).toBeHidden();
    const n = await cards(page).count();
    expect(n).toBeLessThanOrEqual(all);
    expect(label).toContain("(" + AR(n) + ")");
    await expect(page.getByRole("heading", { level: 1 }).locator("small")).toHaveText(placesCount(n) + " في الرياض");
    await expect(page.getByRole("button", { name: "تصفية، خيار واحد مفعّل" })).toBeVisible();
    await page.getByRole("button", { name: "امسح التصفية" }).first().click();
    await expect(cards(page)).toHaveCount(all);
  });

  test("?filter=1 opens the filter sheet directly", async ({ page }) => {
    await list(page, "cafe", "?filter=1");
    await expect(page.getByRole("dialog", { name: "تصفية" })).toBeVisible();
  });

  test("save keeps the place in the device store only", async ({ page }) => {
    await list(page);
    const save = cards(page).first().getByRole("button", { name: /^احفظ / });
    await expect(save).toHaveAttribute("aria-pressed", "false");
    await save.click();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("suhail:v1")!).saved);
    expect(saved).toHaveLength(1);
  });

  test("an unknown category is a 404", async ({ page }) => {
    const r = await page.goto("/list/nope");
    expect(r?.status()).toBe(404);
  });

  test("360px: no horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await list(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});
