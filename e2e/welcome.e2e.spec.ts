/** E2E (WebKit iPhone): first run — splash → «أهلاً» → welcome → home, then the location notice once. */
import { expect, test, type Page } from "@playwright/test";

const stored = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("suhail:v1") ?? "null"));

async function throughWelcome(page: Page, city?: string) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/welcome$/); // no city yet → the welcome
  await page.getByRole("region", { name: "سهيل" }).click(); // tap skips the splash
  await page.getByRole("button", { name: "يلا نبدأ" }).click();
  if (city) {
    await page.getByRole("button", { name: /^المدينة: / }).click();
    await page.getByRole("radio", { name: city }).click();
    await expect(page.getByRole("button", { name: "استكشف " + city })).toBeVisible();
  }
  await page.getByRole("button", { name: /^استكشف / }).click();
  await expect(page).toHaveURL(/\/$/);
}

test.describe("first run", () => {
  test("welcome → home saves the chosen city, and only the city", async ({ page }) => {
    await throughWelcome(page, "جدة");
    const s = await stored(page);
    expect(s.city).toBe("jeddah");
    expect(JSON.stringify(s)).not.toMatch(/lat|lng|origin/);
  });

  test("the location notice shows once; «مو الحين» keeps the city and it never returns", async ({ page }) => {
    await throughWelcome(page);
    const notice = page.getByRole("dialog", { name: "إذن الموقع" });
    await expect(notice).toBeVisible();
    await expect(notice.getByText("نحتاج موقعك عشان نحسب لك المسافة والوقت. يبقى على جوالك وما نحفظه")).toBeVisible();
    await expect(notice.getByRole("link", { name: "كيف نحمي خصوصيتك" })).toHaveAttribute("href", "/privacy");
    await notice.getByRole("button", { name: "مو الحين" }).click();
    await expect(notice).toBeHidden();
    await expect(page.getByRole("status")).toContainText("أوقات الوصول تظهر لما تسمح بالموقع");
    await page.reload();
    await page.waitForTimeout(800);
    await expect(page.getByRole("dialog", { name: "إذن الموقع" })).toBeHidden();
    expect((await stored(page)).city).toBe("riyadh");
  });

  test("«تمام» but the system refuses → «وين أنت؟» says what happened; the city keeps working, no visitor question", async ({ page }) => {
    await throughWelcome(page);
    await page.getByRole("dialog", { name: "إذن الموقع" }).getByRole("button", { name: "تمام" }).click();
    const start = page.getByRole("dialog", { name: "وين أنت؟" });
    await expect(start).toBeVisible();
    await expect(start.getByRole("status")).toContainText(/اختر حيّك/);
    await expect(page.getByRole("dialog", { name: "نوّرت الرياض" })).toHaveCount(0);
    expect((await stored(page)).seen.locNotice).toBe(true);
  });

  test("location already allowed: no notice; the visitor question once, and nothing location-like is stored", async ({ page, context }) => {
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 24.71, longitude: 46.67 });
    await throughWelcome(page);
    const who = page.getByRole("dialog", { name: "نوّرت الرياض" });
    await expect(page.getByRole("dialog", { name: "إذن الموقع" })).toHaveCount(0);
    await expect(who).toBeVisible();
    await who.getByRole("button", { name: "زائر" }).click();
    await expect(who).toBeHidden();
    const s = await stored(page);
    expect(s.who).toBe("visitor");
    expect(JSON.stringify(s)).not.toMatch(/24\.71|46\.67|lat|lng/);
    expect(await page.evaluate(() => document.cookie)).toBe("");
  });

  test("a returning user goes straight home (no welcome, no notice)", async ({ page }) => {
    await page.goto("/~offline");
    await page.evaluate(() => localStorage.setItem("suhail:v1", JSON.stringify({ city: "makkah", seen: { welcome: true, locNotice: true } })));
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(800);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("city sheet by keyboard: arrows browse (sheet stays), Enter picks and closes", async ({ page }) => {
    await page.goto("/welcome");
    await page.keyboard.press("Enter"); // skips the splash
    await page.getByRole("button", { name: "يلا نبدأ" }).click();
    await page.getByRole("button", { name: /^المدينة: / }).click();
    const sheet = page.getByRole("dialog", { name: "اختر مدينتك" });
    await expect(page.getByRole("radio", { name: "الرياض" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("radio", { name: "جدة" })).toBeFocused();
    await expect(sheet).toBeVisible();
    await expect(sheet).not.toContainText("مدن أكثر"); // §5.1
    await page.keyboard.press("Enter");
    await expect(sheet).toBeHidden();
    await expect(page.getByRole("button", { name: "استكشف جدة" })).toBeVisible();
  });

  test("focus follows the stages (never left on a hidden view)", async ({ page }) => {
    await page.goto("/welcome");
    await page.getByRole("region", { name: "سهيل" }).click();
    const hello = page.getByRole("heading", { name: "أهلاً، أنا سهيل" });
    await expect(hello).toBeFocused();
    // §5.1: no frame around the focused heading (outline or box-shadow)
    expect(await hello.evaluate((e) => { const c = getComputedStyle(e); return [c.outlineStyle, c.boxShadow]; })).toEqual(["none", "none"]);
    await page.getByRole("button", { name: "يلا نبدأ" }).click();
    await expect(page.getByRole("heading", { name: /سهيل يدلّك على/ })).toBeFocused();
  });

  test("a short screen (landscape / 200% zoom) scrolls instead of clipping", async ({ page }) => {
    await page.setViewportSize({ width: 740, height: 360 });
    await page.goto("/welcome");
    await page.getByRole("region", { name: "سهيل" }).click();
    const go = page.getByRole("button", { name: "يلا نبدأ" });
    const head = page.getByRole("heading", { name: "أهلاً، أنا سهيل" });
    await go.scrollIntoViewIfNeeded();
    await expect(go).toBeInViewport();
    const [h, g] = [await head.boundingBox(), await go.boundingBox()];
    expect(g!.y).toBeGreaterThan(h!.y + h!.height); // the button never sits on the text
    await go.click();
    const cta = page.getByRole("button", { name: /^استكشف / });
    await cta.scrollIntoViewIfNeeded();
    await expect(cta).toBeInViewport();
  });

  test("welcome fits 360px without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/welcome");
    await page.getByRole("region", { name: "سهيل" }).click();
    await page.getByRole("button", { name: "يلا نبدأ" }).click();
    await expect(page.getByRole("button", { name: /^استكشف / })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
