/** E2E (WebKit iPhone): home category cards — the photo shows, the big word fills the card with kashida, nothing clipped. */
import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

async function home(page: Page, width: number) {
  await page.setViewportSize({ width, height: 800 });
  await page.goto("/~offline");
  await page.evaluate(() => localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true } })));
  await page.goto("/");
  await expect(page.locator(".wc").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

// 180 ≈ a 360px phone at 200% zoom
for (const width of [360, 390, 430, 180]) {
  test(`${width}px: every card's word reaches across its card, with kashida only where it fits`, async ({ page }) => {
    await home(page, width);
    const cards = page.locator(".wc");
    const n = await cards.count();
    expect(n).toBe(4);
    for (let i = 0; i < n; i++) {
      const c = cards.nth(i);
      await c.scrollIntoViewIfNeeded();
      await expect.poll(async () => c.evaluate((el) => {
        const box = el.querySelector(".w") as HTMLElement, t = el.querySelector(".w .wt") as HTMLElement;
        return t.getBoundingClientRect().width / box.clientWidth;
      })).toBeGreaterThan(0.8);
      const m = await c.evaluate((el) => {
        const card = el.getBoundingClientRect();
        const box = el.querySelector(".w") as HTMLElement, t = el.querySelector(".w .wt") as HTMLElement, small = el.querySelector(".n") as HTMLElement;
        const r = t.getBoundingClientRect(), s = small.getBoundingClientRect();
        return {
          text: t.textContent!, room: box.clientWidth, w: r.width,
          inside: r.left >= card.left - 0.5 && r.right <= card.right + 0.5 && r.top >= card.top && r.bottom <= card.bottom + 0.5,
          smallAbove: s.bottom <= r.top, smallText: small.textContent,
        };
      });
      expect(m.inside, `word inside card: ${m.text}`).toBe(true);
      expect(m.w).toBeLessThanOrEqual(m.room + 0.5);
      expect(m.smallText?.length).toBeGreaterThan(0);
      expect(m.smallAbove).toBe(true);
    }
    // at a normal phone width the long words stretch (a tatweel between two joined letters)
    if (width >= 360) expect(await cards.locator(".w .wt").allTextContents()).toContainEqual(expect.stringContaining("ـ"));
  });
}

test("the category photos load", async ({ page }) => {
  await home(page, 390);
  const cards = page.locator(".wc");
  for (let i = 0; i < (await cards.count()); i++) {
    const img = cards.nth(i).locator("img");
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  }
});

test("the hero photo is a compressed responsive image", async ({ page }) => {
  await home(page, 390);
  const img = page.locator(".hero picture img");
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/\/hero\/riyadh-(480|900)\.(avif|webp)$/);
});
