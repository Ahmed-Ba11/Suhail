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
    await expect(page.getByRole("status")).toContainText("بلا أوقات وصول");
    await page.reload();
    await page.waitForTimeout(800);
    await expect(page.getByRole("dialog", { name: "إذن الموقع" })).toBeHidden();
    expect((await stored(page)).city).toBe("riyadh");
  });

  test("«تمام» with the location allowed asks visitor or resident once, and nothing location-like is stored", async ({ page, context }) => {
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 24.71, longitude: 46.67 });
    await throughWelcome(page);
    await page.getByRole("dialog", { name: "إذن الموقع" }).getByRole("button", { name: "تمام" }).click();
    const who = page.getByRole("dialog", { name: "نوّرت الرياض" });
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
