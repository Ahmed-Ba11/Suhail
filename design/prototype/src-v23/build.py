# Builds draft 23 (welcome flow) from the frozen draft-22 output. Usage: python build.py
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

WELCOME = '''<!-- WELCOME (v23): photo + shared grade; Suhail introduces himself, words reveal, live ask demo, city sheet, explore -->
<section class="view" data-view="welcome" data-status="light" aria-label="الترحيب">
<div class="wl-stack" id="wlStack" aria-live="off"></div>
<div class="wl-grade" aria-hidden="true"></div>
<span class="wl-prev wl-g rim" id="wlPrev">معاينة</span>
<div class="wl-col">
<div class="wl-intro"><img id="wlStar" class="wl-star" src="img/suhail-star.png" alt=""><div><h2 class="wl-hi sw" aria-label="أنا سهيل">''' + line([('أنا', False), ('سهيل', False)], 0) + '''</h2><p class="wl-sub" aria-label="رفيقك في المشوار">''' + line([('رفيقك', False), ('في', False), ('المشوار', False)], 2) + '''</p></div></div>
<h1 class="wl-h t-title sw" aria-label="مشوارك يبدأ هنا.">''' + line([('مشوارك', False)], 5) + line([('يبدأ', False), ('هنا.', True)], 6) + '''</h1>
<div class="wl-ask wl-g rim wl-late" style="--ld:1.5s" aria-hidden="true"><img src="img/suhail-star.png" alt=""><span class="wl-at" id="wlAskT">قهوة هادية للمذاكرة؟</span></div>
</div>
<button class="wl-city wl-g rim wl-late" style="--ld:1.65s" data-sheet="city" aria-haspopup="dialog"><svg class="ic s20"><use href="#i-pin"/></svg><span class="wl-cn">الرياض</span><svg class="ic s16"><use href="#i-down"/></svg></button>
<button class="wl-cta wl-g rim wl-late" style="--ld:1.8s" id="wlGo"><span>استكشف</span><span class="wl-cn">الرياض</span><span aria-hidden="true">←</span></button>
</section>

'''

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
<p>الرياض: برج الفيصلية، Abdullah AlQasabi · جدة: رواشين البلد، Yasser Mutwakil · مكة: قمة برج الساعة، Ibnu Ciptas. الصور من Unsplash وبرخصتها.</p>
<h3>الخرائط والأماكن</h3><p>بيانات الأماكن وخرائطها من Google. الفعاليات من VisitSaudi.</p></div></div></div></div>

'''

SYSALERT = '''<div class="sysalert" id="sysAlert" role="alertdialog" aria-labelledby="saT" aria-describedby="saD"><div class="sa-card">
<b class="sa-t" id="saT">«سهيل» يرغب باستخدام موقعك الحالي.</b>
<p class="sa-d" id="saD">سيستخدم سهيل موقعك الدقيق وأنت فاتح التطبيق فقط، ليرتّب لك الأماكن حسب قربها ويحسب وقت وصولك. لا نحفظ موقعك.</p>
<div class="sa-row"><button class="sa-b" data-loc="deny">عدم السماح</button><button class="sa-b strong" data-loc="while">السماح</button></div>
</div></div>

'''

DEMO2 = '''<h2>الترحيب</h2><div class="states"><button type="button" data-wl-demo="first">أول فتح</button><button type="button" data-wl-demo="back">مستخدم عائد</button><button type="button" data-wl-demo="long" aria-pressed="false">اسم مدينة طويل</button></div>\n</aside>'''

css0 = (here / 'v23.css').read_text(encoding='utf-8')
cssb = (here / 'v23b.css').read_text(encoding='utf-8')
css = css0 + cssb
js = (here / 'v23.js').read_text(encoding='utf-8')

for name, before in (('_local', False), ('index', False), ('_beforeA', True)):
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
              " splash:['البداية','الافتتاحية الكحلية','أول فتح فقط: النجمة على الكحلي أقل من ثانيتين ثم تتلاشى عن صورة الترحيب. الكحلي ما يرجع بعدها. الضغط يتخطاها.'],\n welcome:['البداية','الترحيب واختيار المدينة','«مشوارك يبدأ هنا.» بكشف الكلمات، وصورة الرياض معاينة. زر المدينة يفتح ورقة بالمدن الثلاث وتتبدل الصورة بنعومة. «استكشف» تفتح الرئيسية ثم تطلع نافذة الموقع.'],\n")
    s = sub(s, "g1:['splash','onb1','onb2','onb3']", "g1:['splash','welcome']")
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
