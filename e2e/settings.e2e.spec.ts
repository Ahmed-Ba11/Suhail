/** E2E (WebKit iPhone): «ملفي» — saved places, visitor/local, «بياناتي», backup and restore, wipe; privacy and sources. */
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

type Seed = { saved?: string[]; khutak?: { id: string; at: number; paid?: number }[]; who?: string };
async function seed(page: Page, x: Seed = {}) {
  await page.addInitScript((s) => {
    if (!localStorage.getItem("suhail:v1")) localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true }, ...s }));
  }, x);
}
async function riyadh(page: Page): Promise<{ id: string; name: string }[]> {
  const feed = await (await page.request.post("/api/places/feed", { data: { city: "riyadh", sort: "best", limit: 3 } })).json();
  return feed.items.map((i: { place: { id: string; nameAr: string } }) => ({ id: i.place.id, name: i.place.nameAr }));
}
const ready = (page: Page) => expect(page.locator(".st[data-ready]")).toBeAttached();
const store = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("suhail:v1") ?? "null"));

test.describe("settings", () => {
  test("saved places open their page; «بياناتي» lists what is kept, and the location is not", async ({ page }) => {
    const [a] = await riyadh(page);
    await seed(page, { saved: [a!.id], khutak: [{ id: a!.id, at: Date.now() - 60e3 }] });
    await page.goto("/settings");
    await ready(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("ملفي");
    const data = page.locator(".st-dl");
    await expect(data).toContainText("الرياض");
    await expect(data).toContainText("خطاك");
    await expect(data.locator("div", { hasText: "موقعك" })).toContainText("ما ينحفظ");
    await page.getByRole("link", { name: new RegExp(a!.name) }).click();
    await expect(page).toHaveURL(new RegExp("/place/" + a!.id));
  });

  test("visitor or local is kept", async ({ page }) => {
    await seed(page);
    await page.goto("/settings");
    await ready(page);
    await page.getByRole("button", { name: "من أهلها" }).click();
    await expect(page.getByRole("button", { name: "من أهلها" })).toHaveAttribute("aria-pressed", "true");
    expect((await store(page)).who).toBe("local");
  });

  test("backup file holds خطاك and saved only; restoring it on a fresh phone brings them back", async ({ page }) => {
    const [a, b] = await riyadh(page);
    await seed(page, { saved: [b!.id], khutak: [{ id: a!.id, at: 1_700_000_000_000, paid: 40 }] });
    await page.goto("/settings");
    await ready(page);
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "احفظ نسخة من خطاك" }).click()]);
    const text = readFileSync((await dl.path())!, "utf8");
    const file = JSON.parse(text);
    expect(Object.keys(file).sort()).toEqual(["app", "khutak", "saved", "savedAt", "v"]);
    expect(text).not.toMatch(/"city"|"who"|"recent"|lat|lng/);

    // a new phone: nothing but the city
    await page.evaluate(() => localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true } })));
    await page.reload();
    await ready(page);
    await page.locator("input[type=file]").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from(text) });
    await expect(page.locator(".st [aria-live]")).toHaveText(/رجّعت مكان واحد لخطاك/);
    const s = await store(page);
    expect(s.khutak).toEqual([{ id: a!.id, at: 1_700_000_000_000, paid: 40 }]);
    expect(s.saved).toEqual([b!.id]);
  });

  test("a file that isn't ours is refused and changes nothing", async ({ page }) => {
    await seed(page);
    await page.goto("/settings");
    await ready(page);
    await page.locator("input[type=file]").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"app":"other","khutak":[{"id":"a","at":1}]}') });
    await expect(page.locator(".st [aria-live]")).toHaveText(/مو نسخة من سهيل/);
    expect((await store(page)).khutak ?? []).toEqual([]);
  });

  test("«امسح كل بياناتي» says what goes, then leaves nothing on the phone", async ({ page }) => {
    const [a] = await riyadh(page);
    await seed(page, { saved: [a!.id], khutak: [{ id: a!.id, at: Date.now() }] });
    await page.goto("/settings");
    await ready(page);
    await page.getByRole("button", { name: "امسح كل بياناتي" }).click();
    const dialog = page.getByRole("dialog", { name: "تمسح كل بياناتك؟" });
    await expect(dialog).toContainText("مكان واحد في خطاك");
    await dialog.getByRole("button", { name: "إلغاء" }).click();
    await expect(dialog).toHaveCount(0);
    expect(await store(page)).not.toBeNull();
    await page.getByRole("button", { name: "امسح كل بياناتي" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "امسح كل بياناتي" }).click();
    await expect(page).toHaveURL(/\/welcome/, { timeout: 15_000 });
    expect(await page.evaluate(() => localStorage.getItem("suhail:v1"))).toBeNull();
  });

  test("privacy shows the approved text; sources has each place", async ({ page }) => {
    const [a] = await riyadh(page);
    await seed(page);
    await page.goto("/privacy");
    await expect(page.getByRole("list", { name: "خصوصيتك في ٣ أسطر" }).getByRole("listitem")).toHaveCount(3);
    await expect(page.getByText("أنا دليلك، مو رقيب عليك.")).toBeVisible();
    await page.goto("/sources#" + a!.id);
    await expect(page.locator("article#" + CSS_ID(a!.id))).toContainText(a!.name);
  });

  test("privacy: every question section is named by its own heading (unique ids)", async ({ page }) => {
    await seed(page);
    await page.goto("/privacy");
    const ids = await page.locator("main.doc h2").evaluateAll((hs) => hs.map((h) => h.id));
    expect(ids.length).toBeGreaterThan(1);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("ملفي → خصوصيتك → «رجوع» goes back to ملفي in history (not a new entry)", async ({ page }) => {
    await seed(page);
    await page.goto("/settings");
    await ready(page);
    const len = await page.evaluate(() => history.length);
    await page.getByRole("link", { name: "خصوصيتك" }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await page.getByRole("button", { name: "رجوع" }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/privacy$/); // we went back, so forward returns to the page we left
    expect(await page.evaluate(() => history.length)).toBe(len + 1);
  });

  test("360px: no horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await seed(page);
    await page.goto("/settings");
    await ready(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
});

const CSS_ID = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, (c) => "\\" + c);
