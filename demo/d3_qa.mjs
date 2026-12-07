// D3 QA regressions (WebKit, phone viewport): one check per defect in docs/d3-qa-report.md.
// Run: node demo/d3_qa.mjs   (server on :8797). SHOTS=docs/shots saves the evidence screenshots.
import { webkit } from 'playwright';
const URL = 'http://127.0.0.1:8797/index.html';
const SHOTS = process.env.SHOTS;
let pass = 0, fail = 0;
const ok = (c, m) => { c ? (pass++, console.log('ok  :', m)) : (fail++, console.log('FAIL:', m)); };
const b = await webkit.launch();

async function open(city) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await c.newPage(); p.errs = [];
  p.on('pageerror', e => p.errs.push(String(e)));
  await p.goto(URL);
  await p.evaluate(city => { localStorage.clear(); localStorage.setItem('suhail.city', city); localStorage.setItem('suhail.who', 'visitor'); localStorage.setItem('suhail.onb', 'd1fix-1'); }, city);
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 20000 });
  await p.waitForTimeout(500); p.ctx = c; return p;
}
const shot = async (p, n) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/d3-${n}.png` }); };
const go = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(700); };
/* send a chat message, return Suhail's last bubble and the offered places */
async function ask(p, text) {
  await p.evaluate(t => { document.querySelector('#agQ').value = t; document.querySelector('#agForm').requestSubmit(); }, text); await p.waitForTimeout(900);
  return last(p);
}
function last(p) {
  return p.evaluate(() => { const t = [...document.querySelectorAll('#chatLog > .stack')].pop();
    return { say: t.querySelector('.ag-say span').textContent, ids: [...t.querySelectorAll('.ag-card,.ag-alt')].map(e => e.dataset.open), text: t.innerText }; });
}
const GENERIC = /أقدر أساعدك في كافيهات/;

for (const city of ['riyadh', 'jeddah', 'makkah']) {
  const p = await open(city);
  console.log('--- ' + city);
  // D01: search row fits the screen
  const flt = await p.evaluate(() => { const r = document.querySelector('.hs-flt').getBoundingClientRect(); return { l: r.left, r: r.right, w: innerWidth }; });
  ok(flt.l >= 8 && flt.r <= flt.w - 8, `${city}: filter button inside the screen (left=${Math.round(flt.l)})`);
  // D11: no invented search history; what the user really asks shows up
  await p.click('#hsTa'); await p.waitForTimeout(700);
  const txt = () => p.evaluate(() => document.querySelector('[data-view=home]').innerText);
  ok(!/آخر طلباتك/.test(await txt()), `${city}: a new visitor has no «آخر طلباتك»`);
  await p.keyboard.type('مطعم'); await p.keyboard.press('Enter'); await p.waitForTimeout(1900);
  ok(/الأنسب/.test(await txt()), `${city}: a plain «مطعم» search keeps the approved three picks`);
  await p.evaluate(() => document.querySelector('#hsCancel').click()); await p.waitForTimeout(900); await p.click('#hsTa'); await p.waitForTimeout(700);
  ok(/آخر طلباتك\s+مطعم/.test(await txt()), `${city}: the real request appears in «آخر طلباتك»`);
  await p.evaluate(() => document.querySelector('#hsCancel').click()); await p.waitForTimeout(900);
  // D02: events card is not the football match
  const ev = await p.evaluate(() => document.querySelector('[data-cat=event] img').getAttribute('src'));
  ok(!/derby/.test(ev), `${city}: events card photo is not a football match (${ev})`);
  ok(await p.evaluate(() => { const i = document.querySelector('[data-cat=event] img'); return i.complete && i.naturalWidth > 0; }), `${city}: events card photo loads`);
  await shot(p, city + '-home');
  // D03: no fake clock, no invented hotel
  await go(p, 'chat');
  const intro = await p.evaluate(() => ({ t: document.querySelector('#chatIntro').innerText, cap: document.querySelector('#suggCap').textContent, h: document.querySelector('#chatIntro h1').textContent, hour: new Date().getHours() }));
  ok(!/9:41/.test(intro.cap), `${city}: no hard-coded 9:41 («${intro.cap}»)`);
  ok(intro.h.startsWith(intro.hour >= 4 && intro.hour < 12 ? 'صباح الخير' : 'مساء الخير'), `${city}: greeting follows the clock («${intro.h}»)`);
  ok(!/فندقك|من مكانك/.test(intro.t), `${city}: no hotel / location claim in the chat intro`);
  await shot(p, city + '-chat-intro');
  // D04: every starter suggestion answers; D4: one quiet source line, never a «وضع تجريبي» banner
  const starters = await p.evaluate(() => [...document.querySelectorAll('#sugg [data-chat]')].map(b => b.textContent.trim()));
  for (const s of starters) {
    await p.evaluate(s => [...document.querySelectorAll('#sugg [data-chat]')].find(b => b.textContent.trim() === s).click(), s); await p.waitForTimeout(900);
    const r = await last(p);
    ok(r.ids.length > 0 && !GENERIC.test(r.say), `${city}: starter «${s}» returns places («${r.say.slice(0, 50)}»)`);
    ok(!/تجريبي/.test(r.text), `${city}: starter «${s}» has no demo banner`);
  }
  const free = await ask(p, 'كيف الحال');
  const lines = await p.evaluate(() => (document.querySelector('#chatLog').innerText.match(/من بيانات المدينة المحفوظة/g) || []).length);
  ok(lines <= 1 && !/تجريبي/.test(free.text), `${city}: at most one source line in the conversation (${lines})`);
  // D05: «أبغى أوفر» gives a cheaper option of the same kind, or says there is none
  const first = await ask(p, 'مطعم');
  const cheaper = await ask(p, 'أبغى أوفر');
  const price = ks => p.evaluate(ks => ks.map(k => { const r = __brain.search({}); const rec = __brain.rec(k, false); const sp = rec['متوسط_صرف_الشخص'] || ''; return { cat: rec['النوع'], low: +(sp.match(/\d+/) || [0])[0] }; }), ks);
  const a = await price(first.ids.slice(0, 1)), c2 = await price(cheaper.ids);
  ok(!GENERIC.test(cheaper.say) && (c2.length ? c2.every(x => x.cat === 'مطعم' && x.low < a[0]?.low) : /ما عندي أوفر/.test(cheaper.say)), `${city}: «أبغى أوفر» is cheaper than ${a[0]?.low} (${c2.map(x => x.low)})`);
  // D06: Arabic digits and readable ranges on chat cards
  await ask(p, 'مطعم بأقل من ١٥٠ للشخص');
  const digits = await p.evaluate(() => [...document.querySelectorAll('#chatLog .ag-facts, #chatLog .ag-why, #chatLog .ag-alt .tag, #chatLog .ag-alt .num, #chatLog > .stack > .ag-say span')].map(e => e.textContent).filter(t => /[0-9]/.test(t)));
  ok(digits.length === 0, `${city}: chat numbers are Arabic digits (${digits[0] || ''})`);
  await shot(p, city + '-chat-results');
  // D07: every suggested question on a place page gets an answer from its data
  const keys = await p.evaluate(() => { const K = __brain.knowledge(); return ['كافيه', 'مطعم', 'فعالية', 'معلم'].map(t => K.find(x => x['النوع'] === t).id); });
  const answerOf = async q => { await p.evaluate(q => [...document.querySelectorAll('#aq [data-q]')].find(b => b.dataset.q === q).click(), q); await p.waitForTimeout(800); return p.evaluate(() => [...document.querySelectorAll('#aqLog .aq-a p')].pop().textContent); };
  for (const k of keys) {
    await p.evaluate(k => __brain.open(k), k); await p.waitForTimeout(600);
    const qs = await p.evaluate(() => [...document.querySelectorAll('#aq [data-q]')].map(b => b.dataset.q));
    const bad = [];
    for (const q of qs) if (/ما أدري/.test(await answerOf(q))) bad.push(q);
    ok(qs.length > 0 && bad.length === 0, `${city}: ${k} answers its own suggested questions ${bad.join(' | ')}`);
    // D08: no empty box under «معلومات المكان»
    ok(await p.evaluate(() => [...document.querySelectorAll('[data-view=place] .dp-dl')].every(d => d.children.length > 0)), `${city}: ${k} has no empty info box`);
  }
  // D09: «يناسب» reason never ends empty
  const why = await p.evaluate(() => __brain.knowledge().map(x => __brain.whyOf(x.id, { fits: 'المذاكرة' })).filter(t => /يناسب\s*($|·)/.test(t)));
  ok(why.length === 0, `${city}: no dangling «يناسب» (${why.length})`);
  ok(p.errs.length === 0, `${city}: no page errors ${p.errs[0] || ''}`);
  await p.ctx.close();
}

// D10: a mouse press that is released outside the map must not stay "held"
{
  const p = await open('riyadh'); await go(p, 'map');
  const y = await p.evaluate(() => Math.round(document.querySelector('#mapChips').getBoundingClientRect().bottom) + 3);
  const target = await p.evaluate(([y]) => !!document.elementFromPoint(300, y).closest('[data-view=map] .map'), [y]);
  const cy = await p.evaluate(() => { const r = document.querySelector('#mapChips .chip').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(cy.x, y); await p.mouse.down(); await p.mouse.move(cy.x, cy.y); await p.mouse.up();
  const s0 = await p.evaluate(() => __map.state());
  await p.mouse.move(200, 420, { steps: 8 }); await p.waitForTimeout(150);
  const s1 = await p.evaluate(() => __map.state());
  ok(target && s0.tx === s1.tx && s0.ty === s1.ty, `map: moving the mouse after an outside release does not pan (dx=${Math.round(s1.tx - s0.tx)}, dy=${Math.round(s1.ty - s0.ty)})`);
  await p.ctx.close();
}
/* ---- earlier problems must stay fixed (explicit pass/fail) ---- */
// N01: onboarding is never skipped; a user who finished it goes splash → home
for (const [name, store, hash, want] of [
  ['new user', {}, '', 'splash,hello'],
  ['old saved city', { 'suhail.city': 'riyadh' }, '', 'splash,hello'],
  ['old #home link', { 'suhail.city': 'riyadh' }, '#home', 'splash,hello'],
  ['finished onboarding', { 'suhail.city': 'riyadh', 'suhail.onb': 'd1fix-1' }, '', 'splash,home']]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage();
  await p.goto(URL); await p.evaluate(s => { localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]); }, store);
  await p.goto('about:blank'); await p.goto(URL + hash);
  const seq = []; for (let i = 0; i < 16 && seq.length < 2; i++) { const v = await p.evaluate(() => document.querySelector('.view.on')?.dataset.view); if (v && seq.at(-1) !== v) seq.push(v); await p.waitForTimeout(400); }
  ok(seq.join() === want, `N01 ${name}: ${seq.join(' → ')}`);
  await c.close();
}
for (const city of ['riyadh', 'jeddah', 'makkah']) {
  const p = await open(city);
  // N04: the search bar moves with the page, frame for frame
  const off = await p.evaluate(async () => { const s = document.querySelector('[data-view=home]>.scroll'), bar = document.getElementById('hsBar'), hero = document.querySelector('.hs-hero'), d = new Set(); let run = true;
    (function f() { if (!run) return; d.add(Math.round(bar.getBoundingClientRect().top - hero.getBoundingClientRect().top)); requestAnimationFrame(f); })();
    for (let i = 0; i < 2; i++) { for (let y = 0; y <= 300; y += 7) { s.scrollTop = y; await new Promise(r => requestAnimationFrame(r)); } for (let y = 300; y >= 0; y -= 11) { s.scrollTop = y; await new Promise(r => requestAnimationFrame(r)); } }
    run = false; s.scrollTop = 0; return [...d]; });
  ok(off.length === 1, `N04 ${city}: search bar offset constant while scrolling (${off.slice(0, 5)})`);
  // N02: no faded photo or card on any screen
  const dim = () => p.evaluate(() => [...document.querySelectorAll('.view.on img')].filter(img => { const r = img.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return false; let el = img, op = 1; while (el && el !== document.body) { op *= +getComputedStyle(el).opacity; el = el.parentElement; } return op < .98; }).map(i => i.getAttribute('src')));
  const faded = [...await dim()];
  for (const h of ['map', 'plan', 'journey']) { await go(p, h); await p.waitForTimeout(500); faded.push(...await dim()); }
  ok(faded.length === 0, `N02 ${city}: no faded photos (home, map rail, plan, journey) ${faded[0] || ''}`);
  // back works from every screen
  await go(p, 'home');
  const view = () => p.evaluate(() => document.querySelector('.view.on').dataset.view);
  const back = async () => { await p.evaluate(() => document.querySelector('.view.on [data-back]').click()); await p.waitForTimeout(600); return view(); };
  await p.evaluate(() => document.querySelector('[data-cat=cafe]').click()); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('[data-view=section] .lca-hit').click()); await p.waitForTimeout(600);
  const b1 = await back(), b2 = await back();
  ok(b1 === 'section' && b2 === 'home', `back ${city}: place → ${b1} → ${b2}`);
  for (const h of ['chat', 'plan', 'journey']) {
    if (h === 'chat') await p.evaluate(() => document.querySelector('#nav [data-go=chat]').click()); else await p.evaluate(h => { location.hash = h; }, h);
    await p.waitForTimeout(600); const from = await view(), to = await back();
    ok(from === h && to !== h, `back ${city}: ${h} → ${to}`); await go(p, 'home');
  }
  ok(p.errs.length === 0, `${city}: no page errors in the sweep ${p.errs[0] || ''}`);
  await p.ctx.close();
}
// visitor popup is fully opaque once shown (readable)
{
  const p = await open('riyadh');
  await p.evaluate(() => { localStorage.removeItem('suhail.who'); __whoPop(); }); await p.waitForTimeout(900);
  ok(await p.evaluate(() => +getComputedStyle(document.querySelector('#whoPop')).opacity === 1), 'visitor popup fully visible');
  const card = await p.evaluate(() => { const rgb = c => (c.match(/[\d.]+/g) || []).map(Number); const el = document.querySelector('#whoPop .r-card'); const bg = rgb(getComputedStyle(el).backgroundColor);
    const lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; return { alpha: bg[3] ?? 1, bg: lum(bg), text: ['h2', 'p', '.r-later'].map(q => lum(rgb(getComputedStyle(el.querySelector(q)).color))) }; });
  ok(card.alpha >= .9 && card.text.every(t => Math.abs(card.bg - t) > 100), `visitor popup text is readable (surface alpha=${card.alpha}, bg=${Math.round(card.bg)}, text=${card.text.map(Math.round)})`);
  await shot(p, 'who-popup'); await p.ctx.close();
}
await b.close();
console.log(`\nD3 QA: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
