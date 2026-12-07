// D4-A2: 30 Saudi-dialect requests in 3 cities, mock path (home bar) and real path (stand-in model + real tools). Writes docs/d4-brain-tests.md
import { webkit } from 'playwright';
import fs from 'fs';
const URL = 'http://127.0.0.1:8797/index.html';
let pass = 0, fail = 0; const rows = [];
const b = await webkit.launch();
/* [text, check, follow?]  follow = continues the previous request */
const C = (...c) => ids => ids.length > 0 && ids.every(k => c.includes(info[k].cat));
const SUB = s => ids => ids.length > 0 && ids.every(k => info[k].sub.includes(s));
const FIT = s => ids => ids.length > 0 && ids.every(k => info[k].fit.includes(s));
const NEAR = f => ids => f(ids) && ids.every((k, i) => !i || info[ids[i - 1]].t <= info[k].t);
const CHEAP = f => ids => f(ids) && ids.every((k, i) => !i || (info[ids[i - 1]].p || 1e9) <= (info[k].p || 1e9));
const CASES = {
  riyadh: [
    ['ابغا عشا ايطالي', SUB('إيطالي')], ['ابغا الاقرب', SUB('إيطالي'), 1], ['طيب برقر', SUB('برجر'), 1],
    ['ودي اتعشى مع العيال', FIT('العائلات')], ['الأرخص', CHEAP(FIT('العائلات')), 1],
    ['وش تقترح غدا نجدي', SUB('نجدي')], ['ابي قهوه قريبه', NEAR(C('cafe'))], ['وش الفعاليات اللي في الرياض', C('event')],
    ['شي للعوائل', FIT('العائلات'), 1], ['ابغا مطعم ياباني', SUB('ياباني')], ['مطعم تحت ١٢٠ للشخص', ids => C('restaurant')(ids) && ids.every(k => info[k].p && info[k].p <= 120)],
    ['وين الاماكن التراثية', C('tourism')], ['فطور', C('cafe', 'restaurant')],
  ],
  jeddah: [
    ['ابغا بيتزا', SUB('بيتزا')], ['الاقرب', SUB('بيتزا'), 1], ['ابي عشا لبناني', SUB('لبناني')], ['سوشي', SUB('ياباني')],
    ['كافيه رخيص', CHEAP(C('cafe'))], ['اقرب وحده', NEAR(C('cafe')), 1], ['ابغا قهوة فاتحة الحين', C('cafe')],
    ['مطعم يناسب العائلة', FIT('العائلات')], ['معالم في جدة', C('tourism')],
  ],
  makkah: [
    ['ابغا عشا ايطالي', C('restaurant')], ['بحري', SUB('بحري')], ['مكان اذاكر فيه', FIT('المذاكرة')], ['مطعم يقفل متأخر', C('restaurant')],
    ['اكل حجازي', SUB('حجازي')], ['ارخص برجر', SUB('برجر')], ['فعاليات للعائلة', FIT('العائلات')], ['متحف', C('tourism', 'event')],
  ],
};
let info = {};
const say = s => s.replace(/\s+/g, ' ').trim();
for (const [city, cases] of Object.entries(CASES)) {
  const c = await b.newContext({ viewport: { width: 390, height: 720 } }); const p = await c.newPage();
  await p.goto(URL);
  await p.evaluate(city => { localStorage.clear(); localStorage.setItem('suhail.city', city); localStorage.setItem('suhail.who', 'visitor'); localStorage.setItem('suhail.onb', 'd1fix-1'); }, city);
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 20000 }); await p.waitForTimeout(500);
  info = await p.evaluate(() => Object.fromEntries(__brain.knowledge().map(r => [r.id, { n: r['الاسم'], t: r['دقائق_بالسيارة_تقدير'], p: +((r['متوسط_صرف_الشخص'] || '').match(/\d+/) || [0])[0], cat: { 'كافيه': 'cafe', 'مطعم': 'restaurant', 'فعالية': 'event', 'معلم': 'tourism' }[r['النوع']], sub: r['المطبخ_أو_الطابع'] || '', fit: r['يناسب'] || '' }])));
  /* mock path: the real home bar */
  const mock = [];
  for (const [text, , follow] of cases) {
    await p.evaluate(([text, follow]) => { if (!follow && document.querySelector('[data-view=home]').classList.contains('hs-results')) __hs.cancel(); const ta = document.querySelector('#hsTa'); if (!follow) ta.focus(); ta.value = text; ta.dispatchEvent(new Event('input')); ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }, [text, follow]);
    await p.waitForTimeout(1800);
    mock.push(await p.evaluate(() => ({ ids: [...document.querySelectorAll('.hs-card')].map(e => e.dataset.v), say: (document.querySelector('.hs-rbody .hs-say, .hs-rbody .hs-state p') || {}).textContent || '' })));
  }
  /* real path: the model stand-in only echoes what search_places returned, with the worst-case extra arguments */
  await p.evaluate(() => { __brain.setSample(async (turns, o) => { const out = o.tools.find(t => t.name === 'search_places').execute({ open_late: true }); return { text: out.count ? 'أرشح لك ' + out.results.slice(0, 2).map(r => r['الاسم']).join(' و') : 'ما عندي' }; }); });
  const live = [];
  for (const [text, , follow] of cases) live.push(await p.evaluate(async ([text, follow]) => { if (!follow) __brain.reset('home'); return (await __brain.ask({ surface: 'home', text })).ids; }, [text, follow]));
  cases.forEach(([text, check, follow], i) => {
    const m = mock[i], okM = check(m.ids), okL = check(live[i]);
    okM ? pass++ : fail++; okL ? pass++ : fail++;
    if (!okM || !okL) console.log('FAIL', city, text, 'mock', m.ids, 'live', live[i], m.say);
    const names = ids => ids.map(k => info[k].n).join('، ') || '—';
    rows.push(`| ${city} | ${follow ? '↳ ' : ''}${text} | ${okM ? '✅' : '❌'} ${names(m.ids)} | ${okL ? '✅' : '❌'} ${names(live[i])} | ${say(m.say)} |`);
  });
  await c.close();
}
await b.close();
fs.writeFileSync('docs/d4-brain-tests.md', `# D4-A2: اختبار عقل سهيل (${rows.length} طلباً بلهجة سعودية، ٣ مدن)

الأمر: \`node demo/d4_brain.mjs\`. **المحلي** = شريط البحث الحقيقي بلا Claude. **المسار الحي** = \`__brain.ask\` الحقيقي بأدواته، مع بديل عن النموذج يضيف شرطاً لم يطلبه المستخدم (\`open_late\`) كما حدث على الجوال؛ **ليس رد Claude الفعلي**، وصياغة Claude تحتاج تجربة على الرابط المنشور. «↳» متابعة للطلب السابق.

**النتيجة:** ${pass} ناجحة، ${fail} فاشلة.

## سبب خطأ المالك
- «الأقرب» كانت تعيد الترتيب على كل المدينة وتنسى النوع والمطبخ (محلياً)، وفي المسار الحي لم تكن لدى النموذج دقائق ولا الطلب السابق.
- شروط زائدة يضيفها النموذج (دوام متأخر، سعر) أو مطبخ بالإنجليزية كانت تُسقط «إل باريتو» لأن دوامه وسعره غير منشورين.
- **الإصلاح:** الطلب يُفهم ويُحفظ لكل سطح، وشروط المستخدم تُفرض في الكود على أداة البحث وعلى البطاقات، وإن لم يوجد مطابق يُقال ذلك ويُسمّى البديل.

| المدينة | الطلب | المحلي | المسار الحي | رد المحلي |
|---|---|---|---|---|
${rows.join('\n')}
`);
console.log(`brain: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
