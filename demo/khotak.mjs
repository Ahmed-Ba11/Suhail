// D4-B خطاك (WebKit). Server on :8797. Run: node demo/khotak.mjs   SHOTS=dir saves screenshots.
import { webkit } from 'playwright';
import fs from 'fs';
const URL = 'http://127.0.0.1:8797/index.html', SHOTS = process.env.SHOTS;
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(c ? 'ok  :' : 'FAIL:', m); };
const b = await webkit.launch();
async function open(extra = {}, city = 'riyadh', opts = {}) {
  const c = await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, ...opts });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e)));
  await p.goto(URL);
  await p.evaluate(([city, extra]) => { localStorage.clear(); Object.entries({ 'suhail.city': city, 'suhail.who': 'visitor', 'suhail.onb': 'd1fix-1', ...extra }).forEach(([k, v]) => localStorage.setItem(k, v)); }, [city, extra]);
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 20000 });
  await p.waitForTimeout(500); p.ctx = c; return p;
}
const wait = (p, ms = 600) => p.waitForTimeout(ms);
const tap = async (p, s, ms) => { await p.evaluate(s => document.querySelector(s).click(), s); await wait(p, ms); };
const shot = async (p, n) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/kh-${n}.png` }); };
const view = p => p.evaluate(() => document.querySelector('.view.on').dataset.view);
const text = (p, s) => p.evaluate(s => (document.querySelector(s) || {}).innerText || '', s);
const AR = s => +String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

{
  const p = await open();
  await tap(p, '#nav [data-go=khutak]', 900);
  ok(await view(p) === 'khutak', 'the خطاك tab opens the page');
  const t = await text(p, '[data-view=khutak]');
  ok(/كل خطوة لها حكاية/.test(t) && /استرجع رحلتك/.test(t) && /دلّ غيرك/.test(t) && /أماكنك/.test(t) && /اسأل سهيل عن خطاك/.test(t), 'home has trips, recap and share entries, places, ask');
  ok(/تجريبية/.test(t), 'seeded data is labelled as demo');
  ok(!/حبيت/.test(t), 'copy uses «أعجبتني», never «حبيته»');
  const m = await p.evaluate(() => { const trips = __kh.trips(), v = __j.visits(); return { n: trips.length, ended: trips.filter(t => t.ended).length, visits: v.length, spend: trips.find(t => t.ended).spend, manual: v.filter(x => x.city === 'jeddah' && x.spend != null).reduce((a, x) => a + x.spend, 0) }; });
  ok(m.n >= 2 && m.ended >= 1 && m.visits >= 8, `seed: ${m.n} trips, ${m.visits} visits`);
  ok(m.spend === m.manual, `trip total = only recorded amounts (${m.spend})`);
  await shot(p, '1home');
  // دلّني is only a potential outing
  const before = await p.evaluate(() => __j.visits().length);
  await p.evaluate(() => __j.going('riyadh_roka_midtown')); await wait(p);
  await p.evaluate(() => __kh.render()); await wait(p);
  ok(await p.evaluate(() => __j.visits().length) === before && /رحت روكا؟/.test(await text(p, '[data-view=khutak]')), 'دلّني adds no visit; خطاك asks «رحت روكا؟»');
  // filters
  await tap(p, '[data-kf=liked]');
  ok(await p.evaluate(() => { const l = new Set(__j.visits().filter(v => v.mood === 'liked').map(v => v.id)); const c = [...document.querySelectorAll('[data-view=khutak] .kh-pc')]; return c.length > 0 && c.every(e => l.has(e.dataset.kp)); }), '«أعجبتك» shows only liked places');
  await tap(p, '[data-kf=all]');
  // focused card + edit
  await tap(p, '[data-view=khutak] .kh-pc', 700);
  ok(await p.evaluate(() => { const d = document.querySelector('.kh-focus.on [role=dialog]'); return !!d && d.contains(document.activeElement); }), 'card opens as a dialog and takes focus');
  await shot(p, '2card');
  await tap(p, '.kh-focus [data-ke=edit]');
  await p.fill('.kh-focus input[name=spend]', '٨٥'); await p.fill('.kh-focus textarea[name=note]', 'الجلسة <b>الخارجية</b> أحلى');
  await tap(p, '.kh-focus [data-ke=mood][data-w=liked]', 200); await tap(p, '.kh-focus [data-ke=save]');
  const f = await text(p, '.kh-focus');
  ok(/٨٥/.test(f) && f.includes('<b>الخارجية</b>'), 'edit saves spend and note, and the note is shown as text, not markup');
  await tap(p, '.kh-focus [data-ke=close]', 600);
  ok(await p.evaluate(() => !document.querySelector('.kh-focus.on')), 'card closes');
  await tap(p, '[data-view=khutak] [data-kend^=riyadh]');
  ok(/خلصت زيارتك للرياض؟/.test(await text(p, '[data-view=khutak]')), 'the end question reads «للرياض»');
  await tap(p, '[data-view=khutak] [data-kend-no]');
  // trip page
  await tap(p, '[data-view=khutak] [data-ktrip][data-ended="1"]', 800);
  ok(await view(p) === 'trip', 'a completed trip opens its page');
  const top = await p.evaluate(() => document.querySelector('[data-view=trip] [data-krecap]').getBoundingClientRect().bottom);
  ok(top < 760, `recap entry is visible without scrolling (${Math.round(top)}px)`);
  ok(/اليوم الأول/.test(await text(p, '[data-view=trip]')), 'visits are grouped by day');
  await shot(p, '3trip');
  await tap(p, '[data-view=trip] [data-back]');
  ok(await view(p) === 'khutak', 'back returns to خطاك');
  // recap
  await tap(p, '[data-view=khutak] [data-krecap]', 900);
  ok(await p.evaluate(() => !!document.querySelector('.rc.on')), 'recap opens from خطاك directly');
  const stars = await p.evaluate(() => ({ n: document.querySelectorAll('.rc-star').length, src: document.querySelector('.rc-star img').getAttribute('src'), v: __kh.trips().find(t => t.ended).visits.length }));
  ok(stars.n === stars.v && /suhail-star/.test(stars.src), `one real Suhail star per confirmed visit (${stars.n}/${stars.v})`);
  const seen = [];
  for (let i = 0; i < 14; i++) {
    const s = await p.evaluate(() => { const r = document.querySelector('.rc'), s = r.querySelector('.rc-scene.on'); return { k: s.dataset.k, t: s.innerText.trim(), last: r.dataset.last === '1' }; });
    seen.push(s); await shot(p, '4recap-' + i);
    if (s.last) break; await tap(p, '.rc [data-rc=next]', 1100);
  }
  ok(seen.every(s => s.t.length > 3), 'no empty scene: ' + seen.map(s => s.k).join(' → '));
  ok(seen.at(-1).t.replace(/\s/g, '').includes('انتهتالرحلة،وبقيتخطاك') && /دلّ غيرك/.test(seen.at(-1).t), 'the ending offers «دلّ غيرك»');
  await tap(p, '.rc [data-rc=prev]'); ok(await p.evaluate(() => document.querySelector('.rc').dataset.last !== '1'), 'previous works');
  await tap(p, '.rc [data-rc=close]');
  ok(await view(p) === 'khutak' && await p.evaluate(() => !document.querySelector('.rc.on')), 'close returns to where it was opened');
  // guide
  await tap(p, '[data-view=khutak] [data-kguide^=jeddah]', 1500);
  const g = await p.evaluate(() => ({ on: !!document.querySelector('.gd.on'), pages: document.querySelectorAll('.gd canvas').length, spend: document.querySelector('.gd [name=spend]').checked, mood: document.querySelector('.gd [name=mood]').checked, words: __guide.words().join(' ') }));
  ok(g.on && g.pages >= 2, `guide opens with a page preview (${g.pages} pages)`);
  ok(!g.spend && !g.mood && !/ر\.س|أعجبتني/.test(g.words), 'spend and impressions are private by default');
  ok(/دليلك لجـ?دة، من تجربتي/.test(g.words), 'the approved title: ' + g.words.slice(0, 40));
  await shot(p, '5guide');
  await p.evaluate(() => document.querySelector('.gd [name=spend]').click()); await wait(p, 1200);
  ok(/ر\.س/.test(await p.evaluate(() => __guide.words().join(' '))), 'turning spend on redraws the pages');
  const pdf = await p.evaluate(async () => { const b = await __guide.pdf(); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return { type: b.type, b64: btoa(s), pages: document.querySelectorAll('.gd canvas').length, first: document.querySelector('.gd canvas').toDataURL('image/jpeg', .92).split(',')[1] }; });
  const buf = Buffer.from(pdf.b64, 'base64'), raw = buf.toString('latin1');
  ok(pdf.type === 'application/pdf' && raw.startsWith('%PDF-1.') && raw.trimEnd().endsWith('%%EOF'), `a real PDF file (${Math.round(buf.length / 1024)}KB)`);
  ok((raw.match(/\/Type \/Page\b/g) || []).length === pdf.pages, 'PDF page count = preview page count');
  ok(buf.includes(Buffer.from(pdf.first, 'base64')), 'the PDF carries the exact preview pixels');
  ok(/\/URI \(https:\/\//.test(raw), 'map links are clickable in the PDF');
  const xr = +raw.match(/startxref\s+(\d+)/)[1]; ok(raw.slice(xr, xr + 4) === 'xref', 'xref offset is valid');
  if (SHOTS) fs.writeFileSync(`${SHOTS}/kh-guide.pdf`, buf);
  await p.evaluate(() => document.querySelectorAll('.gd [data-gp]:checked').forEach(c => c.click())); await wait(p, 600);
  ok(await p.evaluate(() => document.querySelector('.gd [data-gd=save]').disabled) && /اختر مكان/.test(await text(p, '.gd')), 'no place selected: export is off and says why');
  await tap(p, '.gd [data-gd=close]');
  // ask
  await p.fill('[data-view=khutak] .kh-ask input', 'كم صرفت في جدة؟'); await p.keyboard.press('Enter'); await wait(p, 900);
  const a = await text(p, '[data-view=khutak] .kh-answer');
  ok(AR((a.match(/[٠-٩]+(?= ر\.س)/) || ['x'])[0]) === m.spend, `«كم صرفت في جدة؟» = recorded total ${m.spend} («${a.slice(0, 60)}»)`);
  await p.fill('[data-view=khutak] .kh-ask input', 'وش الأماكن اللي أعجبتني؟'); await p.keyboard.press('Enter'); await wait(p, 900);
  ok(/أعجبتك/.test(await text(p, '[data-view=khutak] .kh-answer')), 'liked places answer');
  ok(await p.evaluate(() => /خطاه|زياراته المؤكدة/.test(__brain.BR && __kh.facts())), 'the brain receives the computed facts');
  // clear demo data
  await tap(p, '[data-kclear]'); await tap(p, '[data-kclear-yes]');
  ok(await p.evaluate(() => !__j.visits().some(v => v.demo)) , 'demo data can be removed');
  ok(!p.errs.length, 'no page errors ' + (p.errs[0] || ''));
  await p.ctx.close();
}
/* edge: one real visit, no amount, no impression; corrupted storage; resident; reduced motion */
{
  const one = JSON.stringify([{ vid: 'a', id: 'riyadh_roka_midtown', city: 'riyadh', at: new Date(Date.now() - 9 * 864e5).toISOString(), mood: null, spend: null }]);
  const p = await open({ 'suhail.visits': one, 'suhail.khseed': '1' }, 'riyadh', { reducedMotion: 'reduce' });
  await tap(p, '#nav [data-go=khutak]', 900);
  const t = await text(p, '[data-view=khutak]');
  ok(!/ر\.س/.test(t) && /زيارة وحدة/.test(t), 'one visit without amount: no zero total');
  await tap(p, '[data-view=khutak] [data-krecap]', 900);
  const ks = [];
  for (let i = 0; i < 10; i++) { const s = await p.evaluate(() => ({ k: document.querySelector('.rc-scene.on').dataset.k, last: document.querySelector('.rc').dataset.last === '1' })); ks.push(s.k); if (s.last) break; await tap(p, '.rc [data-rc=next]', 300); }
  ok(!ks.includes('spend') && !ks.includes('liked'), 'recap skips spend and liked scenes with no data: ' + ks.join(','));
  await p.ctx.close();
  const q = await open({ 'suhail.visits': '{bad', 'suhail.khseed': '1', 'suhail.who': 'local' });
  await tap(q, '#nav [data-go=khutak]', 900);
  ok(/ما عندك زيارات/.test(await text(q, '[data-view=khutak]')) && !q.errs.length, 'broken storage: clean empty state');
  await q.ctx.close();
  const r = await open({ 'suhail.who': 'local' }); await tap(r, '#nav [data-go=khutak]', 900);
  ok(/طلعاتك/.test(await text(r, '[data-view=khutak]')), 'a resident sees «طلعاتك», not trips');
  await r.ctx.close();
}
/* code-review findings */
{
  const day = 864e5, iso = ago => new Date(Date.now() - ago * day).toISOString();
  const mine = [{ vid: 'm1', id: 'riyadh_roka_midtown', city: 'riyadh', at: iso(1), mood: null, spend: 10.1 }, { vid: 'm2', id: 'riyadh_bateel_kafd', city: 'riyadh', at: iso(0.5), mood: null, spend: 20.2 }];
  const p = await open({ 'suhail.visits': JSON.stringify(mine), 'suhail.khEnded': '{}', 'suhail.jour.riyadh': JSON.stringify({ ids: ['riyadh_roka_midtown'], st: { riyadh_roka_midtown: { s: 'visited', vid: 'm1' } } }) });
  await tap(p, '#nav [data-go=khutak]', 900);
  ok(!p.errs.length, 'a stored value of the wrong type does not break خطاك');
  const t = await p.evaluate(() => __kh.trips().map(t => ({ demo: t.demo, mine: t.visits.filter(v => !v.demo).length, all: t.visits.length, spend: t.spend })));
  const own = t.find(x => x.mine);
  ok(own.mine === own.all && t.some(x => x.demo), 'demo visits never join the user’s own trip');
  ok(own.spend === 30.3, `decimal amounts add up cleanly (${own.spend})`);
  const a = await p.evaluate(() => __kh.answer('كم صرفت؟').text);
  ok(/٣٠[.٫]٣/.test(a), 'questions count only the user’s own visits once they have some: ' + a);
  ok(await p.evaluate(() => /تجريبي/.test(__kh.facts())), 'the facts sent to the brain mark demo rows');
  // end the trip, then go again: the new visit starts a new trip
  await tap(p, '[data-view=khutak] [data-kend="riyadh:m1"]'); await tap(p, '[data-view=khutak] [data-kend-yes]');
  const two = await p.evaluate(() => { const v = JSON.parse(localStorage.getItem('suhail.visits')); v.push({ vid: 'm3', id: 'riyadh_visit_turaif', city: 'riyadh', at: new Date().toISOString(), mood: null, spend: null }); localStorage.setItem('suhail.visits', JSON.stringify(v)); return __kh.trips().filter(t => !t.demo).map(t => [t.visits.length, t.ended]); });
  ok(JSON.stringify(two) === '[[1,false],[2,true]]', 'a visit after «انتهت» starts a new trip: ' + JSON.stringify(two));
  // delete the first visit of the open trip
  await tap(p, '[data-view=khutak] [data-ktrip="riyadh:m1"]', 700);
  await tap(p, '[data-view=trip] .kh-pc[data-kv=m1]', 600);
  await tap(p, '.kh-focus [data-ke=edit]'); await tap(p, '.kh-focus [data-ke=del]'); await tap(p, '.kh-focus [data-ke=del]', 700);
  const after = await p.evaluate(() => ({ view: document.querySelector('.view.on').dataset.view, back: !!document.querySelector('[data-view=trip] [data-back]'), cards: document.querySelectorAll('[data-view=trip] .kh-pc').length, ended: __kh.trips().find(t => !t.demo && t.visits.some(v => v.vid === 'm2')).ended }));
  ok(after.view === 'trip' && after.back && after.cards === 1 && after.ended, 'deleting a trip’s first visit keeps the page and its «انتهت» mark: ' + JSON.stringify(after));
  const j = await p.evaluate(() => { const id = __kh.visits().find(v => v.demo && v.city === 'riyadh').id; const vid = __j.confirm(id); const was = __j.status(id); localStorage.setItem('suhail.visits', JSON.stringify(JSON.parse(localStorage.getItem('suhail.visits')).filter(v => v.vid !== vid))); __j.reload(); return [was, __j.status(id)]; });
  ok(j[0] === 'visited' && j[1] !== 'visited', 'a deleted visit no longer counts as visited in the journey: ' + j.join(' → '));
  await tap(p, '[data-view=trip] .kh-pc[data-kv=m2]', 600);
  await tap(p, '.kh-focus [data-ke=edit]'); await tap(p, '.kh-focus [data-ke=del]'); await tap(p, '.kh-focus [data-ke=del]', 700);
  ok(await view(p) === 'khutak', 'deleting a trip’s last visit returns to خطاك');
  // Escape closes the overlay only
  await tap(p, '[data-view=khutak] [data-ktrip][data-ended="1"]', 700);
  await tap(p, '[data-view=trip] [data-krecap]', 700); await p.keyboard.press('Escape'); await wait(p);
  ok(await view(p) === 'trip', 'Escape in the recap stays on the trip');
  await tap(p, '[data-view=trip] [data-kguide]', 900); await p.keyboard.press('Escape'); await wait(p);
  ok(await view(p) === 'trip', 'Escape in the guide stays on the trip');
  ok(!p.errs.length, 'no page errors ' + (p.errs[0] || ''));
  await p.ctx.close();
}
{
  const p = await open({ 'suhail.who': 'local' });
  await tap(p, '#nav [data-go=khutak]', 900);
  await tap(p, '[data-view=khutak] [data-krecap]', 900);
  let all = '';
  for (let i = 0; i < 14; i++) { const s = await p.evaluate(() => ({ t: document.querySelector('.rc-scene.on').innerText, last: document.querySelector('.rc').dataset.last === '1' })); all += s.t; if (s.last) break; await tap(p, '.rc [data-rc=next]', 250); }
  ok(!/رحلتك|الرحلة/.test(all) && /طلعاتك/.test(all), 'a resident’s recap talks about outings, not a trip');
  await p.ctx.close();
}
/* slow first load: options changed while the first pages are still being drawn */
{
  const p = await open();
  await tap(p, '#nav [data-go=khutak]', 900);
  await p.evaluate(() => { const I = window.Image; window.Image = function () { const i = new I(); let h; Object.defineProperty(i, 'onload', { set: f => { h = f; }, get: () => h }); i.addEventListener('load', () => setTimeout(() => h && h(), 700)); return i; }; });
  await p.evaluate(async () => { const nap = () => new Promise(r => setTimeout(r, 200)); __guide.open(__kh.trips().find(t => t.ended)); const s = document.querySelector('.gd [name=spend]'); await nap(); s.click(); await nap(); s.click(); });
  await p.waitForFunction(() => !document.querySelector('.gd [data-gd=save]').disabled, null, { timeout: 40000 }); await wait(p, 3000);
  const words = await p.evaluate(() => __guide.words());
  const titles = words.filter(w => w === 'من تجربتي').length;
  ok(titles === 1 && !words.some(w => /ر\.س/.test(w)), `toggling during the first draw leaves one clean render (covers ${titles}, hidden amounts stay hidden)`);
  await p.ctx.close();
}
console.log(`\nkhotak: ${pass} passed, ${fail} failed`);
await b.close(); process.exit(fail ? 1 : 0);
