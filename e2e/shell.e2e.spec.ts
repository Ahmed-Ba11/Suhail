/** E2E: the app shell as Safari on iPhone sees it (no screens built yet — shell, PWA, security, a11y basics). */
import { expect, test } from "@playwright/test";

test("loads in Arabic RTL with Thmanyah and no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  // next/font registers Thmanyah under a generated family; check that the local woff2 actually loaded.
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    const fam = getComputedStyle(document.body).fontFamily.split(",")[0]!.replace(/"/g, "").trim();
    return { fam, ok: document.fonts.check(`16px "${fam}"`), faces: [...document.fonts].filter((f) => f.status === "loaded").length };
  });
  expect(loaded.fam).not.toMatch(/webkit-standard|system-ui/);
  expect(loaded.ok).toBe(true);
  expect(loaded.faces).toBeGreaterThan(0);
  expect(errors, "CSP or runtime errors").toEqual([]);
});

test("strict security headers and nonce CSP on pages", async ({ request }) => {
  const r = await request.get("/");
  const h = r.headers();
  expect(h["content-security-policy"]).toContain("'strict-dynamic'");
  expect(h["content-security-policy"]).toMatch(/nonce-/);
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["permissions-policy"]).toContain("geolocation=(self)");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("inline scripts all carry the nonce", async ({ page }) => {
  await page.goto("/");
  const missing = await page.$$eval("script", (s) => s.filter((x) => !x.nonce && !x.getAttribute("nonce") && !x.src).length);
  expect(missing).toBe(0);
});

test("PWA: manifest, icons, service worker file", async ({ request }) => {
  const m = await (await request.get("/manifest.webmanifest")).json();
  expect(m).toMatchObject({ lang: "ar", dir: "rtl", display: "standalone" });
  for (const i of m.icons) expect((await request.get(i.src)).ok()).toBe(true);
  expect((await request.get("/sw.js")).ok()).toBe(true);
});

test("viewport is iPhone-safe (cover, no zoom lock)", async ({ page }) => {
  await page.goto("/");
  const vp = await page.getAttribute('meta[name="viewport"]', "content");
  expect(vp).toContain("viewport-fit=cover");
  expect(vp).not.toContain("user-scalable=no");
});

test("curated photos are served same-origin", async ({ request }) => {
  expect((await request.get("/places/jeddah_kuuru_01/cover_card.webp")).headers()["content-type"]).toContain("image/webp");
});
