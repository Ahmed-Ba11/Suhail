// D3 speed + smoothness numbers. Run: node demo/d3_perf.mjs [page.html]   (server on :8797)
// WebKit = frame intervals and latencies (desktop software compositing, not an iPhone).
// Chromium = long tasks >50ms and layout shift, which WebKit does not report.
import { webkit, chromium } from 'playwright';
const URL = 'http://127.0.0.1:8797/' + (process.argv[2] || 'index.html');

async function open(browser) {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await c.addInitScript(() => {
    window.__lt = []; window.__ls = [];
    try { new PerformanceObserver(l => l.getEntries().forEach(e => __lt.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true }); } catch (e) {}
    try { new PerformanceObserver(l => l.getEntries().forEach(e => { if (e.hadRecentInput) return; __ls.push(e.value); (window.__lsn = window.__lsn || []).push(document.querySelector('.view.on')?.dataset.view + ' ' + e.value.toFixed(3) + ' ' + (e.sources || []).map(s => s.node && (s.node.id || s.node.className || s.node.nodeName)).join(',')); })).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
  });
  const p = await c.newPage(); p.ctx = c;
  await p.goto(URL);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('suhail.city', 'riyadh'); localStorage.setItem('suhail.who', 'visitor'); localStorage.setItem('suhail.onb', 'd1fix-1'); });
  await p.goto('about:blank');
  return p;
}
/* click -> target view is on -> two frames painted */
const tap = (p, sel, view) => p.evaluate(async ([sel, view]) => {
  const t = performance.now(); document.querySelector(sel).click();
  while (document.querySelector('.view.on')?.dataset.view !== view && performance.now() - t < 3000) await new Promise(r => requestAnimationFrame(r));
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  return Math.round(performance.now() - t);
}, [sel, view]);
const startFrames = p => p.evaluate(() => { window.__f = []; let last = performance.now(); window.__fo = true; (function f(n) { __f.push(n - last); last = n; if (__fo) requestAnimationFrame(f); })(last); });
const stopFrames = p => p.evaluate(() => { __fo = false; const a = __f.slice(2).sort((x, y) => x - y); const q = k => Math.round(a[Math.floor((a.length - 1) * k)]); return `frames=${a.length} median=${q(.5)}ms p95=${q(.95)}ms max=${q(1)}ms >50ms=${a.filter(x => x > 50).length}`; });

async function run(browser, name) {
  console.log('== ' + name + ' ' + URL.split('/').pop());
  const p = await open(browser);
  const t0 = Date.now(); await p.goto(URL, { waitUntil: 'domcontentloaded' }); const dcl = Date.now() - t0;
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 30000 });
  const home = Date.now() - t0;
  await p.waitForFunction(() => [...document.querySelectorAll('[data-cat] img')].every(i => i.complete));
  console.log(`load: DOMContentLoaded=${dcl}ms splash→home=${home}ms category images ready=${Date.now() - t0}ms`);
  await p.waitForTimeout(1200);
  const boot = await p.evaluate(() => ({ lt: __lt.slice(), ls: __ls.reduce((a, b) => a + b, 0) }));
  if (name === 'chromium') console.log(`boot: long tasks=[${boot.lt}] layout shift=${boot.ls.toFixed(3)}`);
  await p.evaluate(() => { __lt.length = 0; __ls.length = 0; });

  await startFrames(p);
  await p.evaluate(async () => { const s = document.querySelector('[data-view=home] .scroll'); for (let i = 0; i <= 60; i++) { s.scrollTop = i * 14; await new Promise(r => requestAnimationFrame(r)); } for (let i = 60; i >= 0; i--) { s.scrollTop = i * 14; await new Promise(r => requestAnimationFrame(r)); } });
  console.log('home scroll: ' + await stopFrames(p));

  const lat = {};
  lat.list = await tap(p, '[data-cat=cafe]', 'section'); await p.waitForTimeout(600);
  lat.place = await tap(p, '[data-view=section] .lca-hit', 'place'); await p.waitForTimeout(600);
  lat.back = await tap(p, '[data-view=place] [data-back]', 'section'); await p.waitForTimeout(500);
  await startFrames(p); await p.click('.r-fb'); await p.waitForTimeout(700); await p.click('[data-fapply]'); await p.waitForTimeout(600);
  console.log('filter sheet open+close: ' + await stopFrames(p));
  await p.click('[data-view=section] [data-back]'); await p.waitForTimeout(500);
  lat.map = await tap(p, '#nav [data-go=map]', 'map'); await p.waitForTimeout(900);
  await startFrames(p);
  await p.mouse.move(120, 380); await p.mouse.down(); for (let i = 1; i <= 30; i++) { await p.mouse.move(120 + i * 6, 380 + i * 3); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(600);
  console.log('map drag: ' + await stopFrames(p));
  await startFrames(p);
  await p.evaluate(async () => { const root = document.querySelector('[data-view=map] .map'); const ev = (type, id, x) => root.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: 420, bubbles: true })); ev('pointerdown', 11, 150); ev('pointerdown', 12, 240); for (let i = 1; i <= 30; i++) { ev('pointermove', 11, 150 - i * 2); ev('pointermove', 12, 240 + i * 2); await new Promise(r => requestAnimationFrame(r)); } ev('pointerup', 11, 90); ev('pointerup', 12, 300); });
  console.log('map pinch: ' + await stopFrames(p));
  await p.click('#nav [data-go=home]'); await p.waitForTimeout(500);
  lat.chat = await tap(p, '#nav [data-go=chat]', 'chat'); await p.waitForTimeout(500);
  const brain = await p.evaluate(async () => { const t = performance.now(), log = document.querySelector('#chatLog'); document.querySelector('#agQ').value = 'مطعم إيطالي'; document.querySelector('#agForm').requestSubmit(); while (!log.querySelector('.ag-say') && performance.now() - t < 5000) await new Promise(r => requestAnimationFrame(r)); return Math.round(performance.now() - t); });
  await p.evaluate(() => { location.hash = 'plan'; }); await p.waitForTimeout(600);
  await p.click('[data-j=want][data-w=food]'); await p.click('[data-j=start][data-w=night]'); await p.click('[data-j=approve]'); await p.waitForTimeout(400);
  lat.journey = await tap(p, '#jBar [data-j=begin]', 'journey'); await p.waitForTimeout(500);
  await startFrames(p); await p.click('#jNext [data-j=ask]'); await p.waitForTimeout(600); await p.click('[data-j=vyes]'); await p.waitForTimeout(400); await p.click('[data-j=fskip]'); await p.waitForTimeout(400); await p.click('[data-j=sskip]'); await p.waitForTimeout(400); await p.click('[data-j=done]'); await p.waitForTimeout(500);
  console.log('journey visit sheet: ' + await stopFrames(p));
  await p.evaluate(() => { location.hash = 'khutak'; }); await p.waitForTimeout(1200);
  await startFrames(p);
  await p.evaluate(async () => { const s = document.querySelector('[data-view=khutak] .scroll'); for (let i = 0; i <= 60; i++) { s.scrollTop = i * 16; await new Promise(r => requestAnimationFrame(r)); } for (let i = 60; i >= 0; i--) { s.scrollTop = i * 16; await new Promise(r => requestAnimationFrame(r)); } });
  console.log('khotak scroll: ' + await stopFrames(p));
  await startFrames(p); await p.evaluate(() => document.querySelector('[data-view=khutak] .kh-pc').click()); await p.waitForTimeout(700); await p.evaluate(() => document.querySelector('.kh-focus [data-ke=close]').click()); await p.waitForTimeout(500);
  console.log('khotak card open+close: ' + await stopFrames(p));
  await p.evaluate(() => __recap.open(__kh.trips().find(t => t.ended))); await p.waitForTimeout(1500);
  await startFrames(p); for (let i = 0; i < 9; i++) { await p.evaluate(() => document.querySelector('.rc [data-rc=next]').click()); await p.waitForTimeout(900); }
  console.log('recap all scenes: ' + await stopFrames(p));
  await p.evaluate(() => __recap.close());
  console.log('tap→painted: ' + Object.entries(lat).map(([k, v]) => `${k}=${v}ms`).join(' '));
  console.log(`brain first reply (local mode, includes the 350ms thinking pause): ${brain}ms`);
  if (name === 'chromium') { const r = await p.evaluate(() => ({ lt: __lt.slice(), ls: __ls.reduce((a, b) => a + b, 0) })); console.log(`while using: long tasks=${r.lt.length} worst=${Math.max(0, ...r.lt)}ms [${r.lt}] unexpected layout shift=${r.ls.toFixed(3)}`); console.log(await p.evaluate(() => (window.__lsn || []).join(' | '))); }
  await p.ctx.close();
}
for (const [engine, name] of [[webkit, 'webkit'], [chromium, 'chromium']].filter(e => !process.argv[3] || e[1] === process.argv[3])) { const b = await engine.launch(); try { await run(b, name); } catch (e) { console.log('PERF ERROR', String(e).split('\n')[0]); process.exitCode = 1; } await b.close(); }
