// D5 owner tweaks (map zoom, one chip family, follow-up suggestions, dialect). Server on :8797. Run: node demo/d5_tweaks.mjs
import { webkit } from 'playwright';
import { readFileSync } from 'node:fs';
const URL = 'http://127.0.0.1:8797/index.html';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(c ? 'ok  :' : 'FAIL:', m); };
async function open(b, width = 390, city = 'riyadh') {
  const c = await b.newContext({ viewport: { width, height: 740 }, hasTouch: true, isMobile: true });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e)));
  await p.goto(URL);
  await p.evaluate(city => { localStorage.clear(); Object.entries({ 'suhail.city': city, 'suhail.who': 'visitor', 'suhail.onb': 'd1fix-1' }).forEach(([k, v]) => localStorage.setItem(k, v)); }, city);
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 20000 });
  await p.waitForTimeout(600); p.ctx = c; return p;
}
const wait = (p, ms = 700) => p.waitForTimeout(ms);
const go = async (p, v) => { await p.evaluate(v => __brain.go(v), v); await wait(p, 900); };
const say = async (p, t) => { await p.evaluate(t => { document.querySelector('#agQ').value = t; document.querySelector('#agForm').requestSubmit(); }, t); await wait(p, 1200); };
/* visible geometry of every chip in a container */
const family = (p, sel) => p.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().height).map(e => {
  const cs = getComputedStyle(e), svg = e.querySelector('svg'), s = svg && getComputedStyle(svg);
  return { t: e.textContent.trim(), h: Math.round(e.getBoundingClientRect().height), w: Math.round(e.getBoundingClientRect().width), r: cs.borderTopLeftRadius, pad: cs.paddingLeft + '/' + cs.paddingRight, fs: cs.fontSize, icon: s ? s.width : null, stroke: s ? s.strokeWidth : null };
}), sel);
const chips = p => p.evaluate(() => { const all = document.querySelectorAll('#chatLog .ag-follow'), row = all[all.length - 1]; if (!row) return { rows: 0, list: [] };
  const r = row.getBoundingClientRect(), list = [...row.querySelectorAll('button')];
  return { rows: all.length, list: list.map(b => b.textContent.trim()), oneLine: new Set(list.map(b => Math.round(b.getBoundingClientRect().top))).size === 1,
    visible: list.filter(b => { const x = b.getBoundingClientRect(); return x.left >= r.left - 1 && x.right <= r.right + 1; }).length, scrolls: getComputedStyle(row).overflowX === 'auto', pageX: document.documentElement.scrollWidth <= innerWidth }; });
const lastReply = p => p.evaluate(() => { const l = document.querySelector('#chatLog'), s = l.querySelectorAll('.ag-say'); return { say: s.length ? s[s.length - 1].textContent : '', cards: l.lastElementChild.querySelectorAll('[data-open]').length }; });

const wk = await webkit.launch();

/* A1: zoom buttons at the physical left edge of the map */
for (const w of [360, 390]) {
  const p = await open(wk, w); await go(p, 'map');
  const r = await p.evaluate(() => {
    const box = e => e.getBoundingClientRect(), m = box(document.querySelector('[data-view=map] .map'));
    const mine = [...document.querySelectorAll('.mp-b,.mp-re')].map(box);
    const others = [...document.querySelectorAll('#mapRail,#nearLbl,#mapChips,[data-view=map] .ask')].map(box);
    return { left: mine.map(b => Math.round(b.left - m.left)), hit: mine.some(a => others.some(b => b.width && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)) };
  });
  ok(r.left.every(x => x >= 8 && x <= 16), `A1 ${w}: map controls hug the left edge (${r.left})`);
  ok(!r.hit, `A1 ${w}: controls overlap nothing`);
  await p.ctx.close();
}

/* A2: one chip family on the category list */
for (const w of [360, 390]) {
  const p = await open(wk, w); await p.evaluate(() => document.querySelector('[data-cat=cafe]').click()); await wait(p, 900);
  const f = await family(p, '[data-view=section] .r-sort .chip');
  ok(f.length === 3 && new Set(f.map(c => [c.h, c.r, c.pad, c.fs, c.icon, c.stroke].join())).size === 1 && f[0].icon === '18px', `A2 ${w}: three chips share height, radius, padding, type, 18px icon (${JSON.stringify(f)})`);
  ok(f.length === 3 && f[2].w > f[2].h + 20 && /تصفية/.test(f[2].t), `A2 ${w}: the filter is a labelled pill, not a small circle`);
  await go(p, 'map');
  const m = await family(p, '#mapChips .chip');
  ok(m.length >= 4 && m.every(c => c.h === f[0].h && c.r === f[0].r && c.pad === f[0].pad), `A2 ${w}: map chips are the same family`);
  await p.ctx.close();
}

/* A3: context-aware follow-ups */
for (const w of [360, 390]) {
  const p = await open(wk, w); await go(p, 'chat');
  await say(p, 'ابغا قهوة');
  let c = await chips(p);
  ok(c.list.length >= 4 && c.list.length <= 6, `A3 ${w}: 4–6 follow-ups after results (${c.list})`);
  ok(c.oneLine && c.scrolls && c.pageX && c.visible >= 2 && c.visible <= 4, `A3 ${w}: one scrolling line, ${c.visible} visible`);
  ok(c.list[0] === 'أضفه لمشواري', `A3 ${w}: the next action leads`);
  const f = await family(p, '#chatLog .ag-follow .chip');
  ok(f.every(x => x.h === 36 && x.icon === '18px'), `A3 ${w}: follow-ups are the same chip family`);
  if (w === 390) {
    /* every offered chip must lead somewhere */
    for (const label of c.list) {
      const q = await open(wk, w); await go(q, 'chat'); await say(q, 'ابغا قهوة');
      await q.evaluate(l => [...document.querySelectorAll('#chatLog .ag-follow button')].find(b => b.textContent.trim() === l).click(), label); await wait(q, 1500);
      if (label === 'أضفه لمشواري') ok(await q.evaluate(() => __j.MISH.ids.length === 1), `A3 «${label}» adds the stop`);
      else { const a = await lastReply(q), sent = await q.evaluate(() => document.querySelectorAll('#chatLog .msg.me').length); ok(sent === 2 && a.cards > 0 && !/ما فهمت|^ما عندي/.test(a.say.trim()), `A3 «${label}» answers with places («${a.say.slice(0, 60)}»)`); }
      const n = await chips(q); ok(n.rows === 1, `A3 after «${label}»: only the latest row stays`);
      await q.ctx.close();
    }
  }
  await say(p, 'هلا'); c = await chips(p);
  ok(c.rows === 1 && c.list.length >= 3 && !c.list.includes('أضفه لمشواري'), `A3 ${w}: a greeting offers starting points (${c.list})`);
  ok(!p.errs.length, `A3 ${w}: no page errors ${p.errs}`);
  await p.ctx.close();
}
for (const city of ['jeddah', 'makkah']) {
  const p = await open(wk, 390, city); await go(p, 'chat'); await say(p, 'ابغا عشا'); const c = await chips(p);
  ok(c.list.length >= 3, `A3 ${city}: follow-ups from this city's data (${c.list})`); await p.ctx.close();
}
/* the real brain gets the same row */
{
  const c = await wk.newContext({ viewport: { width: 390, height: 740 } });
  await c.addInitScript(() => { window.claude = { use: async () => { const f = async () => ({ text: 'أرشّح لك كافيه بتيل.' }); f.limits = () => ({ tools: false }); return f; } }; });
  const p = await c.newPage(); await p.goto(URL);
  await p.evaluate(() => { localStorage.setItem('suhail.city', 'riyadh'); localStorage.setItem('suhail.who', 'visitor'); localStorage.setItem('suhail.onb', 'd1fix-1'); });
  await p.goto('about:blank'); await p.goto(URL); await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 20000 });
  await go(p, 'chat'); await say(p, 'ابغا قهوة'); const r = await chips(p);
  ok(r.list.length >= 4, `A3 live brain: follow-ups too (${r.list})`); await c.close();
}

/* A4: no stiff phrases left in the built page */
{
  const html = readFileSync(new globalThis.URL('./index.html', import.meta.url), 'utf8').replace(/data:[^"')]+/g, '');
  for (const bad of ['جمعة الربع', 'يناسب الربع', 'تعذّر الرد', 'حاب تقارن']) ok(!html.includes(bad), `A4: «${bad}» is gone`);
  const p = await open(wk); await go(p, 'chat'); await say(p, 'ابغا عشا لأصحابي');
  ok(!/الربع/.test((await lastReply(p)).say), 'A4: friends are «الأصحاب»'); await p.ctx.close();
}

await wk.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
