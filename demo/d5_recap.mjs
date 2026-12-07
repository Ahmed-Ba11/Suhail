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
const ink = (p, sel = 'canvas.rc-lines') => p.evaluate(sel => { const c = document.querySelector('.rc ' + sel); if (!c) return -1; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 20) n++; return n; }, sel);
const SKY = 'canvas.rc-sky', frame = p => p.evaluate(() => document.querySelector('.rc canvas.rc-sky')?.toDataURL() || '');
const finale = p => p.evaluate(() => {
  const r = document.querySelector('.rc'), box = e => e.getBoundingClientRect(), s = r.querySelector('.rc-scene.on'), txt = box(s.querySelector('.rc-txt')), top = box(r.querySelector('.rc-top'));
  const btns = [...r.querySelectorAll('.rc-star')], stars = btns.map(box), tags = [...r.querySelectorAll('.rc-tag')], tb = tags.map(box);
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const c = stars.map(a => [a.left + a.width / 2, a.top + a.height / 2]), m = [0, 1].map(k => c.reduce((s, q) => s + q[k], 0) / c.length), d = c.map(q => Math.hypot(q[0] - m[0], q[1] - m[1])), md = d.reduce((a, b) => a + b, 0) / d.length;
  const trip = __kh.trips().find(t => t.ended), liked = trip.visits.map(v => !!(v.mood === 'liked' || v.again)), w = stars.map(a => a.width), avg = f => { const x = w.filter((_, i) => f(liked[i])); return x.reduce((a, b) => a + b, 0) / (x.length || 1); };
  return { onText: [...stars, ...tb].filter(a => hit(a, txt)).length, onTop: [...stars, ...tb].filter(a => hit(a, top)).length,
    inside: [...stars, ...tb].every(a => a.left >= 0 && a.right <= innerWidth), spread: Math.sqrt(d.reduce((a, x) => a + (x - md) ** 2, 0) / d.length) / md, sizes: Math.max(...w) / Math.min(...w), liked: avg(x => x), other: avg(x => !x),
    heart: !!r.querySelector('.rc-heart'), tags: tags.map(e => e.textContent.trim()), tagImg: tags.every(e => e.querySelector('img')), names: [...r.querySelectorAll('.rc-shots figcaption b')].map(b => b.textContent),
    words: [...s.querySelectorAll('h2 .rc-w')].map(e => e.textContent), line: s.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(),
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
  await p.waitForTimeout(700); const f1 = await frame(p), m1 = await p.evaluate(() => document.querySelector('.rc-mem.on b')?.textContent); await p.waitForTimeout(900);
  const f2 = await frame(p), m2 = await p.evaluate(() => document.querySelector('.rc-mem.on b')?.textContent);
  ok(f1 && f1 !== f2 && m1 && m2 && m1 !== m2, `finale: the constellation forms memory by memory (${m1} → ${m2})`);
  const mem = await p.evaluate(() => { const e = document.querySelector('.rc-mem.on'); return e && { t: e.textContent, img: !!e.querySelector('img'), names: [...document.querySelectorAll('.rc-shots figcaption b')].map(b => b.textContent) }; });
  ok(mem && mem.img && mem.names.some(n => mem.t.includes(n)), `finale: while forming, each star is shown as its memory (${mem?.t})`);
  await p.waitForTimeout(5000); const f = await finale(p);
  ok(!f.heart && f.spread > .2, `finale: no central star, not a ring (radius spread ${f.spread.toFixed(2)})`);
  ok(f.sizes >= 1.6 && f.liked > f.other, `finale: star size varies and says what you liked (${f.sizes.toFixed(1)}×, ${f.liked.toFixed(0)} vs ${f.other.toFixed(0)})`);
  ok(f.tags.length >= 2 && f.tagImg && f.tags.every(t => f.names.some(n => t.includes(n))), `finale: memories are named with their photos (${f.tags.join('، ')})`);
  ok(f.line === 'انتهت الرحلة، وبقيت خطاك.' && f.words.length === 4 && f.shown, `finale: the line is revealed by whole words (${f.words.join('|')})`);
  ok(f.onText === 0 && f.onTop === 0 && f.inside, `finale: stars and names clear of text and header (${f.onText}/${f.onTop})`);
  await p.waitForTimeout(4500); const a = await frame(p); await p.waitForTimeout(500); ok(a && a === await frame(p), 'finale: the picture comes to rest');
  await p.evaluate(() => document.querySelector('.rc-star').click()); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector('.rc-chip')), 'finale: a star still opens its place');
  await p.evaluate(() => __recap.close()); await p.waitForTimeout(200);
  ok(!p.errs.length, 'no page errors ' + p.errs); await p.ctx.close();
}
{
  const p = await open(wk); await toEnd(p); await p.waitForTimeout(500); await p.mouse.click(195, 300); await p.waitForTimeout(700); const f = await finale(p);
  ok(f.shown && f.tags.length >= 2, 'finale: a tap skips to the finished picture'); await p.ctx.close();
}
for (const [w, h] of [[360, 640], [430, 932]]) {
  const p = await open(wk, { w, h }); await toEnd(p); await p.waitForTimeout(6500); const f = await finale(p);
  ok(f.onText === 0 && f.onTop === 0 && f.inside, `finale ${w}×${h}: nothing collides (${f.onText}/${f.onTop})`); await p.ctx.close();
}
{
  const p = await open(wk, { reduced: true }); await toEnd(p); await p.waitForTimeout(300); const a = await ink(p, SKY), f = await finale(p); await p.waitForTimeout(900); const b = await ink(p, SKY);
  ok(a > 100 && a === b && f.shown && f.tags.length >= 2, `reduced motion: the finished picture at once, nothing moving (${a} = ${b})`); await p.ctx.close();
}
{
  const p = await open(wk, { who: 'local' }); await toEnd(p); await p.waitForTimeout(6500); const f = await finale(p);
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
