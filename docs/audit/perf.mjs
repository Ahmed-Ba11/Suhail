// Performance baseline on Playwright WebKit (iPhone 16), production build. Usage: node docs/audit/perf.mjs [baseURL] [runs]
// Prints median / worst per metric. Cold = new context (empty cache); warm = same context, second load.
import { webkit, devices } from "@playwright/test";

const BASE = process.argv[2] ?? "http://localhost:3100";
const RUNS = Number(process.argv[3] ?? 5);
const dev = devices["iPhone 16"];
const SEEDED = JSON.stringify({ city: "riyadh", who: "visitor", saved: [], khutak: [], recent: [], seen: { welcome: true, locNotice: true, who: true } });
const M = {};
const add = (k, v) => { if (v == null || Number.isNaN(v)) return; (M[k] ??= []).push(Math.round(v)); };

const browser = await webkit.launch();
const newCtx = async () => {
  const c = await browser.newContext({ ...dev, locale: "ar-SA", timezoneId: "Asia/Riyadh" });
  await c.addInitScript((s) => {
    if (!localStorage.getItem("suhail:v1")) localStorage.setItem("suhail:v1", s);
    window.__lcp = null; window.__cls = null;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); } catch {}
    try { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { window.__cls = null; }
  }, SEEDED);
  return c;
};
const vitals = (p) => p.evaluate(() => {
  const n = performance.getEntriesByType("navigation")[0];
  const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null;
  const js = performance.getEntriesByType("resource").filter((r) => r.name.includes("/_next/static/") && r.name.endsWith(".js")).reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0);
  return { ttfb: n.responseStart, dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd, fcp, lcp: window.__lcp, cls: window.__cls, jsKB: js / 1024, docKB: (n.transferSize || n.encodedBodySize) / 1024 };
});
const t = async (fn) => { const a = Date.now(); await fn(); return Date.now() - a; };

for (let i = 0; i < RUNS; i++) {
  const c = await newCtx(); const p = await c.newPage();
  // cold home
  await p.goto(BASE + "/", { waitUntil: "load" }); await p.waitForTimeout(1500);
  const v = await vitals(p);
  for (const [k, x] of Object.entries(v)) add("home.cold." + k, k === "cls" && x != null ? x * 1000 : x);
  add("home.cold.heroVisible", await p.evaluate(() => { const i = document.querySelector(".hero img"); return i?.complete ? performance.getEntriesByName(i.currentSrc)[0]?.responseEnd ?? null : null; }));
  // warm home
  await p.goto(BASE + "/", { waitUntil: "load" }); await p.waitForTimeout(800);
  const w = await vitals(p); add("home.warm.fcp", w.fcp); add("home.warm.load", w.load);
  // home → category list (client nav) until first card
  add("nav.home→list", await t(async () => { await p.locator(".rail .wc").first().click(); await p.locator(".lc").first().waitFor(); }));
  // list → filter sheet open
  add("list.filterOpen", await t(async () => { await p.locator(".ftb button").first().click(); await p.locator("dialog[open]").waitFor(); }));
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);
  // list → place (first open)
  add("nav.list→place", await t(async () => { await p.locator(".lc .det.pri button").first().click(); await p.locator("#pname").waitFor(); }));
  // place → back to list
  add("nav.place→list(back)", await t(async () => { await p.getByRole("button", { name: "رجوع" }).click(); await p.locator(".lc").first().waitFor(); }));
  // map ready (first pin or the no-map note)
  await p.goto(BASE + "/map", { waitUntil: "load" });
  const m0 = Date.now();
  await p.locator(".pin, .nomap").first().waitFor({ timeout: 20000 }).catch(() => {});
  add("map.firstPinFromLoad", Date.now() - m0);
  // Suhail: first feedback and full answer (live Gemini)
  if (i < 3) {
    await p.goto(BASE + "/suhail", { waitUntil: "load" }); await p.waitForTimeout(800);
    await p.locator("input[aria-label='اكتب طلبك']").fill("قهوة هادية للشغل");
    const s0 = Date.now();
    await p.locator("input[aria-label='اكتب طلبك']").press("Enter");
    await p.locator(".sh-log .me").first().waitFor(); add("suhail.feedback", Date.now() - s0);
    await p.locator(".sh-log li .su:not(.wait)").first().waitFor({ timeout: 45000 }).catch(() => {});
    add("suhail.answer", Date.now() - s0);
  }
  await c.close();
}
await browser.close();

const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
console.log("| metric | n | median | worst |\n|---|---|---|---|");
for (const [k, a] of Object.entries(M)) console.log(`| ${k} | ${a.length} | ${med(a)} | ${Math.max(...a)} |`);
