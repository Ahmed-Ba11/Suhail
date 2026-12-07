// D2 Journey: the mishwar like a real user (WebKit, 393x852): propose -> approve -> order/reorder/remove/add -> «دلّني» -> return ->
// confirm/deny -> impression + spend -> next stop -> map. Rule under test: no visit is ever recorded without the user's own confirmation.
// Run: node demo/d2_journey.mjs   (server on :8797)
import { webkit } from 'playwright';
const URL = 'http://127.0.0.1:8797/index.html';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? (pass++, console.log('ok  :', m)) : (fail++, console.log('FAIL:', m)); };
const b = await webkit.launch();
const SHOTS = process.env.SHOTS;

async function open(city, { mock = false, store = null } = {}) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 } });
  // keep the external maps tab from opening (it stalls headless WebKit); the app's own handlers still run
  await c.addInitScript(() => window.addEventListener('click', e => { if (e.target.closest?.('a[target=_blank]')) e.preventDefault(); }));
  const p = await c.newPage(); p.setDefaultTimeout(5000);
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  if (mock) await p.addInitScript(() => {
    window.__mock = { calls: [], next: null };
    window.claude = { use: async n => n !== 'sample' ? null : Object.assign(async (input, opts) => {
      __mock.calls.push({ input });
      const out = await __mock.next(input, opts); return { text: out, truncated: false };
    }, { limits: async () => ({ tools: { maxCount: 16 } }) }) };
  });
  await p.goto(URL);
  await p.evaluate(([city, store]) => { localStorage.clear(); localStorage.setItem('suhail.city', city); localStorage.setItem('suhail.who', 'visitor'); localStorage.setItem('suhail.onb', 'd1fix-1'); for (const k in store || {}) localStorage.setItem(k, store[k]); }, [city, store]);
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 15000 }); await p.waitForTimeout(400);
  return { p, c, errs };
}
const go = async (p, v) => { await p.evaluate(v => __brain.go(v), v); await p.waitForTimeout(450); };
const view = p => p.evaluate(() => document.querySelector('.view.on')?.dataset.view);
const ids = p => p.evaluate(() => __j.MISH.ids.slice());
const visits = p => p.evaluate(() => JSON.parse(localStorage.getItem('suhail.visits') || '[]'));
const txt = (p, s) => p.evaluate(s => document.querySelector(s)?.innerText || '', s);
const sheetOn = p => p.evaluate(() => !!document.querySelector('[data-sheetname=visit].on'));
const tap = async (p, sel) => { await p.click(sel); await p.waitForTimeout(350); };
// the external maps tab hides the artifact, then the user comes back
const comeBack = async p => {
  await p.evaluate(() => {
    const set = v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); };
    set('hidden'); set('visible');
  });
  await p.waitForTimeout(700);
};

for (const city of ['riyadh', 'jeddah', 'makkah']) {
  console.log('\n--- ' + city);
  const { p, errs } = await open(city);
  // empty state + proposal needs approval
  await go(p, 'plan');
  let t = await txt(p, '[data-view=plan]');
  ok(/وش ودك يكون مشوارك/.test(t) && !/رتّبت لك/.test(t), 'مشوار فاضي: سهيل يسأل ولا يفترض خطة');
  ok(!/أبي أزور مكان/.test(t), 'ما يكتب على لسان المستخدم');
  await tap(p, '[data-j=want][data-w=food]');
  t = await txt(p, '[data-view=plan]');
  ok(/متى ناوي/.test(t), 'سؤال استيضاح واحد: متى تبدأ');
  await tap(p, '[data-j=start][data-w=night]');
  const prop = await p.evaluate(() => [...document.querySelectorAll('#jProp [data-prop]')].map(e => e.dataset.prop));
  ok(prop.length >= 2 && prop.every(k => k.startsWith(city + '_')), 'اقتراح من أماكن المدينة: ' + prop.join());
  ok((await ids(p)).length === 0, 'الاقتراح لا يُضاف قبل الاعتماد');
  await tap(p, '[data-j=approve]');
  ok((await ids(p)).join() === prop.join(), 'بعد «اعتمد المشوار» صارت المحطات بالمشوار');
  // add up to 4 stops from the add list
  await tap(p, '[data-j=addopen]');
  await tap(p, '[data-j=addcat][data-w=tourism]');
  await tap(p, '#jAdd [data-j=add]');
  await tap(p, '[data-j=addcat][data-w=cafe]');
  await tap(p, '#jAdd [data-j=add]');
  let l = await ids(p);
  ok(l.length >= 3 && new Set(l).size === l.length, 'إضافة محطات بدون تكرار: ' + l.length);
  // reorder / remove
  const last = l[l.length - 1];
  await tap(p, `#brMish [data-j=up][data-k="${last}"]`);
  let l2 = await ids(p);
  ok(l2.indexOf(last) === l.length - 2, 'ترتيب يدوي: المحطة طلعت درجة');
  await tap(p, `#brMish [data-j=rm][data-k="${l2[0]}"]`);
  ok((await ids(p)).length === l.length - 1, 'إزالة محطة');
  // every stop name is written in full
  const cut = await p.evaluate(() => [...document.querySelectorAll('#brMish b')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.textContent !== __j.name(e.closest('[data-stop]').dataset.stop)).length);
  ok(cut === 0, 'أسماء المحطات كاملة');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/j-${city}-plan.png` });

  // journey + «دلّني» -> return
  await tap(p, '[data-j=begin]');
  ok(await view(p) === 'journey', '«ابدأ المشوار» يفتح شاشة المشوار');
  const first = await p.evaluate(() => __j.next());
  ok(first === (await ids(p))[0], 'المحطة الجاية = أول محطة');
  ok((await visits(p)).length === 0, 'لا زيارة قبل أي شيء');
  ok(/google\.com\/maps/.test(await p.getAttribute('[data-view=journey] [data-jdir]', 'href')), '«دلّني» رابط خرائط حقيقي');
  await p.click('[data-view=journey] [data-jdir]'); await p.waitForTimeout(500);
  ok(!(await sheetOn(p)), 'ما يسأل فوراً قبل ما يرجع المستخدم');
  ok((await visits(p)).length === 0, '«دلّني» لا يسجّل زيارة');
  await comeBack(p);
  t = await txt(p, '[data-sheetname=visit]');
  const name = await p.evaluate(k => __j.name(k), first);
  ok(await sheetOn(p) && t.includes('رحت ' + name), 'بعد الرجوع: «رحت ' + name + '؟»');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/j-${city}-ask.png` });
  await tap(p, '[data-j=vno]');
  ok(!(await sheetOn(p)) && (await visits(p)).length === 0, '«لسه»: لا زيارة والخطة محفوظة');
  ok((await p.evaluate(() => __j.next())) === first, '«لسه»: المحطة نفسها تبقى الجاية');
  await comeBack(p);
  ok(!(await sheetOn(p)), 'ما يعيد الإزعاج بعد «لسه»');
  // confirm from the journey screen button
  await tap(p, '[data-view=journey] [data-j=ask]');
  await p.evaluate(() => { const y = document.querySelector('[data-j=vyes]'); y.click(); y.click(); });
  await p.waitForTimeout(400);
  let v = await visits(p);
  ok(v.length === 1 && v[0].id === first && v[0].spend === null && v[0].mood === null, 'تأكيد = زيارة واحدة فقط (حتى مع ضغطتين)، بلا صرف مختلق');
  await tap(p, '[data-j=mood][data-w=liked]');
  await p.fill('#jSpend', '-5'); await tap(p, '[data-j=spend]');
  ok((await visits(p))[0].spend === null && !!(await p.$('#jSpend')), 'صرف سالب مرفوض');
  await p.fill('#jSpend', '٨٥'); await tap(p, '[data-j=spend]');
  v = await visits(p);
  ok(v[0].spend === 85 && v[0].mood === 'liked', 'الانطباع والصرف (أرقام عربية) انحفظوا');
  t = await txt(p, '[data-sheetname=visit]');
  const second = await p.evaluate(() => __j.next());
  ok(second && second !== first && t.includes(await p.evaluate(k => __j.name(k), second)), 'يقترح المحطة التالية بعد التأكيد');
  ok(!/خطاك/.test(t), 'لا يدّعي تسجيلاً في خطاك');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/j-${city}-next.png` });
  await tap(p, '[data-sheetname=visit] [data-j=done]');
  t = await txt(p, '[data-view=journey]');
  ok(/أعجبتني/.test(t) && /٨٥/.test(t), 'شاشة المشوار تعرض ما أكده المستخدم');

  // map shows the mishwar
  await tap(p, '[data-view=journey] [data-j=map]');
  await p.waitForTimeout(700);
  let m = await p.evaluate(() => ({ view: document.querySelector('.view.on').dataset.view, chip: document.querySelector('[data-mc=mish]')?.classList.contains('on'),
    names: [...document.querySelectorAll('.mk-l')].map(e => e.textContent), want: __j.MISH.ids.map(k => __j.name(k)), done: document.querySelectorAll('.mk.done').length,
    nx: document.querySelector('.mk.nx .mk-l')?.textContent, route: __map.state().route, sel: __map.state().sel, focus: +document.querySelector('#mapRail .rcard.focus')?.dataset.i, nums: [...document.querySelectorAll('.mk-n')].filter(e => /^[0-9٠-٩]+$/.test(e.textContent)).length }));
  ok(m.view === 'map' && m.chip && m.names.join() === m.want.join(), 'الخريطة: محطات المشوار بالترتيب وبأسمائها كاملة');
  ok(m.route === m.want.length, 'خط مسار يمر على كل المحطات');
  ok(m.done === 1 && m.nx === await p.evaluate(k => __j.name(k), second), 'علامة «زرتها» وعلامة «الجاية» مميزتان');
  ok(m.sel === 1 && m.focus === 1 && m.nums === 0, 'البطاقة والعلامة متزامنتان على الجاية، وبلا أرقام تسلسلية');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/j-${city}-map.png` });
  await p.evaluate(() => document.querySelectorAll('.mk')[0].dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(600);
  ok(await p.evaluate(() => __map.state().sel === 0 && document.querySelector('#mapRail .rcard.focus').dataset.i === '0'), 'ضغط علامة يزامن البطاقة');
  await tap(p, '[data-mc=cafe]');
  ok(await p.evaluate(() => !__map.state().route && !document.querySelector('.mk.done')), 'تصنيف عادي: بدون مسار ولا حالات');

  // reload persistence
  const before = await p.evaluate(() => ({ ids: __j.MISH.ids.join(), vis: __j.MISH.visited.join() }));
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 15000 }); await p.waitForTimeout(500);
  const after = await p.evaluate(() => ({ ids: __j.MISH.ids.join(), vis: __j.MISH.visited.join() }));
  ok(after.ids === before.ids && after.vis === before.vis && (await visits(p)).length === 1, 'بعد إعادة التحميل: المشوار والزيارة محفوظة بلا تكرار');
  t = await txt(p, '#jHome');
  ok(/كمّل مشوارك/.test(t), 'الرئيسية: مدخل «كمّل مشوارك»');
  ok(errs.length === 0, 'لا أخطاء JS: ' + errs.slice(0, 2).join(' | '));
  await p.context().close();
}

console.log('\n--- «دلّني» من صفحة المكان، إعادة فتح، تخطي، حذف، مدن');
{
  const { p, errs } = await open('jeddah');
  await p.evaluate(() => __brain.open('jeddah_piatto_etoile')); await p.waitForTimeout(500);
  await tap(p, '[data-view=place] [data-j=add]');
  ok((await ids(p)).join() === 'jeddah_piatto_etoile', 'صفحة المكان: «أضف لمشواري»');
  ok(/في مشوارك/.test(await txt(p, '[data-view=place] .j-addp')), 'الزر يتغير إلى «في مشوارك»');
  // a place that is not in the mishwar: ask, and add it only if confirmed
  await p.evaluate(() => __brain.open('jeddah_brew92_khalidiyah')); await p.waitForTimeout(500);
  await p.click('#plBar .dp-cta'); await p.waitForTimeout(400);
  ok((await ids(p)).length === 1 && (await visits(p)).length === 0, '«دلّني» لمكان خارج المشوار لا يضيف ولا يسجّل');
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('[data-sheetname=visit].on'), null, { timeout: 15000 });
  ok(/رحت/.test(await txt(p, '[data-sheetname=visit]')), 'إعادة فتح التطبيق بعد «دلّني» تسأل «رحت؟»');
  await tap(p, '[data-sheetname=visit] .sh-head [data-close]');
  ok((await visits(p)).length === 0, 'إغلاق السؤال لا يسجّل');
  ok(/رحت/.test(await txt(p, '#jHome')), 'يبقى زر التأكيد في الرئيسية');
  await tap(p, '#jHome [data-j=ask]'); await tap(p, '[data-j=vskip]');
  ok((await visits(p)).length === 0 && !(await ids(p)).includes('jeddah_brew92_khalidiyah'), '«تخطّيت المكان» لمكان خارج المشوار: لا شيء يُسجّل');
  // removing the pending stop cancels the question
  await p.evaluate(() => { __j.going('jeddah_piatto_etoile'); __j.remove('jeddah_piatto_etoile'); });
  await comeBack(p);
  ok(!(await sheetOn(p)), 'حذف المحطة يلغي سؤالها');
  // skip moves on without a visit
  await p.evaluate(() => { __j.add('jeddah_piatto_etoile'); __j.add('jeddah_brew92_khalidiyah'); __j.going(__j.next()); });
  const a = await p.evaluate(() => __j.next());
  await comeBack(p); await tap(p, '[data-j=vskip]');
  ok((await p.evaluate(() => __j.next())) !== a && (await visits(p)).length === 0, '«تخطّيت»: ننتقل للتالية بلا زيارة');
  // city isolation
  await p.evaluate(() => { __j.going(__j.next()); localStorage.setItem('suhail.city', 'makkah'); });
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 15000 }); await p.waitForTimeout(900);
  ok(!(await sheetOn(p)) && (await ids(p)).length === 0, 'سؤال جدة ومشوارها لا يظهرون في مكة');
  ok(errs.length === 0, 'لا أخطاء JS: ' + errs.slice(0, 2).join(' | '));
  await p.context().close();
}

console.log('\n--- الترتيب والصرف والتخزين التالف');
{
  const { p, errs } = await open('jeddah', { store: { 'suhail.mish.jeddah': '{oops', 'suhail.jour.jeddah': 'nope', 'suhail.visits': '12' } });
  ok((await ids(p)).length === 0 && errs.length === 0, 'تخزين تالف: مشوار فاضي بلا خطأ');
  const r = await p.evaluate(() => ({
    night: __j.order(['jeddah_brew92_khalidiyah', 'jeddah_visit_albalad', 'jeddah_niyyali_shati'], 'night'),
    asr: __j.order(['jeddah_niyyali_shati', 'jeddah_brew92_khalidiyah', 'jeddah_visit_albalad'], 'asr'),
    sp: ['', 'abc', '-3', '٠', '120', '١٫٥', '9999999'].map(__j.parseSpend),
  }));
  ok(r.night[0] === 'jeddah_niyyali_shati', 'بالليل: العشا أولاً ثم القهوة: ' + r.night.join());
  ok(r.asr.join() === 'jeddah_visit_albalad,jeddah_brew92_khalidiyah,jeddah_niyyali_shati', 'العصر: معلم ثم قهوة ثم مطعم: ' + r.asr.join());
  ok(JSON.stringify(r.sp) === JSON.stringify([null, null, null, 0, 120, 1.5, null]), 'قراءة الصرف: ' + JSON.stringify(r.sp));
  // one question when stops are added without a time
  await p.evaluate(() => { ['jeddah_brew92_khalidiyah', 'jeddah_niyyali_shati'].forEach(k => __j.add(k)); });
  await go(p, 'plan');
  ok(/متى ناوي/.test(await txt(p, '[data-view=plan]')), 'محطتان بلا وقت: سؤال واحد');
  await tap(p, '[data-j=start][data-w=night]');
  ok((await ids(p))[0] === 'jeddah_niyyali_shati' && !/متى ناوي/.test(await txt(p, '[data-view=plan] .j-ask')), 'بعد الجواب يرتّب ولا يعيد السؤال');
  await tap(p, '#brMish [data-j=down][data-k="jeddah_niyyali_shati"]');
  await p.evaluate(() => __j.add('jeddah_visit_albalad'));
  ok((await ids(p))[0] === 'jeddah_brew92_khalidiyah', 'ترتيب المستخدم اليدوي ما ينقلب لما يضيف محطة');
  await tap(p, '[data-j=auto]');
  ok((await ids(p))[0] === 'jeddah_niyyali_shati', '«خلّ سهيل يرتّبها» يرجّع الترتيب المقترح');
  await p.context().close();
}

console.log('\n--- العقل: «كمّل مشواري»');
{
  const { p } = await open('makkah', { mock: true });
  await p.waitForFunction(() => __brain.live());
  await p.evaluate(() => { __j.add('makkah_medd'); __j.add('makkah_ratio_shawqiyah'); __j.confirm('makkah_medd');
    __mock.next = async (input, opts) => { window.__cj = opts.tools.find(t => t.name === 'continue_journey').execute({}); return 'حلو! محطتك الجاية ريشيو.'; }; });
  await go(p, 'journey');
  await tap(p, '.br-jgo'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => ({ cj: __cj, out: document.querySelector('#brJ .br-jo').innerText, lead: __mock.calls.at(-1).input[0].content }));
  ok(r.cj['المحطة_المقترحة'].id === 'makkah_ratio_shawqiyah' && r.cj['محطات_المشوار'][0]['زيارة_مؤكدة'] === true, 'continue_journey يعرف المؤكد والتالي');
  ok(/محطتك الجاية ريشيو/.test(r.out), 'رد سهيل (عقل Claude) في شاشة المشوار');
  ok(/تأكدت زيارته/.test(r.lead), 'حالة المحطات تُرسل للعقل');
  ok((await visits(p)).length === 1, 'العقل لا يسجّل زيارات من عنده');
  await p.context().close();
}
{
  const { p } = await open('riyadh');
  await go(p, 'journey');
  ok(/ما عندك محطات/.test(await txt(p, '[data-view=journey]')), 'مشوار فاضي: حالة واضحة');
  await tap(p, '.br-jgo');
  ok(/من بيانات المدينة المحفوظة/.test(await txt(p, '#brJ .br-jo')) && (await ids(p)).length === 0, 'بدون Claude: اقتراح موسوم، ولا يضيف من عنده');
  await go(p, 'chat');
  await p.fill('#agQ', 'رتّب لي مشواري'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  ok(await view(p) === 'plan', 'المحادثة بدون Claude: «رتّب مشواري» يفتح الترتيب');
  await p.context().close();
}

console.log('--- ملاحظات المراجعة');
{
  const { p } = await open('jeddah', { mock: true });
  await p.waitForFunction(() => __brain.live());
  await p.evaluate(() => { __j.add('jeddah_piatto_etoile'); __j.confirm('jeddah_piatto_etoile'); __j.going('jeddah_piatto_etoile'); });
  await comeBack(p);
  ok(/مرة ثانية/.test(await txt(p, '[data-sheetname=visit]')), 'مكان مزار: السؤال يوضح إن عنده زيارة مسجلة');
  await tap(p, '[data-j=vno]');
  ok((await visits(p)).length === 1 && await p.evaluate(() => __j.status('jeddah_piatto_etoile') === 'visited'), '«لا» ما تسجل زيارة ثانية وتبقى الأولى');
  // an old city's chat card must not claim it was added
  await go(p, 'chat');
  await p.evaluate(() => { __mock.next = async () => 'جرّب برو 92.'; });
  await p.fill('#agQ', 'قهوة'); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  const clicked = await p.evaluate(() => { const e = document.querySelector('#chatLog [data-bf=add]'); if (!e) return false; e.dataset.k = 'riyadh_roka_midtown'; e.click(); return true; });
  await p.waitForTimeout(300);
  ok(clicked && !(await ids(p)).includes('riyadh_roka_midtown') && !/أُضيف/.test(await txt(p, '#chatLog')), 'مكان من مدينة ثانية: ما يقول «أُضيف»');
  await p.evaluate(() => __j.render('riyadh_roka_midtown'));
  ok(await p.evaluate(() => !document.querySelector('[data-view=journey] [data-jdir^=riyadh_]')), 'شاشة المشوار ترفض محطة من مدينة ثانية');
  await p.context().close();
}

console.log(`\nD2 journey: ${pass} passed, ${fail} failed`);
await b.close(); process.exit(fail ? 1 : 0);
