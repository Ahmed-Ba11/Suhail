// The brain judges actually meet (no Claude), and how we decide that Claude is unavailable. Server on :8797. Run: node demo/d4_local.mjs
import { webkit } from 'playwright';
const URL = 'http://127.0.0.1:8797/index.html';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(c ? 'ok  :' : 'FAIL:', m); };
const b = await webkit.launch();
async function open(city = 'riyadh', stub) {
  const c = await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
  if (stub) await c.addInitScript(stub);
  const p = await c.newPage(); p.errs = []; p.logs = []; p.on('pageerror', e => p.errs.push(String(e))); p.on('console', m => p.logs.push(m.text()));
  await p.goto(URL);
  await p.evaluate(city => { localStorage.clear(); Object.entries({ 'suhail.city': city, 'suhail.who': 'visitor', 'suhail.onb': 'd1fix-1' }).forEach(([k, v]) => localStorage.setItem(k, v)); }, city);
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 30000 });
  p.ctx = c; return p;
}
/* ask in chat and return the new reply */
async function ask(p, q) {
  const n = await p.evaluate(() => { __brain.go('chat'); return document.querySelectorAll('#chatLog .ag-say').length; });
  await p.waitForTimeout(150);
  await p.evaluate(q => { const i = document.querySelector('#agQ'); i.value = q; document.querySelector('#agForm').requestSubmit(); }, q);
  await p.waitForFunction(n => document.querySelectorAll('#chatLog .ag-say').length > n, n, { timeout: 15000 });
  await p.waitForTimeout(150);
  return p.evaluate(() => { const last = [...document.querySelectorAll('#chatLog .ag-say')].pop(), box = last.parentElement;
    const ids = [...box.querySelectorAll('button.ag-card,button.ag-alt')].map(e => e.dataset.open).filter(Boolean);
    return { t: last.innerText.trim(), all: box.innerText, ids: [...new Set(ids)] }; });
}
const kn = p => p.evaluate(() => Object.fromEntries(__brain.knowledge().map(x => [x.id, __brain.rec(x.id, true)])));

/* ---------- conversation ---------- */
{
  const p = await open(); const K = await kn(p);
  const food = id => K[id]?.النوع === 'مطعم', cafe = id => K[id]?.النوع === 'كافيه';
  let r = await ask(p, 'السلام عليكم');
  ok(/وعليكم السلام/.test(r.t) && !r.ids.length, 'greeting is answered like a person: ' + r.t.slice(0, 60));
  r = await ask(p, 'مين أنت؟'); ok(/سهيل/.test(r.t) && !r.ids.length, 'says who it is');
  r = await ask(p, 'ابغا قهوة في مكان هادي');
  ok(r.ids.length && r.ids.every(cafe) && (/هدو|هاد/.test(K[r.ids[0]].يمدحون || '') || /ما عندي/.test(r.t)), 'quiet café: ' + r.ids.join());
  r = await ask(p, 'ابغا حلا'); ok(r.ids.length && r.ids.every(id => cafe(id) || food(id)) && /حلا|حلو|كيك|مخبوز/.test(JSON.stringify(K[r.ids[0]])), 'dessert: ' + r.ids.join());
  r = await ask(p, 'ابغا عشا ايطالي'); const first = r.ids.slice();
  ok(first.length && /إيطالي|بيتزا/.test(K[first[0]].المطبخ_أو_الطابع), 'italian dinner');
  r = await ask(p, 'متى يقفل الأول؟'); ok(r.t.includes(K[first[0]].الاسم) && /دوام/.test(r.t), 'follow-up question about the first: ' + r.t.slice(0, 80));
  r = await ask(p, 'بكم الأول'); ok(r.t.includes(K[first[0]].الاسم) && /ر\.س|ما عندي/.test(r.t), 'price question: ' + r.t.slice(0, 80));
  r = await ask(p, 'ضيف الأول لمشواري'); ok(await p.evaluate(id => __brain.MISH.ids.includes(id), first[0]) && r.t.includes(K[first[0]].الاسم), 'adds it to the mishwar');
  r = await ask(p, 'احفظه'); ok(await p.evaluate(id => JSON.parse(localStorage.getItem('suhail.saved') || '[]').includes(id), first[0]), '«احفظه» saves the same place');
  r = await ask(p, 'غيرها'); ok(!r.ids.some(id => first.includes(id)) && (r.ids.length > 0 || /ما عندي غير/.test(r.t)), 'asks for others: nothing repeated (' + (r.ids.join() || r.t.slice(0, 60)) + ')');
  r = await ask(p, 'ابغا مطعم مو ايطالي'); ok(r.ids.length && r.ids.every(id => food(id) && !/إيطالي|بيتزا/.test(K[id].المطبخ_أو_الطابع || '')), 'negation is respected: ' + r.ids.join());
  r = await ask(p, 'ما ادري وش ابغا'); ok(r.ids.length > 0 && /الحين|هالوقت|الصبح|الظهر|العصر|الليل/.test(r.t), 'undecided: suggests for this time of day: ' + r.t.slice(0, 70));
  r = await ask(p, 'ابغا كوفي في جدة'); ok(!r.ids.length && /الرياض/.test(r.t) && /غيّر المدينة/.test(r.t), 'another city: says how to switch');
  r = await ask(p, 'كيف الطقس؟'); ok(!r.ids.length && /ما عندي/.test(r.t), 'out of scope is honest');
  r = await ask(p, 'يعطيك العافية'); ok(/العافية|العفو/.test(r.t), 'thanks');
  const log = await p.evaluate(() => document.querySelector('#chatLog').innerText);
  ok(!/تجريبي/.test(log) && (log.match(/من بيانات المدينة المحفوظة/g) || []).length === 1, 'one quiet source line for the whole conversation, no «وضع تجريبي»');
  r = await ask(p, 'افتح الأول');
  ok(!p.errs.length, 'no page errors ' + (p.errs[0] || ''));
  await p.ctx.close();
}
/* ---------- availability ---------- */
const stubSample = `window.__calls=[];const s=async(t,o)=>{__calls.push({tools:!!(o&&o.tools)});return{text:'رد من Claude'}};`;
{ // use() answers late and limits() fails: the first ask still reaches sample(), which is what shows the consent prompt
  const p = await open('riyadh', `(()=>{${stubSample}s.limits=async()=>{throw new Error('x')};window.claude={use:n=>n==='sample'?new Promise(r=>setTimeout(()=>r(s),6000)):Promise.resolve(null)};})()`);
  const r = await ask(p, 'ابغا قهوة');
  ok(/رد من Claude/.test(r.t) && await p.evaluate(() => __calls.length) === 1, 'asked before use() resolved: waits for it and calls sample()');
  await p.ctx.close();
}
{ // tools rejected by the platform: retry without tools instead of dropping Claude
  const p = await open('riyadh', `(()=>{window.__calls=[];const s=async(t,o)=>{__calls.push(!!o.tools);if(o.tools){throw Object.assign(new Error('no'),{code:'tools_unavailable'})}return{text:'رد بدون أدوات'}};s.limits=async()=>({});window.claude={use:n=>Promise.resolve(n==='sample'?s:null)};})()`);
  const r = await ask(p, 'ابغا قهوة');
  ok(/رد بدون أدوات/.test(r.t), 'tools unavailable: answers through sample() without tools');
  await p.ctx.close();
}
{ // the view cannot run it
  const p = await open('riyadh', `window.claude={use:()=>Promise.resolve(null)}`);
  const r = await ask(p, 'ابغا قهوة');
  ok(r.ids.length > 0 && await p.evaluate(() => __brain.BR.why) === 'use=null', 'use()=null: local answer, reason recorded');
  ok(p.logs.some(l => l.includes('use=null')), 'reason logged to the console');
  await p.evaluate(() => { const n = document.querySelector('#chatLog .br-note'); n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  await p.waitForTimeout(900);
  ok(/use=null/.test(await p.evaluate(() => document.body.innerText)), 'long-press on the line shows the reason code');
  await p.ctx.close();
}
{
  const p = await open('riyadh', `(()=>{const s=async()=>{throw Object.assign(new Error('d'),{code:'not_granted'})};s.limits=async()=>({tools:true});window.claude={use:n=>Promise.resolve(n==='sample'?s:null)};})()`);
  const r = await ask(p, 'ابغا قهوة');
  ok(r.ids.length > 0 && await p.evaluate(() => __brain.BR.why) === 'sample:not_granted', 'consent refused: local answer, reason recorded');
  await p.ctx.close();
}
console.log(`\nlocal brain: ${pass} passed, ${fail} failed`);
await b.close(); process.exit(fail ? 1 : 0);
