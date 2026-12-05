/** E2E (WebKit iPhone): home — hero per city, categories, the Suhail bar, suggestions, results, follow-ups. /api/suhail is mocked. */
import { expect, test, type Page } from "@playwright/test";

// the app's service worker would answer fetches before page.route sees them
test.use({ serviceWorkers: "block" });

async function home(page: Page, city = "riyadh", suhail: "busy" | { text_ar: string; place_ids: string[] } = "busy") {
  await page.route("**/api/suhail", (r) =>
    suhail === "busy"
      ? r.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "agent_unavailable" }) })
      : r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ actions: [], confidence: "partial", ...suhail }) }));
  await page.goto("/~offline");
  await page.evaluate((c) => localStorage.setItem("suhail:v1", JSON.stringify({ city: c, seen: { welcome: true, locNotice: true, who: true } })), city);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}
const bar = (page: Page) => page.getByRole("textbox", { name: "اوصف لي طلعتك، وأنا أدلّك" });

test.describe("home", () => {
  test("hero greets the chosen city; its pin opens «وين أنت؟» (start point), not the city picker (§5.3)", async ({ page }) => {
    await home(page, "jeddah");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("نوّرت جـدة");
    await page.getByRole("button", { name: /^نقطة الانطلاق: جدة/ }).click();
    const start = page.getByRole("dialog", { name: "وين أنت؟" });
    await expect(start).toBeVisible();
    await expect(start.getByRole("button", { name: "موقعي الحين" })).toBeVisible();
    await expect(start.getByRole("radio", { name: "مكة" })).toHaveCount(0);
  });

  test("«وين أنت؟» lists only this city's neighbourhoods; picking one shows it and stores nothing (§5.3)", async ({ page }) => {
    await home(page, "riyadh");
    await page.getByRole("button", { name: /^نقطة الانطلاق: / }).click();
    const start = page.getByRole("dialog", { name: "وين أنت؟" });
    const rows = start.getByRole("radio");
    await expect(rows.first()).toBeVisible();
    const name = (await rows.first().innerText()).trim();
    await start.getByRole("searchbox").fill(name.replace(/^ال/, ""));
    await expect(rows.first()).toHaveText(name);
    await rows.first().click();
    await expect(start).toBeHidden();
    await expect(page.getByRole("button", { name: "نقطة الانطلاق: " + name + "، غيّرها" })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("suhail:v1"))).not.toContain(name);
  });

  test("location allowed: the pin says «موقعك الحالي» (never a guessed neighbourhood name)", async ({ page, context }) => {
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 24.71, longitude: 46.67 });
    await home(page, "riyadh");
    await expect(page.getByRole("button", { name: "نقطة الانطلاق: موقعك الحالي، غيّرها" })).toBeVisible();
  });

  test("a category card opens its list", async ({ page }) => {
    await home(page);
    await page.getByRole("button", { name: "مطاعم" }).click();
    await expect(page).toHaveURL(/\/list\/restaurant$/);
  });

  test("without location: no «قريب منك» claim, no arrival times", async ({ page }) => {
    await home(page);
    await expect(page.getByRole("heading", { name: /مختارات من الرياض/ })).toBeVisible();
    await expect(page.getByText("بالسيارة")).toHaveCount(0);
  });

  test("first tap on the bar shows ideas; one tap on an idea asks; Suhail busy → local results with the note", async ({ page }) => {
    await home(page);
    await bar(page).click();
    const idea = page.getByRole("button", { name: "قهوة هادية أقدر أشتغل فيها" });
    await expect(idea).toBeVisible();
    await idea.click();
    await expect(page).toHaveURL(/\?q=/);
    await expect(page.getByText("سهيل مشغول شوي، فاخترت لك من دليلنا مباشرة.")).toBeVisible();
    const cards = page.locator(".res .card");
    const n = await cards.count();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(3);
    const names = await cards.locator("h3").allTextContents();
    expect(new Set(names).size).toBe(names.length);
    await expect(page.getByText("الأقرب", { exact: true })).toHaveCount(0); // no ETA → never «الأقرب»
  });

  test("typing completes a phrase; Enter sends; «شي أرخص» re-ranks; «إغلاق» returns home", async ({ page }) => {
    await home(page);
    await bar(page).click();
    await bar(page).fill("قهوة");
    await page.getByRole("button", { name: /^إكمال: / }).first().click();
    await expect(bar(page)).toHaveValue(/^قهوة .+ $/);
    await bar(page).press("Enter");
    await expect(page.locator(".res .card").first()).toBeVisible();
    await page.getByRole("button", { name: "شي أرخص" }).click();
    await expect(page.getByText("رتبت لك نفس الطلب من الأوفر، والأسعار تقديرية.")).toBeVisible();
    await page.getByRole("button", { name: "إغلاق" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("Suhail's reply shows its text and its places, in its order", async ({ page }) => {
    const feed = await (await page.request.post("/api/places/feed", { data: { city: "riyadh", sort: "best", limit: 3 } })).json();
    const picks: { id: string; nameAr: string }[] = feed.items.slice(0, 2).map((i: { place: { id: string; nameAr: string } }) => i.place).reverse();
    await home(page, "riyadh", { text_ar: "هذي ثلاثة تناسبك.", place_ids: [...picks.map((p) => p.id), "not-ours"] });
    await bar(page).click();
    await bar(page).fill("مكان حلو للعشاء");
    await bar(page).press("Enter");
    await expect(page.getByText("هذي ثلاثة تناسبك.")).toBeVisible();
    await expect(page.locator(".res .card h3")).toHaveText(picks.map((p) => p.nameAr)); // its order; unknown ids dropped
  });

  test("typed «الأقرب» without location keeps the results and asks for location instead of claiming an order", async ({ page }) => {
    await home(page);
    await bar(page).click();
    await page.getByRole("button", { name: "قهوة هادية أقدر أشتغل فيها" }).click();
    const cards = page.locator(".res .card");
    await expect(cards.first()).toBeVisible();
    const before = await cards.locator("h3").allTextContents();
    await bar(page).click();
    await bar(page).fill("الأقرب");
    await bar(page).press("Enter");
    await expect(page.getByText(/اسمح بالموقع/)).toBeVisible();
    await expect(page.getByText("رتبت لك نفس الطلب حسب الأقرب لك.")).toHaveCount(0);
    expect(await cards.locator("h3").allTextContents()).toEqual(before);
  });

  test("back gesture, a new search, then «إغلاق» stays on home", async ({ page }) => {
    await home(page);
    await bar(page).click();
    await page.getByRole("button", { name: "قهوة هادية أقدر أشتغل فيها" }).click();
    await expect(page).toHaveURL(/\?q=/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await bar(page).click();
    await bar(page).fill("عشاء");
    await bar(page).press("Enter");
    await expect(page).toHaveURL(/\?q=/);
    await page.getByRole("button", { name: "إغلاق" }).click();
    await expect(page).toHaveURL(/localhost:\d+\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("focus lands on the request heading when results load, and back on the greeting after closing", async ({ page }) => {
    await home(page);
    await bar(page).click();
    await bar(page).fill("عشاء");
    await bar(page).press("Enter");
    await expect(page.locator(".res .card").first()).toBeVisible();
    await expect(page.locator(".rq b")).toBeFocused();
    await page.getByRole("button", { name: "إغلاق" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  });

  test("360px and no horizontal overflow; the greeting fits on one line", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await home(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const fits = await page.getByRole("heading", { level: 1 }).evaluate((h) => h.scrollWidth <= h.parentElement!.clientWidth);
    expect(fits).toBe(true);
  });
});
