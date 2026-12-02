# Builds draft 24 (approved welcome v2) on the draft-22 base + v23 flow + v24 welcome. Usage: python build.py
import pathlib, re
here = pathlib.Path(__file__).parent
root = here.parent

def sub(s, old, new):
    assert old in s, 'missing: ' + old[:80]
    return s.replace(old, new, 1)

def block(s, start, end, new):
    i = s.index(start); j = s.index(end, i)
    return s[:i] + new + s[j:]

def line(parts, start):
    out = []
    for n, (w, em) in enumerate(parts):
        inner = f'<em>{w}</em>' if em else w
        out.append(f'<span class="wd" aria-hidden="true"><i style="--d:{start + n}">{inner}</i></span>')
    return '<span class="ln">' + ' '.join(out) + '</span>'

HELLO = '''<!-- HELLO (v24): Suhail introduces himself — between the navy splash and the photo welcome -->
<section class="view" data-view="hello" aria-label="أهلاً، أنا سهيل">
<div class="stack g4 hl-body" style="position:absolute;inset:0;align-items:center;justify-content:center;padding:62px 32px 160px;text-align:center">
<div class="form" id="helloStar" style="position:relative;width:176px;height:176px;display:flex;align-items:center;justify-content:center">
<span class="f-halo"></span>
<svg class="f-trace" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 3 C 55 36 64 45 97 50 C 64 55 55 64 50 97 C 45 64 36 55 3 50 C 36 45 45 36 50 3 Z" pathLength="1"/></svg>
<img src="img/suhail-star.png" alt="نجمة سهيل" class="f-star">
<span class="f-sheen" aria-hidden="true"></span><span class="f-core"></span>
</div>
<h1 class="t-title sw f-in hl-t">أهلاً، أنا سهيل</h1>
<p class="t-sub f-in f-in2 muted hl-s"><b class="navy">رفيق مشوارك في مدينتك</b>، أدلّك على أحلى أماكنها وأرتّب معك مشوارك من أوله لآخره.</p>
</div>
<div class="stack g4" style="position:absolute;right:var(--m);left:var(--m);bottom:44px;align-items:center">
<button class="bp f-in f-in2" style="width:100%" id="helloGo">يلا نبدأ</button>
</div>
</section>

'''
WELCOME = HELLO + (here / 'welcome.html').read_text(encoding='utf-8')

CITY_SHEET_T = '''<!-- SHEET: city -->
<div class="sheet-layer" data-sheetname="city"><div class="scrim" data-close></div><div class="sheet cty"><div class="grab"></div>
<div class="sh-head"><h2 class="t-head sw">{CITYT}</h2><button class="ib glass rim" data-close aria-label="إغلاق"><svg class="ic s16"><use href="#i-close"/></svg></button></div>
<div class="sh-body cty-wrap"><div class="list" id="cityList" role="radiogroup" aria-label="المدن"></div><p class="t-cap muted cty-soon">مدن أكثر قريباً.</p></div></div></div>

<!-- SHEET: privacy -->
<div class="sheet-layer" data-sheetname="privacy"><div class="scrim" data-close></div><div class="sheet"><div class="grab"></div>
<div class="sh-head"><h2 class="t-head sw">خصوصيتك</h2><button class="ib glass rim" data-close aria-label="إغلاق"><svg class="ic s16"><use href="#i-close"/></svg></button></div>
<div class="sh-body"><div class="pv">
<div class="three"><div><b>ما أحفظ موقعك.</b><span>أستخدمه لحظتها وأنساه.</span></div><div><b>ما أتابعك وأنت مقفل التطبيق.</b><span>أشوف موقعك بس وأنت فاتح سهيل.</span></div><div><b>بياناتك بيدك.</b><span>تشوف وش محفوظ عنك، وتمسحه كله بضغطة.</span></div></div>
<h3>وش يعرف سهيل عني؟</h3><p>بس اللي تعطيني إياه بنفسك: مدينتك، وفندقك لو حبيت، وميزانيتك لو حددتها، والأماكن اللي سجلتها في «خطاك» وكم دفعت فيها. ما أطلب اسمك ولا رقمك ولا إيميلك، إلا لو قررت تحفظ ملفك بحساب.</p>
<h3>وقوقل؟</h3><p>عشان أجيب لك الكافيهات والمطاعم القريبة، أسأل قوقل ماب عن منطقتك التقريبية (بحدود ١٠٠ متر، مو موقعك بالضبط)، وما أرسل له أي شي ثاني عنك.</p>
<h3>لو رفضت الموقع؟</h3><p>تكمل عادي بدون أوقات وصول، وتحدد حيّك أو فندقك بنفسك متى ما بغيت.</p>
<p class="vow">أنا دليلك، مو رقيب عليك.</p>
</div></div></div></div>

<!-- SHEET: about -->
<div class="sheet-layer" data-sheetname="about"><div class="scrim" data-close></div><div class="sheet"><div class="grab"></div>
<div class="sh-head"><h2 class="t-head sw">عن سهيل</h2><button class="ib glass rim" data-close aria-label="إغلاق"><svg class="ic s16"><use href="#i-close"/></svg></button></div>
<div class="sh-body"><div class="pv"><p>سهيل رفيق مشوارك في مدينتك: يدلّك على الكافيهات والمطاعم والفعاليات، ويكمّل معك مشوارك.</p>
<h3>صور الترحيب</h3>
<p>مكة: جبل النور · جدة: رواشين البلد · الرياض: أزقّة الدرعية. صور مزوّدة من صاحب المشروع.</p>
<h3>الخرائط والأماكن</h3><p>بيانات الأماكن وخرائطها من Google. الفعاليات من VisitSaudi.</p></div></div></div></div>

'''

SYSALERT = '''<div class="sysalert" id="sysAlert" role="alertdialog" aria-labelledby="saT" aria-describedby="saD"><div class="sa-card">
<b class="sa-t" id="saT">«سهيل» يرغب باستخدام موقعك الحالي.</b>
<p class="sa-d" id="saD">سيستخدم سهيل موقعك الدقيق وأنت فاتح التطبيق فقط، ليرتّب لك الأماكن حسب قربها ويحسب وقت وصولك. لا نحفظ موقعك.</p>
<div class="sa-row"><button class="sa-b" data-loc="deny">عدم السماح</button><button class="sa-b strong" data-loc="while">السماح</button></div>
</div></div>

'''

DEMO2 = '''<h2>الترحيب</h2><div class="states"><button type="button" data-wl-demo="first">أول فتح</button><button type="button" data-wl-demo="back">مستخدم عائد</button><button type="button" data-wl-demo="long" aria-pressed="false">اسم مدينة طويل</button></div>\n<details class="ba"><summary>قبل/بعد الترحيب</summary><figure style="margin:8px 0 0"><img src="img/before-v23-welcome.webp" alt="الترحيب قبل: مسودة ٢٣" style="width:100%;border-radius:14px"><figcaption class="t-cap muted">قبل (مسودة ٢٣): «مشوارك يبدأ هنا.»، فقاعة اقتراح، والزر تحت المبدّل. بعد: الترحيب المعتمد v2 داخل الجوال.</figcaption></figure></details>\n<details class="ba"><summary>قبل/بعد الأزرار</summary><figure style="margin:8px 0 0"><img src="img/before-v24-buttons.webp" alt="قبل: زرّان بنفس العرض" style="width:100%;border-radius:14px"><figcaption class="t-cap muted">قبل: «الرياض» و«استكشف الرياض» بنفس العرض. بعد (داخل الجوال): المبدّل بحجم محتواه، و«استكشف» يأخذ الباقي، بنفس الارتفاع والزجاج والزوايا.</figcaption></figure></details>\n<details class="ba"><summary>قبل/بعد ظل النجمة</summary><figure style="margin:8px 0 0"><img src="img/ba-hello-star-shadow.webp" alt="قبل: ظل مربع حول النجمة، بعد: ظل دائري ناعم" style="width:100%;border-radius:14px"><figcaption class="t-cap muted">بتباين مكبّر لإظهار الحواف. قبل: قناع الحركة يقص الظل بمربع ١٣٢×١٣٢. بعد: القناع يُزال بعد الحركة، والظل من شكل النجمة نفسه.</figcaption></figure></details>\n<details class="ba"><summary>انتقال السبلاش ← أهلاً</summary><figure style="margin:8px 0 0"><img src="img/hello-transition-frames.webp" alt="إطارات الانتقال: نجمة واحدة تنتقل والخلفية تتحول من الكحلي إلى العاجي" style="width:100%;border-radius:14px"><figcaption class="t-cap muted">إطارات حقيقية (٠–١١٠٠ م.ث): نجمة واحدة تنتقل لمكانها، الكحلي يذوب في العاجي، ثم يطلع النص. قبل: النجمة تختفي وتظهر من جديد.</figcaption></figure></details>\n</aside>'''

css0 = (here / 'v23.css').read_text(encoding='utf-8')
cssb = (here / 'v23b.css').read_text(encoding='utf-8') + (here / 'v24.css').read_text(encoding='utf-8')
css = css0 + cssb
js = (here / 'v24.js').read_text(encoding='utf-8')

for name, before in (('_local', False), ('index', False)):
    CITY_SHEET = CITY_SHEET_T.replace('{CITYT}', 'وين مشوارك؟' if before else 'اختر مدينة')
    css = css0 if before else css0 + cssb
    src = '_local' if name == '_beforeA' else name
    s = (here / f'base-{src}.html').read_text(encoding='utf-8').replace('\r\n', '\n')
    s = sub(s, '\n</style>', css + '\n</style>')
    # views
    s = block(s, '<!-- ONBOARDING 1 -->', '<!-- HOME -->', WELCOME)
    s = block(s, '<div class="sysalert" id="sysAlert"', '<div class="toast', SYSALERT)
    s = sub(s, '<!-- SHEET: sort & filter -->', CITY_SHEET + '<!-- SHEET: sort & filter -->')
    s = sub(s, '</aside>', DEMO2)
    # home header: city chip
    s = sub(s, '<span id="whoAsk" hidden></span>', '<button class="hchip glass rim press" id="cityChip" data-sheet="city" aria-label="تغيير المدينة"><svg class="ic s16"><use href="#i-pin"/></svg><span id="chipName">الرياض</span><svg class="ic s16"><use href="#i-down"/></svg></button><span id="whoAsk" hidden></span>')
    if not before:
        s = sub(s, '<svg class="ic s16"><use href="#i-pin"/></svg><span id="originLbl">', '<svg class="ic s16"><use href="#i-near"/></svg><span id="originLbl">')
    # profile: city row, privacy sheet, about
    s = sub(s, '<span style="flex:1">أنا في مكة</span>', '<span style="flex:1">مكاني</span>')
    s = sub(s, '<button class="rrow" data-sheet="origin"><svg class="ic s20"><use href="#i-pin"/></svg><span style="flex:1">مكاني</span>',
            '<button class="rrow" data-sheet="city"><svg class="ic s20"><use href="#i-pin"/></svg><span style="flex:1">المدينة</span><span class="muted" id="pfCity">الرياض</span></button>\n<button class="rrow" data-sheet="origin"><svg class="ic s20"><use href="#i-pin"/></svg><span style="flex:1">مكاني</span>')
    s = sub(s, '<button class="rrow" data-toast="أحفظ محفوظاتك وخطاك بس. موقعك ما ينحفظ.">', '<button class="rrow" data-sheet="privacy">')
    s = sub(s, '<button class="rrow" style="color:#A0442A"', '<button class="rrow" data-sheet="about"><svg class="ic s20"><use href="#i-star"/></svg><span style="flex:1">عن سهيل</span></button>\n<button class="rrow" style="color:#A0442A"')
    # script: screens + groups + start
    s = block(s, " splash:['البداية'", " home:['قبل'",
              " splash:['البداية','الافتتاحية الكحلية','أول فتح فقط: النجمة على الكحلي ثم «سهيل». الضغط يتخطاها.'],\n hello:['البداية','أهلاً، أنا سهيل','سهيل يعرّف بنفسه: النجمة كبيرة و«رفيق مشوارك في مدينتك». «يلا نبدأ» يفتح الترحيب بصورة المدينة.'],\n welcome:['البداية','الترحيب واختيار المدينة','«سهيل يدلّك على الأقرب · الأوفر · الأنسب» بالشعار المعتمد وصورة المدينة. اختر المدينة ثم «استكشف»: تتبدل الصورة بنعومة، والرئيسية تفتح ثم تطلع نافذة الموقع.'],\n")
    s = sub(s, "g1:['splash','onb1','onb2','onb3']", "g1:['splash','hello','welcome']")
    s = sub(s, "let current='onb1'", "let current='splash'")
    s = sub(s, " if(id==='onb2')isoGo(travelling);\n", '')
    s = block(s, " if(id==='onb1'){const f=$('#formStar')", " if(id==='chat'&&", '')
    s = sub(s, "if(current==='onb3'){show('home');}else toast('حدّثنا أوقات الوصول');", "toast('حدّثنا أوقات الوصول');")
    s = sub(s, "if(current==='onb3')show('home');else toast('حدّثنا أوقات الوصول');", "toast('حدّثنا أوقات الوصول');")
    s = block(s, 'let splashT,splashT2;', "$$('[data-who-dlg]')", '')
    s = block(s, 'let isoTs=[];', "$$('[data-sheet=\"origin\"]').forEach(b=>b.addEventListener('click',()=>{const manual", '')
    s = block(s, '/* scene 1 → scene 2 shared element */', '{/* ===== agent ===== */', '')
    s = sub(s, "}\nconst start=(location.hash||'').slice(1);show(screens[start]?start:'splash',false);",
            js + "const savedCity=store.get('suhail.city');window.__wlRet=false;\nif(!location.hash.slice(1)&&savedCity){window.__wlRet=true;WL.ci=Math.max(0,CITIES.findIndex(c=>c.id===savedCity));applyCity();renderHome();show('home',false);}\n}\nconst start=(location.hash||'').slice(1);if(!window.__wlRet)show(screens[start]?start:'splash',false);")
    if name == '_beforeA': s = s.replace('<span class="wl-prev wl-g rim"','<span class="wl-prev wl-g"').replace('wl-city wl-g rim','wl-city wl-g').replace('wl-cta wl-g rim','wl-cta wl-g')
    (root / f'{name}.html').write_text(s, encoding='utf-8', newline='\n')
    print(name, len(s))
