// D2 Agent: plumbing test. Part A = no Claude (honest local fallback, M09/M14/M18). Part B = mocked `claude.use("sample")` that records every call
// and runs the tools Claude would call. This does NOT test Claude's intelligence (that is the real-artifact run in docs/d2-agent-transcripts.md).
// Run: node demo/d2_agent.mjs   (server on :8797)
import { webkit } from 'playwright';
const URL = 'http://127.0.0.1:8797/index.html';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL:', m)); if (c) console.log('ok  :', m); };
const b = await webkit.launch();
async function open(city, mock) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 } }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  if (mock) await p.addInitScript(() => {
    window.__mock = { calls: [], next: null };
    window.claude = { use: async n => n !== 'sample' ? null : Object.assign(async (input, opts) => {
      __mock.calls.push({ input, tools: (opts.tools || []).map(t => t.name), tier: opts.modelTier, cache: opts.cache });
      const out = await __mock.next(input, opts); opts.onText && opts.onText({ text: out, delta: out }); return { text: out, truncated: false };
    }, { limits: async () => ({ maxPromptBytes: 262144, tools: { maxCount: 16 } }) }) };
  });
  await p.goto(URL);
  await p.evaluate(city => { localStorage.clear(); localStorage.setItem('suhail.city', city); localStorage.setItem('suhail.who', 'visitor'); localStorage.setItem('suhail.onb', 'd1fix-1'); }, city);
  await p.goto('about:blank'); await p.goto(URL);
  await p.waitForFunction(() => document.querySelector('.view.on')?.dataset.view === 'home', null, { timeout: 15000 }); await p.waitForTimeout(400);
  await p.evaluate(() => window.__whoPopClose && __whoPopClose());
  return { p, errs };
}
const homeAsk = async (p, q) => { await p.click('#hsTa'); await p.fill('#hsTa', q); await p.keyboard.press('Enter'); };
const waitRes = (p, ms = 6000) => p.waitForFunction(() => { const r = window.__hs && __hs.S.res; return r && r.status !== 'loading'; }, null, { timeout: ms });

// ---------- Part A: no Claude ----------
{
  const { p, errs } = await open('makkah', false);
  await homeAsk(p, 'أبغى مطعم إيطالي في مكة'); await waitRes(p);
  let r = await p.evaluate(() => ({ st: __hs.S.res.status, reply: __hs.S.res.reply, n: __hs.S.res.items.length, note: __hs.S.res.note, txt: document.querySelector('#hsRes').innerText }));
  /* D4-A2: the owner asked for a clearly labelled alternative instead of a dead end */
  ok(/ما عندي خيار إيطالي مؤكد في مكة حالياً/.test(r.reply) && /مو إيطالي/.test(r.reply), 'M09/D4: يقول ما عنده إيطالي ويسمّي البديل: ' + r.reply);
  ok(/من بيانات المدينة المحفوظة/.test(r.txt) && !/تجريبي/.test(r.txt), 'الفرز المحلي يذكر مصدره بسطر هادئ ولا ينتحل Claude');
  await p.close();
}
{
  const { p } = await open('jeddah', false);
  await homeAsk(p, 'مطعم إيطالي قريب بأقل من ١٠٠ للشخص يناسب العائلة'); await waitRes(p);
  const r = await p.evaluate(() => ({ n: __hs.S.res.items.length, id: __hs.S.res.items[0]?.p.id, why: __hs.S.res.items[0]?.why, reply: __hs.S.res.reply }));
  ok(r.n === 1 && r.id === 'jeddah_piatto_etoile', 'جدة: مطعم إيطالي بأقل من ١٠٠ يناسب العائلات = بياتو فقط (' + r.id + ')');
  ok(/إيطالي/.test(r.why) && /70/.test(r.why.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))), 'سبب الترشيح من بيانات حقيقية: ' + r.why);
  await p.evaluate(() => { __hs.cancel(); });
  // place page: M18 / M14
  await p.evaluate(() => __brain.open('jeddah_piatto_etoile')); await p.waitForTimeout(500);
  await p.fill('#aqInput', 'كم سعر البرقر؟'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  let t = await p.evaluate(() => document.querySelector('#aqLog').innerText);
  ok(/سعر الصنف نفسه ما هو متوفر/.test(t) && /متوسط الصرف للشخص/.test(t), 'M18: سعر الصنف ≠ متوسط الصرف: ' + t.replace(/\n/g, ' ').slice(0, 140));
  const head = await p.evaluate(() => document.querySelector('#aq .aq-head p').textContent + ' ' + document.querySelector('#aq').innerText);
  ok(!/أقرا المراجعات|أقرا مراجعات|بحث الويب/.test(head + t), 'M14: لا ادعاء قراءة مراجعات أو بحث ويب');
  await p.fill('#aqInput', 'فيه مواقف؟'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  t = await p.evaluate(() => document.querySelector('#aqLog').innerText);
  ok(/المواقف غير متوفرة عندي/.test(t), 'M14: المواقف غير متوفرة بصدق: ' + t.slice(0, 200).split('\n').join(' '));
  await p.close();
}
// ---------- Part B: mocked Claude ----------
{
  const { p, errs } = await open('jeddah', true);
  await p.waitForFunction(() => __brain.live(), null, { timeout: 5000 });
  ok(true, 'العقل يُكتشف عبر claude.use("sample") ويتحقق من tools');
  await p.evaluate(() => { __mock.next = async (input, opts) => {
    const T = n => opts.tools.find(t => t.name === n);
    const s = T('search_places').execute({ cuisine: 'إيطالي', max_spend: 100, fits: 'العائلات' });
    return 'لقيت لك بياتو في جدة، إيطالي ويناسب العائلات. صرف الشخص تقريباً ٧٠–١٤٥ ر.س وغير مؤكد. تبيني أضيفه لمشوارك؟ (' + s.count + ')'; }; });
  await homeAsk(p, 'مطعم إيطالي قريب بأقل من ١٠٠ للشخص يناسب العائلة'); await waitRes(p);
  const c = await p.evaluate(() => ({ calls: __mock.calls.length, call: __mock.calls[0], res: __hs.S.res }));
  const lead = c.call.input[0].content;
  ok(c.call.input[0].role === 'user' && c.call.input.at(-1).content.includes('مطعم إيطالي'), 'المدخل: تعليمات + محادثة + رسالة المستخدم الأخيرة');
  for (const line of ['أنت "سهيل"، مرشد مرح داخل تطبيق "سهيل".', 'استخدم المعلومات اللي في المعرفة بس.', 'رد بلغة المستخدم، وبعربي سعودي بسيط إذا كتب بالعربي.', 'خل الجواب 4 جمل بالكثير، وبعدين اسأل سؤال متابعة واحد.', 'إذا ما تعرف شي، قل "ما أدري" ولا تخمّن.', 'بأداة add_to_mishwar وأكّد له.'])
    ok(lead.includes(line), 'تعليمات المعسكر حرفياً: ' + line.slice(0, 40));
  ok(/jeddah_/.test(lead) && !/makkah_|riyadh_/.test(lead), 'المعرفة: أماكن جدة فقط');
  ok(c.call.cache === false && c.call.tools.join() === 'search_places,ask_about_place,add_to_mishwar,save_place,open_place,continue_journey', 'cache:false والأدوات الستة: ' + c.call.tools.join());
  ok(c.res.items.length === 1 && c.res.items[0].p.id === 'jeddah_piatto_etoile' && c.res.trace.some(x => x.tool === 'search_places'), 'البطاقة من اسم المكان في الرد، وسطر «ما نفّذه» من نداء أداة فعلي');
  // follow-up keeps context
  await homeAsk(p, 'أبغى أوفر');
  await waitRes(p);
  const turns = await p.evaluate(() => __mock.calls.at(-1).input.map(t => t.role + ':' + t.content.slice(0, 30)));
  ok(turns.length === 4 && /مطعم إيطالي/.test(turns[1]) && /أوفر/.test(turns[3]), 'السياق ينتقل في «أبغى أوفر» (٤ أدوار: تعليمات، سؤال، رد، متابعة)');
  // tools
  const T = (name, args) => p.evaluate(([n, a]) => { try { return __brain.mkTools({ trace: [], later: [] }).find(t => t.name === n).execute(a); } catch (e) { return { threw: e.message }; } }, [name, args]);
  const bad = await T('add_to_mishwar', { place_id: 'makkah_ratio_shawqiyah' });
  ok(bad.threw && /معرّف/.test(bad.threw), 'add_to_mishwar يرفض id من مدينة ثانية');
  const bad2 = await T('open_place', { place_id: 'invented_cafe' });
  ok(bad2.threw, 'open_place يرفض id مخترع');
  const add = await T('add_to_mishwar', { place_id: 'jeddah_piatto_etoile' });
  const dup = await T('add_to_mishwar', { place_id: 'jeddah_piatto_etoile' });
  ok(add.ok && dup.ok === false, 'add_to_mishwar يضيف مرة واحدة ويمنع التكرار');
  await p.evaluate(() => { __brain.go('plan'); }); await p.waitForTimeout(500);
  const planTxt = await p.evaluate(() => document.querySelector('#brMish')?.innerText || '');
  ok(/بياتو/.test(planTxt), 'المشوار يظهر فعلاً في شاشة الترتيب: ' + planTxt.replace(/\n/g, ' ').slice(0, 60));
  await T('save_place', { place_id: 'jeddah_brew92_khalidiyah' });
  const sv = await p.evaluate(() => JSON.parse(localStorage.getItem('suhail.saved') || '[]'));
  ok(sv.includes('jeddah_brew92_khalidiyah'), 'save_place يحفظ فعلاً');
  const none = await T('search_places', { cuisine: 'ياباني', max_spend: 50 });
  ok(none.count === 0 && none.available_cuisines.length > 0, 'search_places: ياباني بأقل من ٥٠ = صفر + بدائل المطابخ المتوفرة');
  const cj = await T('continue_journey', {});
  ok(cj['المحطة_المقترحة'] === null || cj['المحطة_المقترحة'].id, 'continue_journey يرجع حالة المشوار: ' + JSON.stringify(cj['محطات_المشوار']).slice(0, 80));
  await p.close();
}
{
  const { p } = await open('makkah', true);
  await p.waitForFunction(() => __brain.live());
  // place surface
  await p.evaluate(() => { __mock.next = async (input, opts) => { opts.tools.find(t => t.name === 'ask_about_place').execute({ place_id: 'makkah_ratio_shawqiyah' }); return 'سعر الصنف نفسه ما عندي، لكن متوسط الصرف للشخص تقريباً ٤٩–٥٨ ر.س (تقدير). تبغى نفتح المنيو؟'; }; __brain.open('makkah_ratio_shawqiyah'); });
  await p.waitForTimeout(500);
  const live = await p.evaluate(() => !document.querySelector('#aq .br-note'));
  ok(live, 'مع Claude: لا وسم «وضع تجريبي» في سؤال المكان');
  await p.fill('#aqInput', 'كم سعر الكابتشينو؟'); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  const t = await p.evaluate(() => ({ log: document.querySelector('#aqLog').innerText, input: __mock.calls.at(-1).input[0].content }));
  ok(/متوسط الصرف للشخص/.test(t.log) && /ask_about_place|قرأت معلومات ريشيو/.test(t.log), 'سؤال المكان عبر Claude + سطر الأداة الفعلي');
  ok(/المستخدم يتصفح الآن صفحة المكان: ريشيو/.test(t.input), 'سياق المكان (placeId) يُرسل مع السؤال');
  // chat view: add tool really changes the mishwar
  await p.evaluate(() => { __mock.next = async (input, opts) => { opts.tools.find(t => t.name === 'add_to_mishwar').execute({ place_id: 'makkah_medd' }); return 'تمام، أضفت مدّ لمشوارك. وش تبغى بعده؟'; }; __brain.go('chat'); });
  await p.waitForTimeout(600);
  await p.fill('#agQ', 'ضيف مد لمشواري'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  const m = await p.evaluate(() => ({ ids: __brain.MISH.ids, log: document.querySelector('#chatLog').innerText }));
  ok(m.ids.includes('makkah_medd') && /أضفت مدّ لمشوارك/.test(m.log) && /أضفت مدّ لمشوارك|مدّ/.test(m.log), 'المحادثة: الأداة تغيّر المشوار فعلاً: ' + m.ids);
  // journey screen follows the real mishwar, never canned «done» stops, and the tool shows the journey
  await p.evaluate(() => { __mock.next = async (input, opts) => { opts.tools.find(t => t.name === 'continue_journey').execute({}); return 'محطتك الجاية مدّ. دلّني عليه؟'; }; __brain.go('chat'); });
  await p.waitForTimeout(500);
  await p.fill('#agQ', 'كمّل مشواري'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  const jv = await p.evaluate(() => ({ view: document.querySelector('.view.on')?.dataset.view, tl: document.querySelector('[data-view=journey] .sheet .tl').innerText, out: document.querySelector('#brJ .br-jo').innerText }));
  ok(jv.view === 'journey' && /مدّ/.test(jv.tl) && !/كافيه نبيل|روكا|بينيدكت/.test(jv.tl), 'continue_journey يفتح شاشة المشوار وتعرض محطاته الحقيقية فقط: ' + jv.tl.replace(/\n/g, ' ').slice(0, 60));
  ok(/محطتك الجاية مدّ/.test(jv.out), 'رد سهيل يظهر في لوحة المشوار');
  await p.evaluate(() => __brain.go('chat')); await p.waitForTimeout(500);
  // stale / errors
  await p.evaluate(() => { __mock.next = async () => { throw { code: 'rate_limited', message: 'x' }; }; });
  await p.fill('#agQ', 'قهوة'); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  const e = await p.evaluate(() => document.querySelector('#chatLog').innerText);
  ok(/كثرت الطلبات/.test(e), 'فشل Claude يظهر برسالة صريحة لا واجهة ميتة');
  await p.evaluate(() => { __mock.next = async () => { throw { code: 'not_granted', message: 'x' }; }; });
  await p.fill('#agQ', 'مطعم إيطالي'); await p.keyboard.press('Enter'); await p.waitForTimeout(1000);
  const g = await p.evaluate(() => ({ live: __brain.live(), log: document.querySelector('#chatLog').innerText }));
  ok(!g.live && /ما عندي خيار إيطالي مؤكد في مكة/.test(g.log) && /مو إيطالي/.test(g.log) && /من بيانات المدينة المحفوظة/.test(g.log), 'رفض الصلاحية: يتحول لمحلي موسوم، والشرط محفوظ');
  await p.close();
}
console.log(`\nD2 agent plumbing: ${pass} passed, ${fail} failed`);
await b.close(); process.exit(fail ? 1 : 0);
