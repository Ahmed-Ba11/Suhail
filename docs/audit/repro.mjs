// Root-cause reproduction on Playwright WebKit (iPhone 16), production build (`next start -p 3100`).
// Usage: node docs/audit/repro.mjs [baseURL]   → prints JSON observations (one per issue id). Read-only: no app code changes.
import { webkit, devices } from "@playwright/test";

const BASE = process.argv[2] ?? "http://localhost:3100";
const dev = devices["iPhone 16"] ?? devices["iPhone 15"];
const SEEDED = JSON.stringify({ city: "riyadh", who: "visitor", saved: [], khutak: [], recent: [], seen: { welcome: true, locNotice: true, who: true } });
const out = {};
const log = (id, v) => { out[id] = v; console.log(id, JSON.stringify(v)); };

const browser = await webkit.launch();
async function ctx(seed = true, extra = {}) {
  const c = await browser.newContext({ ...dev, locale: "ar-SA", timezoneId: "Asia/Riyadh", ...extra });
  if (seed) await c.addInitScript((s) => { if (!localStorage.getItem("suhail:v1")) localStorage.setItem("suhail:v1", s); }, SEEDED);
  return c;
}
const step = async (fn) => { try { await fn(); } catch (e) { console.log("STEP-ERROR", String(e).slice(0, 160)); } };
const settle = async (p) => { await p.waitForLoadState("networkidle").catch(() => {}); await p.waitForTimeout(1200); };

try {
  // R01 first run → welcome; city sheet copy
  await step(async () => {
    const c = await ctx(false); const p = await c.newPage();
    await p.goto(BASE + "/"); await p.waitForURL(/welcome/, { timeout: 15000 }).catch(() => {});
    const url = new URL(p.url()).pathname;
    await settle(p);
    // splash → hello → welcome stages: tap through until the city button is there
    const cityBtn = p.locator('button[aria-label^="المدينة:"]');
    for (let i = 0; i < 6 && !(await cityBtn.isVisible().catch(() => false)); i++) { await p.mouse.click(200, 400); await p.waitForTimeout(1500); }
    const helloFrame = await p.evaluate(() => { const h = document.querySelector(".wl-hello"); if (!h) return null; const cs = [...h.querySelectorAll("*")].filter((e) => { const s = getComputedStyle(e); return parseFloat(s.borderTopWidth) > 0 || (s.backgroundColor !== "rgba(0, 0, 0, 0)" && e.textContent.includes("سهيل")); }); return cs.slice(0, 4).map((e) => e.className); });
    await cityBtn.click({ timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(600);
    const dlg = await p.locator("dialog[open]").innerText().catch(() => "");
    log("R01-first-run", { path: url, sheetHasWeenMishwarak: dlg.includes("وين مشوارك"), sheetHasMoreCities: dlg.includes("مدن أكثر"), sheetHasIkhtarMadinatak: dlg.includes("اختر مدينتك"), sheetOpened: !!dlg, helloFramedEls: helloFrame });
    await c.close();
  });

  // R02 home filter button → where?
  await step(async () => {
    const c = await ctx(); const p = await c.newPage();
    await p.goto(BASE + "/"); await settle(p);
    await p.getByRole("button", { name: "التصفية" }).click();
    await p.waitForTimeout(1500);
    log("R02-home-filter", { path: new URL(p.url()).pathname + new URL(p.url()).search, dialogOpen: await p.locator("dialog[open]").count() });

    // R03 location chip → which sheet?
    await p.goto(BASE + "/"); await settle(p);
    await p.locator(".hero .loc button").click();
    await p.waitForTimeout(800);
    const t = await p.locator("dialog[open]").innerText().catch(() => "");
    log("R03-location-chip", { dialogText: t.slice(0, 80).replace(/\s+/g, " "), isCityPicker: /الرياض/.test(t) && /جدة/.test(t) && /مكة/.test(t), hasHotelOrHood: /فندق|حي/.test(t) });

    // R04 tab bar geometry + khutak icon
    await p.keyboard.press("Escape"); await p.goto(BASE + "/"); await settle(p);
    const tb = await p.evaluate(() => {
      const n = document.querySelector(".tabbar"); const inner = n?.querySelector("[role=tablist], nav > *, .lg-tabbar") ?? n?.firstElementChild;
      const r = n?.getBoundingClientRect(), ri = inner?.getBoundingClientRect();
      return { vw: innerWidth, nav: r && [Math.round(r.left), Math.round(r.right)], inner: ri && [Math.round(ri.left), Math.round(ri.right)], centerOffset: ri ? Math.round((ri.left + ri.right) / 2 - innerWidth / 2) : null };
    });
    log("R04-tabbar", tb);
    await c.close();
  });

  // R05 place question → leaves the place?
  await step(async () => {
    const c = await ctx(); const p = await c.newPage();
    const reqs = []; p.on("request", (r) => { if (r.url().includes("/api/suhail")) reqs.push(r.postData()); });
    await p.goto(BASE + "/list/cafe"); await settle(p);
    await p.locator(".lc .det.pri button").first().click(); await p.waitForURL(/\/place\//); await settle(p);
    const placePath = new URL(p.url()).pathname;
    await p.locator(".aq-chips .chip").first().click();
    await p.waitForTimeout(2500);
    log("R05-place-question", { from: placePath, after: new URL(p.url()).pathname + decodeURIComponent(new URL(p.url()).search), suhailBody: reqs[0]?.slice(0, 200) ?? null, sentPlaceId: !!reqs[0]?.includes(placePath.split("/").pop()) });
    await c.close();
  });

  // R06 list sort/filter/scroll after place → back ; R07 list back button history
  await step(async () => {
    const c = await ctx(); const p = await c.newPage();
    await p.goto(BASE + "/"); await settle(p);
    await p.locator(".rail .wc").nth(1).click(); await p.waitForURL(/\/list\//); await settle(p);
    const before = await p.evaluate(() => history.length);
    // apply a filter (first type chip) if offered
    await p.locator(".ftb button").first().click(); await p.waitForTimeout(500);
    const chip = p.locator("dialog[open] .fo .chip").first();
    const hasChip = await chip.count();
    if (hasChip) await chip.click();
    await p.locator("dialog[open] .show").click().catch(() => {}); await p.waitForTimeout(500);
    const nBefore = await p.locator(".lc").count();
    await p.evaluate(() => window.scrollTo(0, 600)); await p.waitForTimeout(300);
    const y0 = await p.evaluate(() => scrollY);
    await p.locator(".lc .det.pri button").nth(1).click(); await p.waitForURL(/\/place\//); await settle(p);
    await p.locator(".place > .back button").click(); await p.waitForURL(/\/list\//); await settle(p); await p.waitForTimeout(800);
    const nAfter = await p.locator(".lc").count();
    const y1 = await p.evaluate(() => scrollY);
    const badge = await p.locator(".ftb b").count();
    log("R06-list-state-after-back", { filterApplied: !!hasChip, cardsBefore: nBefore, cardsAfter: nAfter, filterBadgeAfter: badge, scrollBefore: y0, scrollAfter: y1 });
    await p.locator(".lhead .ib button").click(); await p.waitForURL((u) => new URL(u).pathname === "/"); await p.waitForTimeout(300);
    log("R07-list-back", { historyBeforeList: before, historyAfterBack: await p.evaluate(() => history.length), note: "push grows history; back would not" });
    await c.close();
  });

  // R08 icon buttons geometry (circle vs capsule) on list + place
  await step(async () => {
    const c = await ctx(); const p = await c.newPage();
    const measure = () => p.evaluate(() => [...document.querySelectorAll(".ib, .save, .gmapg, .mini")].map((e) => { const r = e.getBoundingClientRect(); return { c: e.className.split(" ").slice(0, 2).join("."), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w && Math.abs(x.w - x.h) > 2));
    await p.goto(BASE + "/list/restaurant"); await settle(p); await p.waitForTimeout(800);
    const list = await measure();
    await p.locator(".lc .det.pri button").first().click(); await p.waitForURL(/\/place\//); await settle(p); await p.waitForTimeout(800);
    const place = await measure();
    log("R08-icon-buttons-not-square", { list: list.slice(0, 6), place: place.slice(0, 6) });

    // R09 empty containers on place pages (visible boxes with no text)
    const empties = [];
    const ids = await p.evaluate(async () => [...new Set([...document.querySelectorAll("a, button")].map(() => 0))]);
    for (const path of ["/list/cafe", "/list/event", "/list/tourism"]) {
      await p.goto(BASE + path); await settle(p);
      const n = Math.min(4, await p.locator(".lc").count());
      for (let i = 0; i < n; i++) {
        await p.goto(BASE + path); await settle(p);
        await p.locator(".lc .det.pri button").nth(i).click(); await p.waitForURL(/\/place\//); await settle(p);
        const e = await p.evaluate(() => [...document.querySelectorAll(".place section, .place .facts > *, .fs, .fact")].filter((el) => { const r = el.getBoundingClientRect(); return r.height > 12 && !el.textContent.trim() && !el.querySelector("img"); }).map((el) => el.className || el.tagName));
        if (e.length) empties.push({ place: new URL(p.url()).pathname, empty: e });
      }
    }
    log("R09-empty-containers", empties);
    await c.close();
  });

  // R10 secure context: localhost vs LAN address
  await step(async () => {
    const c = await ctx(); const p = await c.newPage();
    await p.goto(BASE + "/"); await settle(p);
    const local = await p.evaluate(() => ({ secure: window.isSecureContext, geo: "geolocation" in navigator }));
    let lan = null;
    const ip = process.env.LAN_IP;
    if (ip) { await p.goto(`http://${ip}:3100/`).catch(() => {}); lan = await p.evaluate(() => ({ secure: window.isSecureContext })).catch((e) => String(e)); }
    log("R10-secure-context", { localhost: local, lan, lanIp: ip ?? null });
    await c.close();
  });

  // R11 geolocation: «تمام» calls getCurrentPosition from the tap
  await step(async () => {
    const c = await ctx(false); const p = await c.newPage();
    await c.addInitScript(() => {
      localStorage.setItem("suhail:v1", JSON.stringify({ city: "riyadh", seen: { welcome: true, locNotice: false, who: false } }));
      window.__geoCalls = 0;
      const real = navigator.geolocation; const orig = real.getCurrentPosition.bind(real);
      real.getCurrentPosition = (a, b, o) => { window.__geoCalls++; window.__geoActivation = navigator.userActivation?.isActive ?? null; return orig(a, b, o); };
    });
    await p.goto(BASE + "/"); await settle(p); await p.waitForTimeout(1200);
    const shown = await p.locator("dialog[open]").count();
    await p.getByRole("button", { name: "تمام" }).click().catch(() => {});
    await p.waitForTimeout(1500);
    log("R11-geo-from-tap", { noticeShown: shown, calls: await p.evaluate(() => window.__geoCalls), userActivationAtCall: await p.evaluate(() => window.__geoActivation) });
    await c.close();
  });

  // R12 theme-color / html bg / top strip
  await step(async () => {
    const c = await ctx(); const p = await c.newPage();
    const res = {};
    for (const path of ["/welcome", "/", "/list/cafe", "/settings"]) {
      await p.goto(BASE + path); await settle(p);
      res[path] = await p.evaluate(() => ({ theme: document.querySelector('meta[name="theme-color"]')?.content, html: getComputedStyle(document.documentElement).backgroundColor, body: getComputedStyle(document.body).backgroundColor }));
    }
    log("R12-theme-and-bg", res);
    await c.close();
  });

  // R13 map state after place → back
  await step(async () => {
    const c = await ctx(); const p = await c.newPage();
    await p.goto(BASE + "/map"); await settle(p); await p.waitForTimeout(1500);
    await p.locator(".mchips .chip").nth(1).click(); await p.waitForTimeout(500);
    const n0 = await p.locator(".mslot").count();
    await p.locator(".mslot .hit").first().click(); await p.waitForURL(/\/place\//); await settle(p);
    await p.locator(".place > .back button").click(); await p.waitForURL(/\/map/); await settle(p); await p.waitForTimeout(800);
    log("R13-map-after-back", { slotsWithCategory: n0, slotsAfterBack: await p.locator(".mslot").count(), chipOnAfterBack: await p.locator(".mchips [data-on]").count(), url: p.url() });
    await c.close();
  });

  // R14 Suhail screen conversation after place → back
  await step(async () => {
    const c = await ctx(); const p = await c.newPage();
    await p.goto(BASE + "/suhail"); await settle(p);
    await p.locator(".sh-ideas .chip").first().click();
    await p.locator(".sh-log li .su:not(.wait)").first().waitFor({ timeout: 30000 }).catch(() => {});
    const turns = await p.locator(".sh-log li").count();
    const card = p.locator(".sh-cards .hit, .sh-cards button").first();
    if (await card.count()) {
      await card.click(); await p.waitForURL(/\/place\//); await settle(p);
      await p.locator(".place > .back button").click(); await p.waitForURL(/\/suhail/); await settle(p);
    }
    log("R14-suhail-after-back", { turnsBefore: turns, hadCard: !!(await card.count().catch(() => 0)), turnsAfter: await p.locator(".sh-log li").count() });
    await c.close();
  });
} finally {
  await browser.close();
  console.log("\nJSON " + JSON.stringify(out));
}
