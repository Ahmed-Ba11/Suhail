// D5-A5 recap: opening light path (no dome), constellation finale, a stated subject per scene, frame times. Server on :8797. Run: node demo/d5_recap.mjs
import { webkit, chromium } from 'playwright';
const U = 'http://127.0.0.1:8797/index.html';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(c ? 'ok  :' : 'FAIL:', m); };
async function open(b, { w = 390, h = 780, reduced = false, who = 'visitor' } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e)));
  await p.goto(U); await p.evaluate(who => { localStorage.clear(); localStorage.setItem('suhail.city', 'jeddah'); localStorage.setItem('suhail.who', who); localStorage.setItem('suhail.onb', 'd1fix-1'); }, who);
  await p.goto('about:blank'); await p.goto(U);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 20000 }); await p.waitForTimeout(600);
  await p.evaluate(() => __brain.go('khutak')); await p.waitForTimeout(600);
  await p.evaluate(() => __recap.open(__kh.trips().find(t => t.ended))); await p.waitForTimeout(900); p.ctx = c; return p;
}
const next = p => p.evaluate(() => document.querySelector('.rc [data-rc=next]').click());
const toEnd = async p => { for (let i = 0; i < 12; i++) { if (await p.evaluate(() => document.querySelector('.rc').dataset.k === 'end')) return; await next(p); await p.waitForTimeout(120); } };
const ink = p => p.evaluate(() => { const c = document.querySelector('.rc canvas.rc-lines'); if (!c) return -1; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 20) n++; return n; });
const finale = p => p.evaluate(() => {
  const r = document.querySelector('.rc'), box = e => e.getBoundingClientRect(), s = r.querySelector('.rc-scene.on'), txt = box(s.querySelector('.rc-txt')), heart = r.querySelector('.rc-heart');
  const stars = [...r.querySelectorAll('.rc-star')].map(box), top = box(r.querySelector('.rc-top'));
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  return { heart: heart && +getComputedStyle(heart).opacity, heartSrc: heart?.querySelector('img')?.getAttribute('src'), onText: stars.filter(a => hit(a, txt)).length, onTop: stars.filter(a => hit(a, top)).length,
    inside: stars.every(a => a.left >= 0 && a.right <= innerWidth), words: [...s.querySelectorAll('h2 .rc-w')].map(e => e.textContent), line: s.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(),
    shown: [...s.querySelectorAll('h2 .rc-w')].every(e => +getComputedStyle(e).opacity > .98) };
});

const wk = await webkit.launch(), cr = await chromium.launch();
{
  const p = await open(wk); await p.waitForTimeout(1200);
  const o = await p.evaluate(() => { const ph = document.querySelector('.rc-photo'), cs = getComputedStyle(ph), stars = [...document.querySelectorAll('.rc-star')].map(e => e.getBoundingClientRect()), b = ph.getBoundingClientRect(); return { r: parseFloat(cs.borderTopLeftRadius), under: stars.filter(s => s.bottom - 8 > b.top).length }; });
  ok(o.r <= 40, `opening: the photo is a calm card, not a dome (radius ${o.r})`);
  ok(o.under === 0, `opening: no star lies on the photo (${o.under})`);
  ok(await ink(p) > 100, 'opening: the stars sit on a drawn light path');
  const labels = {};
  for (let i = 0; i < 12; i++) {
    const s = await p.evaluate(() => { const s = document.querySelector('.rc-scene.on'); return { k: s.dataset.k, kick: s.querySelector('.rc-kick')?.textContent || '', all: s.textContent }; });
    labels[s.k] ||= s; if (s.k === 'end') break; await next(p); await p.waitForTimeout(250);
  }
  const want = { open: /ملخص رحلتك/, count: /أيامك وزياراتك/, day: /يوم بيوم/, spend: /مصروفك/, liked: /المفضلة/, end: /كوكبة رحلتك/ };
  for (const [k, re] of Object.entries(want)) ok(labels[k] && re.test(labels[k].kick), `scene ${k} says what it shows («${labels[k]?.kick}»)`);
  ok(/دلّ غيرك.*دليل/.test(labels.end?.all || ''), 'the last scene explains «دلّ غيرك»');
  await p.waitForTimeout(300); const early = await ink(p); await p.waitForTimeout(1200); const mid = await ink(p);
  ok(mid > early + 100, `finale: the path is drawn over time (${early} → ${mid})`);
  await p.waitForTimeout(3500); const f = await finale(p);
  ok(f.heart > .98 && /suhail-star/.test(f.heartSrc), 'finale: the real Suhail star resolves at the heart');
  ok(f.line === 'انتهت الرحلة، وبقيت خطاك.' && f.words.length === 4 && f.shown, `finale: the line is revealed by whole words (${f.words.join('|')})`);
  ok(f.onText === 0 && f.onTop === 0 && f.inside, `finale: stars clear of text and header (${f.onText}/${f.onTop})`);
  await p.evaluate(() => document.querySelector('.rc-star').click()); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector('.rc-chip')), 'finale: a star still opens its place');
  await p.evaluate(() => __recap.close()); await p.waitForTimeout(200);
  ok(!p.errs.length, 'no page errors ' + p.errs); await p.ctx.close();
}
for (const [w, h] of [[360, 640], [430, 932]]) {
  const p = await open(wk, { w, h }); await toEnd(p); await p.waitForTimeout(5000); const f = await finale(p);
  ok(f.onText === 0 && f.onTop === 0 && f.inside, `finale ${w}×${h}: nothing collides (${f.onText}/${f.onTop})`); await p.ctx.close();
}
{
  const p = await open(wk, { reduced: true }); await toEnd(p); await p.waitForTimeout(300); const a = await ink(p), f = await finale(p); await p.waitForTimeout(900); const b = await ink(p);
  ok(a > 100 && a === b && f.heart > .98 && f.shown, `reduced motion: the finished picture at once, nothing moving (${a} = ${b})`); await p.ctx.close();
}
{
  const p = await open(wk, { who: 'local' }); await toEnd(p); await p.waitForTimeout(4500); const f = await finale(p);
  ok(f.line === 'طلعاتك محفوظة في خطاك.', 'resident line'); await p.ctx.close();
}
/* frame times through the finale (headless, software composited on Windows: a floor, not a phone) */
for (const [name, b] of [['chromium', cr], ['webkit', wk]]) {
  const p = await open(b);
  await toEnd(p);
  const d = await p.evaluate(() => new Promise(res => { const t = []; let last = performance.now(); const end = last + 4500; const f = now => { t.push(now - last); last = now; now < end ? requestAnimationFrame(f) : res(t); }; requestAnimationFrame(f); }));
  d.sort((a, b) => a - b); const q = x => Math.round(d[Math.floor((d.length - 1) * x)]);
  console.log(`frames ${name}: median ${q(.5)}ms, p95 ${q(.95)}ms, max ${q(1)}ms, ${d.length} frames`);
  if (name === 'chromium') ok(q(.5) <= 18 && q(.95) <= 34, 'finale holds 60fps in Chromium');
  await p.ctx.close();
}
await wk.close(); await cr.close();
console.log(`\nrecap: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
