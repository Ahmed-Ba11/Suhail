/** E2E: the app shell as Safari on iPhone sees it (no screens built yet — shell, PWA, security, a11y basics). */
import { expect, test, type Page } from "@playwright/test";

/** a returning visitor (city chosen), so "/" stays put instead of redirecting to the first run mid-check */
async function homeSettled(page: Page) {
  // seeded before any page script runs: no extra navigation that could cut a service-worker registration short
  await page.addInitScript(() => localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true } })));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
}

test("loads in Arabic RTL with Thmanyah and no console errors", async ({ page }) => {
  const errors: string[] = [];
  // tab-bar screens not built yet: their prefetch 404s until each lands (steps 6–8). Delete each entry as it ships.
  const PENDING: string[] = [];
  let pending404 = 0;
  page.on("response", (r) => { if (r.status() === 404 && PENDING.includes(new URL(r.url()).pathname)) pending404++; });
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await homeSettled(page);
  // each pending 404 logs exactly one "Failed to load resource"; anything beyond that is a real error
  for (let i = 0; i < pending404; i++) { const at = errors.findIndex((e) => e.includes("status of 404")); if (at >= 0) errors.splice(at, 1); }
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
  await homeSettled(page);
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
  await homeSettled(page);
  const vp = await page.getAttribute('meta[name="viewport"]', "content");
  expect(vp).toContain("viewport-fit=cover");
  expect(vp).not.toContain("user-scalable=no");
  // §6: the home-screen icon on iOS comes from apple-touch-icon only
  const apple = await page.getAttribute('link[rel="apple-touch-icon"]', "href");
  expect(apple).toBe("/icons/apple-touch-icon.png");
  expect((await page.request.get(apple!)).ok()).toBe(true);
});

test("curated photos are served same-origin", async ({ request }) => {
  expect((await request.get("/places/jeddah_kuuru_01/cover_card.webp")).headers()["content-type"]).toContain("image/webp");
});

test("service worker registers and controls the page", async ({ page, browserName }) => {
  await homeSettled(page);
  const state = await page.evaluate(async () => {
    if (!("serviceWorker" in navigator)) return "unsupported";
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 10_000))]);
    return reg ? "ready" : "timeout";
  });
  // Playwright's WebKit build lacks SW support on some platforms; record it rather than pass silently.
  test.info().annotations.push({ type: "sw", description: `${browserName}: ${state}` });
  expect(["ready", "unsupported"]).toContain(state);
  if (browserName === "chromium") expect(state).toBe("ready");
});

test("offline fallback page renders in Arabic", async ({ page }) => {
  await page.goto("/~offline");
  await expect(page.getByText("أنت بدون إنترنت")).toBeVisible();
});

test("offline fallback is precached by the service worker", async ({ page }) => {
  await homeSettled(page);
  const hasSw = await page.evaluate(() => "serviceWorker" in navigator);
  test.skip(!hasSw, "no service worker support in this browser build");
  const body = await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 40; i++) {
      const r = await caches.match("/~offline", { ignoreSearch: true });
      if (r) return r.text();
      await new Promise((ok) => setTimeout(ok, 250));
    }
    return null;
  });
  expect(body).toContain("أنت بدون إنترنت");
});

test("security headers also on API responses", async ({ request }) => {
  const h = (await request.get("/api/events?city=jeddah")).headers();
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["cache-control"]).toContain("no-store");
});

test("mobile-native baseline: viewport, inputs that do not zoom, instant taps, unselectable controls", async ({ page }) => {
  await homeSettled(page);
  const vp = await page.locator('meta[name="viewport"]').getAttribute("content");
  expect(vp).toContain("viewport-fit=cover");
  // Android-only key: Safari (our reference) logs a console error for it and iOS ignores it.
  expect(vp).not.toContain("interactive-widget");
  expect(vp).not.toMatch(/user-scalable=no|maximum-scale/);
  const s = await page.evaluate(() => {
    document.body.insertAdjacentHTML("beforeend", '<input id="t-in"><textarea id="t-ta"></textarea><button id="t-b">زر</button>');
    const cs = (id: string) => getComputedStyle(document.getElementById(id)!);
    return {
      input: parseFloat(cs("t-in").fontSize), textarea: parseFloat(cs("t-ta").fontSize),
      touch: cs("t-b").touchAction, select: cs("t-b").webkitUserSelect || cs("t-b").userSelect,
      // Playwright's Windows WebKit build lacks overscroll-behavior (CSS.supports → false); iOS Safari 16+ has it.
      overscroll: CSS.supports("overscroll-behavior", "none") ? getComputedStyle(document.documentElement).overscrollBehaviorY : "none",
    };
  });
  expect(s.input).toBeGreaterThanOrEqual(16);
  expect(s.textarea).toBeGreaterThanOrEqual(16);
  expect(s.touch).toBe("manipulation");
  expect(s.select).toBe("none");
  expect(s.overscroll).toBe("none");
});

// glisse places its selection by index from the left; in our RTL bar it drifted off-screen for every tab but home
for (const [path, label] of [["/", "الرئيسية"], ["/map", "الخريطة"], ["/khutak", "خطاك"], ["/settings", "ملفي"]] as const) {
  test(`tab bar: the selection sits on «${label}» on ${path}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: true, who: true } })));
    await page.goto(path);
    const tab = page.locator(".tabbar > .lg-tab-bar > .lg-tab-labels:not(.lg-tab-lensed) > a.lg-tab", { hasText: label });
    await expect(tab).toHaveAttribute("aria-current", "page");
    await expect.poll(async () => {
      const t = await tab.boundingBox(), lens = await page.locator(".tabbar > .lg-tab-bar > .lg-tab-lens").boundingBox();
      return t && lens ? Math.abs(t.x + t.width / 2 - (lens.x + lens.width / 2)) : 999;
    }).toBeLessThan(8);
    // the order still reads from the right: home is the rightmost tab
    const home = await page.locator(".tabbar > .lg-tab-bar > .lg-tab-labels:not(.lg-tab-lensed) > a.lg-tab", { hasText: "الرئيسية" }).boundingBox();
    const me = await page.locator(".tabbar > .lg-tab-bar > .lg-tab-labels:not(.lg-tab-lensed) > a.lg-tab", { hasText: "ملفي" }).boundingBox();
    expect(home!.x).toBeGreaterThan(me!.x);
  });
}

/* ===== B1 (post-build QA): §5.1 edges, §6 tab bar, §9 back ===== */
test("§5.1 edges: html, body and theme-color share the page colour (no band above or below)", async ({ page }) => {
  await homeSettled(page);
  const c = await page.evaluate(() => ({
    html: getComputedStyle(document.documentElement).backgroundColor,
    body: getComputedStyle(document.body).backgroundColor,
    theme: document.querySelector('meta[name="theme-color"]')?.getAttribute("content")?.toLowerCase(),
  }));
  expect(c.html).toBe(c.body);
  expect(c.body).toBe("rgb(244, 239, 230)");
  expect(c.theme).toBe("#f4efe6");
});

test("§6 tab bar: centred on the screen, five equal tabs, home rightmost, khutak is the pin with a tick", async ({ page }) => {
  await homeSettled(page);
  const g = await page.evaluate(() => {
    const nav = document.querySelector("nav.tabbar")!;
    const tabs = [...nav.querySelectorAll("a")].filter((a, i, all) => all.findIndex((b) => b.textContent === a.textContent) === i).map((a) => { const r = a.getBoundingClientRect(); return { t: a.textContent?.trim(), l: r.left, w: r.width }; });
    const bar = nav.querySelector(".lg-tab-bar")!.getBoundingClientRect();
    const left = bar.left, right = bar.right;
    const khutak = nav.querySelector('a[href="/khutak"] svg path')?.getAttribute("d");
    return { vw: innerWidth, left, right, tabs, khutak };
  });
  expect(Math.abs((g.left + g.right) / 2 - g.vw / 2)).toBeLessThanOrEqual(1);
  expect(g.left).toBeGreaterThanOrEqual(8);
  expect(g.tabs).toHaveLength(5);
  const widths = g.tabs.map((t) => t.w);
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
  const byX = [...g.tabs].sort((a, b) => b.l - a.l).map((t) => t.t);
  expect(byX[0]).toContain("الرئيسية");
  expect(byX[2]).toContain("سهيل");
  expect(g.khutak).toMatch(/^M12 21s/); // pin, not feet
});

test("§9 home → category → place → back returns to the category; its back returns home without a new entry", async ({ page }) => {
  await homeSettled(page);
  const start = await page.evaluate(() => history.length);
  await page.getByRole("button", { name: "قهوة وحلا", exact: true }).click();
  await expect(page).toHaveURL(/\/list\/cafe/);
  await page.getByRole("button", { name: /^التفاصيل، / }).first().click();
  await expect(page).toHaveURL(/\/place\//);
  await page.getByRole("button", { name: "رجوع", exact: true }).click();
  await expect(page).toHaveURL(/\/list\/cafe/);
  await page.getByRole("button", { name: "رجوع", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  // going back walked history; it did not push a fresh "/" on top of it
  expect(await page.evaluate(() => history.length)).toBe(start + 2);
});

test("§6 tab bar fits a 375px screen too (no overflow past the margins)", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await homeSettled(page);
  const r = await page.evaluate(() => { const b = document.querySelector("nav.tabbar .lg-tab-bar")!.getBoundingClientRect(); return { l: b.left, r: b.right, vw: innerWidth }; });
  expect(r.l).toBeGreaterThanOrEqual(15);
  expect(r.vw - r.r).toBeGreaterThanOrEqual(15);
  expect(Math.abs((r.l + r.r) / 2 - r.vw / 2)).toBeLessThanOrEqual(1);
});
