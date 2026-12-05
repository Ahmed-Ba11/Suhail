import { expect, test } from "@playwright/test";

/* WebKit snapshots of the UI library in every state (/dev/design-system). Baselines live next to this file.
   Glass refraction varies by a few pixels between runs, hence the small tolerance. */
test.describe("design system", () => {
  test.skip(({ browserName }) => browserName !== "webkit", "snapshots are WebKit-only (reference browser)");

  test.beforeEach(async ({ page }) => {
    await page.goto("/dev/design-system");
    await page.evaluate(() => document.fonts.ready);
  });

  for (const id of ["buttons", "facts", "cards", "states"]) {
    test(`section ${id}`, async ({ page }) => {
      const s = page.locator(`#${id}`);
      await s.scrollIntoViewIfNeeded();
      // A section taller than the viewport is captured in one go, and WebKit leaves blank any image that has never
      // been inside the viewport. Bring each image into view once (which also loads lazy ones), then return to the top.
      for (const img of await s.locator("img").all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate((i: HTMLImageElement) => i.decode().catch(() => {}));
      }
      await s.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400); // glass first paint
      await expect(s).toHaveScreenshot(`${id}.png`, { animations: "disabled", maxDiffPixelRatio: 0.03 });
    });
  }

  /** Real keyboard: Tab until `sel` holds focus (WebKit needs Alt+Tab to reach links and buttons, like Safari's setting). */
  async function tabTo(page: import("@playwright/test").Page, sel: string) {
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press("Alt+Tab");
      if (await page.evaluate((s) => document.activeElement?.matches(s) ?? false, sel)) return;
    }
    throw new Error("never reached " + sel);
  }

  test("focus ring is visible on keyboard focus", async ({ page }) => {
    await tabTo(page, "[data-testid=focus-demo]");
    const outline = await page.getByTestId("focus-demo").evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).toBe("solid");
  });

  test("a card's full-bleed hit area draws its focus ring inside the clipped card", async ({ page }) => {
    await tabTo(page, ".shell > .hit");
    const ring = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement!);
      return { style: s.outlineStyle, offset: parseFloat(s.outlineOffset), width: parseFloat(s.outlineWidth) };
    });
    expect(ring.style).toBe("solid");
    expect(ring.offset + ring.width).toBeLessThanOrEqual(0); // fully inside: the shell's overflow clip cannot cut it
  });

  test("list card expands without moving the cards above it", async ({ page }) => {
    const first = page.locator(".lc").first();
    // document coordinates: boundingBox() is viewport-relative and click() scrolls the card into view
    const box = () => first.evaluate((el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, height: r.height }; });
    const before = await box();
    await first.getByRole("button", { name: "عرض المزيد" }).click();
    await expect(first.getByRole("button", { name: "عرض أقل" })).toHaveAttribute("aria-expanded", "true");
    await expect.poll(async () => (await box()).height).toBeGreaterThan(before.height);
    expect((await box()).top).toBe(before.top);
  });

  test("no horizontal overflow at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
