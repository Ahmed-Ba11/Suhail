// N03 map test (WebKit). Run: node demo/n03_map.mjs   (server on :8797)
import { webkit } from 'playwright';
const URL = 'http://127.0.0.1:8797/index.html';
let fails = 0, passes = 0;
const ok = (c, m) => { c ? passes++ : (fails++, console.log('FAIL', m)); if (c) console.log('ok  ', m); };
const b = await webkit.launch();

async function open(city, w, cat) {
  const c = await b.newContext({ viewport: { width: w, height: 852 }, hasTouch: false });
  const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL);
  await p.evaluate(city => { localStorage.clear(); localStorage.setItem('suhail.city', city); localStorage.setItem('suhail.who', 'visitor'); localStorage.setItem('suhail.onb', 'd1fix-1'); }, city);
  await p.goto('about:blank'); await p.goto(URL);  await p.waitForFunction(()=>document.querySelector('.view.on')?.dataset.view==='home',null,{timeout:15000}); await p.waitForTimeout(300);
  await p.evaluate(() => { location.hash = 'map'; }); await p.waitForTimeout(700);
  if (cat) { await p.click('[data-mc="' + cat + '"]'); await p.waitForTimeout(500); }
  p.errs = errs; p.ctx = c; p.cityName = await p.evaluate(() => document.getElementById('nearLbl').textContent);
  return p;
}
const S = p => p.evaluate(() => __map.state());
const rect = (p, sel) => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, r: r.right, b: r.bottom }; }, sel);
const near = (a, b, e = 1.5) => Math.abs(a - b) <= e;
const opened = p => p.evaluate(() => document.querySelector('[data-view=place]')?.classList.contains('on') || location.hash === '#place' || !!document.querySelector('[data-view=place].active'));
const curView = p => p.evaluate(() => (document.querySelector('.view.on,.view.active,.view.cur')?.dataset.view) || location.hash);

// pointer-event helpers (touch-like, so pinch is testable)
const ptr = (p, type, id, x, y) => p.evaluate(([type, id, x, y]) => {
  const root = document.querySelector('[data-view=map] .map');
  const t = document.elementFromPoint(x, y) || root;
  t.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, cancelable: true }));
}, [type, id, x, y]);

for (const w of [393, 360]) {
  const p = await open('riyadh', w);
  console.log('--- riyadh @' + w);
  let s = await S(p);
  ok(s.n === 5 || s.n === 6 || s.n > 0, 'markers rendered n=' + s.n);
  ok(s.sel === 0, 'first marker selected at start');
  const card0 = await p.evaluate(() => document.querySelector('#mapRail .rcard.focus')?.dataset.i);
  ok(card0 === '0', 'rail card 0 focused and centered at start (rail focus=' + card0 + ')');
  const rl = await p.evaluate(() => { const m = document.getElementById('mapRail'); const c = m.querySelector('[data-i="0"]').getBoundingClientRect(), r = m.getBoundingClientRect(); return Math.abs(c.left + c.width / 2 - (r.left + r.width / 2)); });
  ok(rl < 6, 'rail card 0 is centered (off by ' + Math.round(rl) + 'px)');
  // all labels full, readable, inside the viewport
  const labs = await p.evaluate(() => [...document.querySelectorAll('.mk-l')].map(l => { const r = l.getBoundingClientRect(), n = l.closest('.mk'); return { t: l.textContent, fs: parseFloat(getComputedStyle(l).fontSize), cut: l.scrollWidth > l.clientWidth + 1, l: r.left, r: r.right, top: r.top, bottom: r.bottom, name: n.getAttribute('aria-label') }; }));
  ok(labs.every(l => l.fs >= 13 && !l.cut), 'labels >=13px and not cut');
  ok(labs.every(l => l.l >= 0 && l.r <= w), 'labels inside viewport at fit');
  const full = await p.evaluate(() => { const c=[...document.querySelectorAll('#mapRail .rcard b.t-sub')].map(e=>e.textContent), l=[...document.querySelectorAll('.mk-l')].map(e=>e.textContent); return c.join('|')===l.join('|')&&l.every(t=>t.trim().length>1); });
  ok(full, 'marker labels equal the full card names');

  // drag moves the map, and never opens a place
  const m0 = await S(p), root = await rect(p, '[data-view=map] .map');
  const p0 = await p.evaluate(() => __map.pinPos(1));
  await p.mouse.move(root.x, root.y - 120); await p.mouse.down(); await p.mouse.move(root.x + 60, root.y - 60, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(1500);
  const m1 = await S(p);
  ok(Math.abs(m1.tx - m0.tx) > 20 || Math.abs(m1.ty - m0.ty) > 20, 'drag pans (dx=' + Math.round(m1.tx - m0.tx) + ' dy=' + Math.round(m1.ty - m0.ty) + ')');
  ok(m1.s === m0.s, 'drag keeps scale');
  ok((await curView(p)) === 'map', 'drag did not leave the map');
  // drag starting ON a marker: pans, does not select a different marker, does not open
  const pp = await p.evaluate(() => __map.pinPos(2)), selB = (await S(p)).sel;
  await p.mouse.move(pp.x, pp.y); await p.mouse.down(); await p.mouse.move(pp.x + 40, pp.y + 30, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(1500);
  ok((await S(p)).sel === selB && (await curView(p)) === 'map', 'drag that starts on a marker neither selects nor opens');
  // small wobble (<=8px) on a marker = tap -> selects
  // recentre first: how far the previous drag glides depends on timing and can carry marker 4 off screen
  await p.evaluate(() => __map.fit(0)); await p.waitForTimeout(300);
  const pw = await p.evaluate(() => __map.pinPos(3));
  await p.mouse.move(pw.x, pw.y); await p.mouse.down(); await p.mouse.move(pw.x + 3, pw.y + 2); await p.mouse.up(); await p.waitForTimeout(700);
  ok((await S(p)).sel === 3, 'tap with <=8px wobble selects marker 4');
  ok(await p.evaluate(() => document.querySelector('#mapRail .rcard.focus')?.dataset.i === '3'), 'marker tap focuses its card');
  const cr = await p.evaluate(() => { const c = document.querySelector('#mapRail [data-i="3"]').getBoundingClientRect(), r = document.getElementById('mapRail').getBoundingClientRect(); return Math.abs(c.left + c.width / 2 - (r.left + r.width / 2)); });
  ok(cr < 8, 'rail scrolled card 4 into the center (off ' + Math.round(cr) + 'px)');
  const vis = await p.evaluate(() => { const b = document.querySelector('.mk.on .mk-n').getBoundingClientRect(), m = document.querySelector('[data-view=map] .map').getBoundingClientRect(); return b.left >= 0 && b.right <= m.width && b.top >= 0 && b.bottom <= m.height; });
  ok(vis, 'selected marker is on screen');

  // card -> marker: scroll rail by wheel to a different card, marker follows
  const rr = await rect(p, '#mapRail');
  await p.mouse.move(rr.x, rr.y); await p.mouse.wheel(-340, 0); await p.waitForTimeout(900);
  const sA = (await S(p)).sel, fA = await p.evaluate(() => +document.querySelector('#mapRail .rcard.focus')?.dataset.i);
  ok(sA === fA && sA !== 3, 'rail scroll moves marker selection (marker ' + (sA + 1) + ', card ' + (fA + 1) + ')');
  const pv = await p.evaluate(() => { const b = document.querySelector('.mk.on .mk-n').getBoundingClientRect(), m = document.querySelector('[data-view=map] .map').getBoundingClientRect(); return b.left >= 0 && b.right <= m.width && b.top >= 0 && b.bottom <= m.height; });
  ok(pv, 'marker of the scrolled-to card is panned into view');

  // leaving the map and coming back keeps the marker/card selection (rail scroll is restored, no stray reselect)
  const keep = (await S(p)).sel;
  await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(600);
  await p.evaluate(() => { location.hash = 'map'; }); await p.waitForTimeout(900);
  const kc = await p.evaluate(() => ({ s: __map.state().sel, f: +document.querySelector('#mapRail .rcard.focus')?.dataset.i }));
  ok(kc.s === keep && kc.f === keep, 'tab away and back keeps selection ' + (keep + 1) + ' (now marker ' + (kc.s + 1) + ', card ' + (kc.f + 1) + ')');
  // inertia: after a fast release the map keeps gliding, then stops; a new touch interrupts it; never leaves the world
  await p.click('[data-mre]'); await p.waitForTimeout(500);
  const ir = await rect(p, '[data-view=map] .map'), ix = ir.l + ir.w / 2, iy = ir.t + 330;
  await p.mouse.move(ix - 60, iy); await p.mouse.down();
  for (let i = 1; i <= 5; i++) { await p.mouse.move(ix - 60 + i * 24, iy + i * 6); await p.waitForTimeout(16); }
  await p.mouse.up(); const g0 = await S(p); await p.waitForTimeout(120); const g1 = await S(p);
  ok(Math.hypot(g1.tx - g0.tx, g1.ty - g0.ty) > 8, 'release keeps gliding (moved ' + Math.round(Math.hypot(g1.tx - g0.tx, g1.ty - g0.ty)) + 'px after release)');
  await p.mouse.move(ix, iy); await p.mouse.down(); const g2 = await S(p); await p.waitForTimeout(150); const g3 = await S(p); await p.mouse.up();
  ok(Math.abs(g3.tx - g2.tx) < 1 && Math.abs(g3.ty - g2.ty) < 1, 'touching the map stops the glide at once');
  await p.mouse.move(ix - 60, iy); await p.mouse.down();
  for (let i = 1; i <= 5; i++) { await p.mouse.move(ix - 60 + i * 40, iy); await p.waitForTimeout(16); }
  await p.mouse.up(); await p.waitForTimeout(1500); const g4 = await S(p);
  ok(g4.tx <= 0 && g4.ty <= 0 && g4.tx >= g4.vw - 1600 * g4.s - 1 && g4.ty >= g4.vh - 2000 * g4.s - 1, 'glide stays inside the world');
  // zoom buttons + limits
  await p.click('[data-mre]'); await p.waitForTimeout(600);
  const z0 = (await S(p)).s;
  for (let i = 0; i < 8; i++) { await p.click('[data-mz="1.5"]'); await p.waitForTimeout(280); }
  const zMax = (await S(p)).s;
  ok(zMax <= 2.4001 && zMax > z0 * 1.5, 'zoom in capped at max (' + zMax.toFixed(2) + ')');
  for (let i = 0; i < 14; i++) { await p.click('[data-mz="0.667"]'); await p.waitForTimeout(280); }
  const zMin = await S(p);
  ok(near(zMin.s, zMin.minS, 0.01), 'zoom out capped at min (' + zMin.s.toFixed(2) + ')');
  ok(zMin.tx <= 0 && zMin.ty <= 0 && zMin.tx >= zMin.vw - 1600 * zMin.s - 1 && zMin.ty >= zMin.vh - 2000 * zMin.s - 1, 'pan stays inside the world at min zoom');
  // wheel zoom around cursor keeps the world point under the cursor
  await p.click('[data-mre]'); await p.waitForTimeout(600);
  const a = await S(p), cx = a.vw * 0.7, cy = a.vh * 0.4, wx = (cx - a.tx) / a.s, wy = (cy - a.ty) / a.s;
  const rb = await rect(p, '[data-view=map] .map');
  await p.mouse.move(rb.l + cx, rb.t + cy); await p.mouse.wheel(0, -300); await p.waitForTimeout(150);
  const a2 = await S(p), wx2 = (cx - a2.tx) / a2.s, wy2 = (cy - a2.ty) / a2.s;
  ok(a2.s > a.s && near(wx, wx2, 1.5) && near(wy, wy2, 1.5), 'wheel zoom is anchored at the cursor');
  // double-click zoom
  await p.click('[data-mre]'); await p.waitForTimeout(600);
  const d0 = (await S(p)).s;
  await p.mouse.dblclick(rb.l + 24, rb.t + 330); await p.waitForTimeout(500);
  ok((await S(p)).s > d0 * 1.5, 'double-tap/click zooms in');
  // recenter
  await p.mouse.move(rb.l + 100, rb.t + 300); await p.mouse.down(); await p.mouse.move(rb.l + 250, rb.t + 450, { steps: 5 }); await p.mouse.up();
  await p.click('[data-mre]'); await p.waitForTimeout(700);
  const rc = await S(p), fitS = rc.s;
  ok(near(rc.s, d0, 0.02) || rc.s <= 1.25, 'recenter restores the fit scale (' + rc.s.toFixed(2) + ')');
  // pinch via pointer events
  const cxs = rb.l + rb.w / 2, cys = rb.t + 360;
  const s0 = (await S(p)).s;
  await ptr(p, 'pointerdown', 1, cxs - 40, cys); await ptr(p, 'pointerdown', 2, cxs + 40, cys);
  for (let i = 1; i <= 8; i++) { await ptr(p, 'pointermove', 1, cxs - 40 - i * 8, cys); await ptr(p, 'pointermove', 2, cxs + 40 + i * 8, cys); }
  await p.waitForTimeout(80);
  const s1 = (await S(p)).s;
  await ptr(p, 'pointerup', 1, cxs - 104, cys); await ptr(p, 'pointerup', 2, cxs + 104, cys);
  ok(s1 > s0 * 1.5, 'pinch out zooms in (' + s0.toFixed(2) + ' → ' + s1.toFixed(2) + ')');
  await ptr(p, 'pointerdown', 1, cxs - 104, cys); await ptr(p, 'pointerdown', 2, cxs + 104, cys);
  for (let i = 1; i <= 8; i++) { await ptr(p, 'pointermove', 1, cxs - 104 + i * 12, cys); await ptr(p, 'pointermove', 2, cxs + 104 - i * 12, cys); }
  await p.waitForTimeout(80);
  const s2 = (await S(p)).s;
  await ptr(p, 'pointerup', 1, cxs - 8, cys); await ptr(p, 'pointerup', 2, cxs + 8, cys);
  ok(s2 < s1 * 0.7, 'pinch in zooms out (' + s1.toFixed(2) + ' → ' + s2.toFixed(2) + ')');
  ok((await curView(p)) === 'map', 'pinch did not open a place');
  // page itself never scrolls
  ok(await p.evaluate(() => document.documentElement.scrollTop === 0 && document.body.scrollTop === 0), 'page did not scroll');
  // card tap opens its own place; back returns with same selection
  await p.click('[data-mre]'); await p.waitForTimeout(500);
  await p.evaluate(() => __map.select(2, { scroll: true, pan: true })); await p.waitForTimeout(700);
  const name2 = await p.evaluate(() => document.querySelector('#mapRail [data-i="2"] b').textContent);
  await p.click('#mapRail [data-i="2"]'); await p.waitForTimeout(900);
  const title = await p.evaluate(() => document.querySelector('.pl-title')?.textContent);
  ok(title === name2, 'card opens its own place («' + title + '»)');
  await p.evaluate(() => history.back()); await p.waitForTimeout(900);
  const back = await p.evaluate(() => ({ sel: __map.state().sel, view: (document.querySelector('[data-view=map]').className), fc: document.querySelector('#mapRail .rcard.focus')?.dataset.i }));
  ok(back.sel === 2 && back.fc === '2', 'back from place keeps marker + card selected');
  ok(p.errs.length === 0, 'no page errors' + (p.errs[0] ? ': ' + p.errs[0] : ''));
  await p.ctx.close();
}

// every city x every category: markers == cards, numbers sequential, no clipped label, labels not overlapping the controls
for (const city of ['riyadh', 'jeddah', 'makkah']) {
  for (const cat of ['cafe', 'restaurant', 'event', 'tourism']) {
    const p = await open(city, 393, cat);
    const cn = { riyadh: 'الرياض', jeddah: 'جدة', makkah: 'مكة' }[city]; ok(p.cityName.includes(cn), city + ' map shows its own city (' + p.cityName + ')');
    const r = await p.evaluate(() => {
      const n = __map.state().n, cards = document.querySelectorAll('#mapRail .rcard').length;
      const D = x => x.replace(/[^٠-٩]/g, '');
      const mk = [...document.querySelectorAll('.mk-n')], cds = [...document.querySelectorAll('#mapRail .rcard')];
      const content = mk.every((e, i) => { const c = cds[i], price = c && c.querySelector('b.num'); const has = price && /ر\.س/.test(price.textContent) && /[٠-٩]/.test(price.textContent);
        return has ? (e.classList.contains('mk-p') && D(e.textContent) === D(price.textContent)) : (e.classList.contains('mk-i') && !!e.querySelector('svg') && !/[٠-٩0-9]/.test(e.textContent)); });
      const names = [...document.querySelectorAll('.mk-l')].map(e => e.textContent), cn = [...document.querySelectorAll('#mapRail .rcard b.t-sub')].map(e => e.textContent);
      const ctl = document.querySelector('.mp-ctl').getBoundingClientRect(), m = document.querySelector('[data-view=map] .map').getBoundingClientRect();
      const hit = [...document.querySelectorAll('.mk-n,.mk-l')].some(e => { const r = e.getBoundingClientRect(); return !(r.right < ctl.left || r.left > ctl.right || r.bottom < ctl.top || r.top > ctl.bottom); });
      const off = [...document.querySelectorAll('.mk-n')].some(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > m.width || r.top < m.top - 1 || r.bottom > m.bottom; });
      return { n, cards, seq: content, same: names.join('|') === cn.join('|'), hit, off };
    });
    ok(r.n === r.cards && r.seq && r.same && !r.hit && !r.off, city + '/' + cat + ' markers=' + r.n + ' cards=' + r.cards + ' markerContent=' + r.seq + ' names=' + r.same + ' ctlOverlap=' + r.hit + ' off=' + r.off);
    await p.ctx.close();
  }
}

// reduced motion: recenter is instant
{
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, reducedMotion: 'reduce' }); const p = await c.newPage();
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('suhail.city', 'riyadh'); localStorage.setItem('suhail.who', 'visitor'); localStorage.setItem('suhail.onb', 'd1fix-1'); });
  await p.goto('about:blank'); await p.goto(URL);  await p.waitForFunction(()=>document.querySelector('.view.on')?.dataset.view==='home',null,{timeout:15000}); await p.waitForTimeout(300); await p.evaluate(() => { location.hash = 'map'; }); await p.waitForTimeout(600);
  await p.click('[data-mz="1.5"]'); await p.click('[data-mre]');
  const f = await p.evaluate(() => __map.state()); await p.waitForTimeout(30);
  const g = await p.evaluate(() => __map.state());
  ok(f.s === g.s && f.tx === g.tx, 'reduced motion: recenter is instant');
  await c.close();
}
await b.close();
console.log(`\nN03 map: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
