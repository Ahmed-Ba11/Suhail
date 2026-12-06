// N03 global rule: place names are never cut. Scans every screen x city for clipped text (ellipsis / line-clamp / overflow:hidden that actually hides text).
// Run: node demo/n03_names.mjs [width]   (server on :8797)
import { webkit } from 'playwright';
const W = +(process.argv[2] || 393), URL = 'http://127.0.0.1:8797/index.html';
const b = await webkit.launch();
const scan = () => [...document.querySelectorAll('body *')].filter(e => {
  const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false;
  if (!(e.textContent || '').trim() || e.children.length > 3) return false;
  const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return false;
  const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  if (!own) return false;
  const clipX = e.scrollWidth > e.clientWidth + 1 && (cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis');
  const clipY = e.scrollHeight > e.clientHeight + 1 && cs.overflowY !== 'visible';
  const clamp = cs.webkitLineClamp && cs.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 1;
  return clipX || clipY || clamp;
}).map(e => (e.className || e.tagName) + ' :: ' + e.textContent.trim().slice(0, 50));
const small = () => [...document.querySelectorAll('[data-view].on b, [data-view].on .sw, .on .t-sub')].length;
let total = 0;
for (const city of ['riyadh', 'jeddah', 'makkah']) {
  const c = await b.newContext({ viewport: { width: W, height: 852 } }); const p = await c.newPage();
  await p.goto(URL);
  await p.evaluate(city => { localStorage.clear(); localStorage.setItem('suhail.city', city); localStorage.setItem('suhail.who', 'visitor'); localStorage.setItem('suhail.onb', 'd1fix-1'); }, city);
  await p.goto('about:blank'); await p.goto(URL);  await p.waitForFunction(()=>document.querySelector('.view.on')?.dataset.view==='home',null,{timeout:15000}); await p.waitForTimeout(300);
  const found = {};
  const rec = async tag => { const r = await p.evaluate(scan); if (r.length) found[tag] = [...new Set(r)]; };
  await p.waitForTimeout(500);
  // home, scrolled in steps
  for (const y of [0, 300, 700, 1100, 1600]) { await p.evaluate(y => { const s = document.querySelector('[data-view=home]>.scroll'); if (s) s.scrollTop = y; }, y); await p.waitForTimeout(150); await rec('home@' + y); }
  // map x categories
  await p.evaluate(() => { location.hash = 'map'; }); await p.waitForTimeout(500);
  for (const cat of ['cafe', 'restaurant', 'event', 'tourism']) { await p.click('[data-mc="' + cat + '"]'); await p.waitForTimeout(300); await rec('map/' + cat); }
  // list (section) via a category tile on home, then a place
  await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(400);
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(250);
    const t = (await p.$$('[data-go=section]'))[i];
    if (t) { await t.click(); await p.waitForTimeout(600); await rec('list#' + i); }
  }
  await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(300);
  const pl = await p.$('[data-place]'); if (pl) { await pl.click(); await p.waitForTimeout(800); await rec('place'); }
  for (const v of ['plan', 'journey', 'khutak', 'profile']) { await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(600); await rec(v); }
  console.log('== ' + city + ' @' + W + (Object.keys(found).length ? '' : '  clean'));
  for (const [k, v] of Object.entries(found)) { console.log(' ' + k); v.forEach(x => console.log('    ' + x)); total += v.length; }
  await c.close();
}
await b.close();
console.log('clipped text elements: ' + total);
process.exit(total ? 1 : 0);
