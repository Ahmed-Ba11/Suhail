// D4 Phase A regressions (owner's real-phone bugs). Server on :8797. Run: node demo/d4_fixes.mjs
import { webkit, chromium } from 'playwright';
const URL = 'http://127.0.0.1:8797/index.html';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(c ? 'ok  :' : 'FAIL:', m); };
async function open(b, city = 'riyadh', extra = {}, h = 720) {
  const c = await b.newContext({ viewport: { width: 390, height: h }, hasTouch: true, isMobile: true });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e)));
  await p.goto(URL);
  await p.evaluate(([city, extra]) => { localStorage.clear(); Object.entries({ 'suhail.city': city, 'suhail.who': 'visitor', 'suhail.onb': 'd1fix-1', ...extra }).forEach(([k, v]) => localStorage.setItem(k, v)); }, [city, extra]);
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 20000 });
  await p.waitForTimeout(600); p.ctx = c; return p;
}
const view = p => p.evaluate(() => document.querySelector('.view.on').dataset.view);
const wait = (p, ms = 600) => p.waitForTimeout(ms);
const tap = async (p, sel) => { await p.evaluate(s => document.querySelector(s).click(), sel); await wait(p); };
const homeState = p => p.evaluate(() => document.querySelector('[data-view=home]').className.match(/hs-\w+/)[0]);
const back = async p => { await p.evaluate(() => { const v = document.querySelector('.view.on'); (v.classList.contains('hs-results') ? v.querySelector('[data-hs=home]') : v.querySelector('[data-back]')).click(); }); await wait(p); };

const wk = await webkit.launch(), cr = await chromium.launch();

/* A1: home scrolls. WebKit has no synthetic touch drag in Playwright, so geometry is checked there and a real touch gesture runs in Chromium (CDP). */
for (const [name, b] of [['webkit', wk], ['chromium', cr]]) {
  const p = await open(b);
  const g = await p.evaluate(() => { const s = document.querySelector('[data-view=home]>.scroll'); return { sh: s.scrollHeight, ch: s.clientHeight, h: innerHeight }; });
  ok(g.ch <= g.h && g.sh > g.ch + 200, `A1 ${name}: the home scroller is screen-sized and has somewhere to go (${g.ch}/${g.sh})`);
  if (name === 'chromium') {
    const cdp = await p.ctx.newCDPSession(p);
    for (const [x, y, w] of [[195, 520, 'cards'], [195, 220, 'hero'], [195, 345, 'search bar']]) {
      await p.evaluate(() => { document.querySelector('[data-view=home]>.scroll').scrollTop = 0; });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let i = 1; i <= 15; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: Math.max(1, y - i * 20) }] }); await p.waitForTimeout(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(p);
      const t = await p.evaluate(() => document.querySelector('[data-view=home]>.scroll').scrollTop);
      ok(t > 150, `A1 touch drag from the ${w} scrolls home (scrollTop ${Math.round(t)})`);
    }
    ok(await homeState(p) === 'hs-home', 'A1: scrolling over the bar does not open search');
  }
  await p.ctx.close();
}

/* A3 + A4: map controls */
{
  const p = await open(wk); await p.evaluate(() => __brain.go('map')); await wait(p, 900);
  const r = await p.evaluate(() => { const [a, b] = document.querySelectorAll('.mp-b'), re = document.querySelector('.mp-re'); const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); return { dx: Math.abs(A.x - B.x), dy: B.y - A.y, plus: a.textContent.trim(), label: re.textContent.trim(), aria: re.getAttribute('aria-label') }; });
  ok(r.plus === '+' && r.dx < 2 && r.dy >= 44, `A3: zoom buttons stacked, + above − (dx ${r.dx}, dy ${r.dy})`);
  ok(r.label === 'وسّط الخريطة' && /الأماكن/.test(r.aria), `A4: recentre button says what it does («${r.label}» / «${r.aria}»)`);
  await p.ctx.close();
}

/* A5: no empty strip reserved for a status bar that is not there, and no double header */
{
  const p = await open(wk, 'riyadh', { 'suhail.saved': '["riyadh_roka_midtown"]' });
  const top = sel => p.evaluate(s => Math.round([...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().height).getBoundingClientRect().top), sel);
  for (const [v, sel] of [['profile', '[data-view=profile] h1'], ['journey', '[data-view=journey] [data-back]'], ['plan', '[data-view=plan] [data-back]'], ['chat', '[data-view=chat] .ag-head'], ['map', '[data-view=map] .ask'], ['khutak', '[data-view=khutak] h1']]) {
    await p.evaluate(v => __brain.go(v), v); await wait(p);
    const t = await top(sel); ok(t >= 8 && t <= 28, `A5 ${v}: header starts at the top (${t}px)`);
  }
  await p.evaluate(() => __brain.go('home')); await tap(p, '[data-cat=cafe]');
  ok(await top('[data-view=section] [data-back]') <= 28, 'A5 list: header at the top');
  await tap(p, '[data-view=section] [data-place]');
  ok(await top('#placeTop [data-back]') <= 28, 'A5 place: back button at the top');
  await p.evaluate(() => __brain.go('profile')); await tap(p, '#pfSaved');
  const dh = await p.evaluate(() => { const bar = document.querySelector('#hsBar'), s = getComputedStyle(bar); return { bar: s.visibility !== 'hidden' && +s.opacity > 0, head: document.querySelector('.hs-rhead').innerText.replace(/\s+/g, ' ').trim(), top: Math.round(document.querySelector('.hs-rhead').getBoundingClientRect().top) }; });
  ok(!dh.bar && !/طلبك|تعديل/.test(dh.head) && /محفوظاتي/.test(dh.head) && dh.top <= 16, `A5 saved list: one header only («${dh.head}», bar=${dh.bar}, top ${dh.top})`);
  await p.ctx.close();
}

/* A5 (owner screenshot): nothing shows above or behind the chat header while the log scrolls */
{
  const p = await open(wk); await p.evaluate(() => __brain.go('chat')); await wait(p);
  const c = await p.evaluate(() => { const v = document.querySelector('[data-view=chat]'), a = getComputedStyle(v, '::after'), h = v.querySelector('.ag-head'); return { h: parseFloat(a.height) || 0, content: a.content, z: +a.zIndex, hz: +getComputedStyle(h).zIndex, bottom: h.getBoundingClientRect().bottom }; });
  ok(c.content !== 'none' && c.h >= c.bottom + 8 && c.z < c.hz, `A5 chat: an opaque cover sits under the header and above the messages (${c.h}px vs header bottom ${c.bottom})`);
  await p.ctx.close();
}

/* A6: back always returns to the previous screen */
{
  const p = await open(wk, 'riyadh', { 'suhail.saved': '["riyadh_roka_midtown"]', 'suhail.mish.riyadh': '["riyadh_roka_midtown"]' });
  await tap(p, '#nav [data-go=profile]'); await tap(p, '#pfSaved'); await back(p);
  ok(await view(p) === 'profile', `A6: settings → saved → back = settings (${await view(p)})`);
  await tap(p, '#pfSaved'); await tap(p, '.hs-card'); ok(await view(p) === 'place', 'A6: saved card opens the place');
  await back(p); ok(await view(p) === 'home' && await homeState(p) === 'hs-results', 'A6: place → back = saved list');
  await back(p); ok(await view(p) === 'profile', `A6: then back = settings (${await view(p)})`);
  await tap(p, '#nav [data-go=home]'); ok(await view(p) === 'home' && await homeState(p) === 'hs-home', 'A6: home tab is the plain home afterwards');
  // home → list → place
  await tap(p, '[data-cat=cafe]'); await tap(p, '[data-view=section] [data-place]'); await back(p); ok(await view(p) === 'section', 'A6: place → list'); await back(p); ok(await view(p) === 'home', 'A6: list → home');
  // home scroll is kept
  await p.evaluate(() => { document.querySelector('[data-view=home]>.scroll').scrollTop = 600; }); await tap(p, '[data-view=home] .hc [data-place]'); await back(p);
  const st = await p.evaluate(() => document.querySelector('[data-view=home]>.scroll').scrollTop); ok(Math.abs(st - 600) < 40, `A6: back to home keeps the scroll position (${st})`);
  // map → place → map → home
  await p.evaluate(() => { document.querySelector('[data-view=home]>.scroll').scrollTop = 0; }); await tap(p, '#nav [data-go=map]'); await tap(p, '#mapRail .rcard'); await back(p); ok(await view(p) === 'map', 'A6: place → map');
  // profile → chat → profile
  await tap(p, '#nav [data-go=profile]'); await p.evaluate(() => __brain.go('chat')); await wait(p); await back(p); ok(await view(p) === 'profile', 'A6: chat → previous');
  // home → journey → place → journey → home; journey → map → journey
  await tap(p, '#nav [data-go=home]'); await p.evaluate(() => __brain.go('journey')); await wait(p);
  await tap(p, '[data-view=journey] [data-place]'); await back(p); ok(await view(p) === 'journey', 'A6: place → journey'); await back(p); ok(await view(p) === 'home', 'A6: journey → home');
  // city list, then plan from chat
  await p.evaluate(() => __brain.go('chat')); await wait(p); await p.evaluate(() => __brain.go('plan')); await wait(p); await back(p); ok(await view(p) === 'chat', 'A6: plan → chat'); await back(p); ok(await view(p) === 'home', 'A6: chat → home');
  ok(!p.errs.length, 'A6: no page errors ' + p.errs[0]);
  await p.ctx.close();
}

/* A2: intent filtering and follow-ups, mock path (home bar + chat) */
const homeAsk = async (p, t) => { await p.evaluate(t => { const ta = document.querySelector('#hsTa'); if (!document.querySelector('[data-view=home]').classList.contains('hs-results')) ta.focus(); ta.value = t; ta.dispatchEvent(new Event('input')); ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }, t); await p.waitForTimeout(1900);
  return p.evaluate(() => ({ ids: [...document.querySelectorAll('.hs-card')].map(e => e.dataset.v), say: (document.querySelector('.hs-rbody .hs-say, .hs-rbody .hs-state p') || {}).textContent || '' })); };
{
  const p = await open(wk);
  const a = await homeAsk(p, 'ابغا عشا ايطالي');
  ok(a.ids.join() === 'riyadh_ilbaretto_kafd', `A2: «عشا ايطالي» = Il Baretto only (${a.ids}) «${a.say}»`);
  const n = await homeAsk(p, 'ابغا الاقرب');
  ok(n.ids.join() === 'riyadh_ilbaretto_kafd', `A2: «الأقرب» keeps Italian dinner (${n.ids}) «${n.say}»`);
  const c = await homeAsk(p, 'برقر');
  ok(c.ids.join() === 'riyadh_blacktap_kafd', `A2: «برقر» switches cuisine (${c.ids})`);
  await tap(p, '[data-hs=home]');
  await homeAsk(p, 'ابغا عشا'); const d = await homeAsk(p, 'الأقرب');
  ok(d.ids.length === 3 && d.ids.every(k => /roka|blacktap|najdvillage|lpm|baretto/.test(k)) && d.ids[0] === 'riyadh_roka_midtown', `A2: «عشا» then «الأقرب» = nearest restaurants, no cafe (${d.ids})`);
  await p.ctx.close();
  const m = await open(wk, 'makkah');
  const z = await homeAsk(m, 'ابغا عشا ايطالي');
  ok(/ما عندي .*إيطالي/.test(z.say) && /بديل|مو إيطالي/.test(z.say) && z.ids.length > 0, `A2: Makkah has no Italian: says so and labels the alternative «${z.say}»`);
  await m.ctx.close();
}

/* A2: real path (a stand-in for claude.use that calls the real tools the way the model did on the phone) */
{
  const p = await open(wk);
  const r = await p.evaluate(async () => {
    const calls = [];
    const fake = async (turns, o) => { const tool = o.tools.find(t => t.name === 'search_places'); const last = turns[turns.length - 1].content;
      const args = /اقرب|الأقرب|الاقرب/.test(last) ? {} : { cuisine: 'Italian', open_late: true, max_spend: 200 };
      const out = tool.execute(args); calls.push({ lead: turns[0].content, out });
      return { text: /اقرب|الاقرب/.test(last) ? 'أقرب شي لك كافيه بتيل.' : (out.count ? 'أرشح لك ' + out.results[0]['الاسم'] : 'ما عندي نتيجة، جرّب القرية النجدية') }; };
    __brain.setSample(fake);
    const a = await __brain.ask({ surface: 'home', text: 'ابغا عشا ايطالي' });
    const b = await __brain.ask({ surface: 'home', text: 'ابغا الاقرب' });
    return { a: a.ids, at: a.text, b: b.ids, first: calls[0].out.count, second: calls[1].out.results.map(x => x.id), lead: /طلبه الحالي.*إيطالي/s.test(calls[1].lead) };
  });
  ok(r.first === 1 && r.a.join() === 'riyadh_ilbaretto_kafd', `A2 live: over-constrained tool call still finds Il Baretto (${r.first}, ${r.a})`);
  ok(r.second.join() === 'riyadh_ilbaretto_kafd' && r.b.join() === 'riyadh_ilbaretto_kafd', `A2 live: «الأقرب» keeps the intent, cards never show the cafe (${r.second} / ${r.b})`);
  ok(r.lead, 'A2 live: the model is told the running request');
  await p.ctx.close();
}

/* owner screenshot (second pass): no empty-data chips, nothing of the conversation shows above the header, and the time-of-day chip */
{
  const p = await open(wk, 'riyadh', {}, 700);
  await tap(p, '#nav [data-go=chat]');
  const cap = await p.evaluate(() => { const c = document.querySelector('.sugg-cap'), i = c.querySelector('svg'); return { h: c.getBoundingClientRect().height, i: i.getBoundingClientRect().width, glyph: i.querySelector('use').getAttribute('href'), hour: new Date().getHours() }; });
  ok(cap.h >= 32 && cap.i >= 20, `time chip is a real chip with a 20px icon (${Math.round(cap.h)}px / ${Math.round(cap.i)}px)`);
  ok(cap.glyph === (cap.hour >= 5 && cap.hour < 18 ? '#i-sun' : '#i-moon'), `icon follows the time of day (${cap.glyph} at ${cap.hour}:00)`);
  for (const q of ['معلم يستاهل الزيارة', 'ابغا قهوة']) { await p.evaluate(q => { document.querySelector('#agQ').value = q; document.querySelector('#agForm').requestSubmit(); }, q); await wait(p, 1100); }
  const noise = await p.evaluate(() => (document.querySelector('#chatLog').innerText.match(/السعر غير متوفر|الدوام غير مؤكد|بدون سعر مؤكد/g) || []).length);
  ok(noise === 0, `chat cards hide missing fields instead of «غير متوفر» chips (${noise})`);
  await p.addStyleTag({ content: '[data-view=chat]::after{pointer-events:auto!important}' }); /* so hit-testing sees what the eye sees */
  const over = await p.evaluate(async () => { const s = document.querySelector('#chatScroll'), head = document.querySelector('[data-view=chat] .ag-head').getBoundingClientRect(); let bad = 0;
    for (const f of [0, .25, .5, .75, 1]) { s.scrollTop = (s.scrollHeight - s.clientHeight) * f; await new Promise(r => setTimeout(r, 80));
      for (let y = 4; y < head.bottom; y += 8) for (const x of [40, 120, 195, 270, 350]) { const e = document.elementFromPoint(x, y); if (e && e.closest('#chatLog')) bad++; } }
    s.scrollTop = 0; await new Promise(r => setTimeout(r, 80));
    return { bad, first: document.querySelector('#chatLog').firstElementChild.getBoundingClientRect().top, bottom: head.bottom, cover: getComputedStyle(document.querySelector('[data-view=chat]'), '::after').height }; });
  ok(over.bad === 0 && over.first >= over.bottom, `nothing of the conversation is on top of or above the header (${over.bad}), first message starts below it (${Math.round(over.first)} ≥ ${Math.round(over.bottom)})`);
  if (process.env.SHOTS) { await p.evaluate(() => { document.querySelector('#chatScroll').scrollTop = 120; }); await wait(p, 300); await p.screenshot({ path: process.env.SHOTS + '/chat-head.png' }); await p.evaluate(() => { document.querySelector('#chatScroll').scrollTop = 0; }); }
  await p.ctx.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
await wk.close(); await cr.close(); process.exit(fail ? 1 : 0);
