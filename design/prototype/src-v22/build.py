# Builds draft 22 from the frozen draft-21 sources. Usage: python build.py
import re, pathlib, shutil
here = pathlib.Path(__file__).parent
root = here.parent
for name in ('_local', 'index'):
    base = here / f'base-{name}.html'
    if not base.exists():
        shutil.copy(root / f'{name}.html', base)

def sub(s, old, new, count=1):
    assert old in s, 'missing: ' + old[:70]
    return s.replace(old, new, count)

def block(s, start, end, new):
    i = s.index(start); j = s.index(end, i)
    return s[:i] + new + s[j:]

HOME = '''<!-- HOME -->
<section class="view" data-view="home" data-tab="0">
<div class="scroll"><div class="page">
<header class="stack g1">
<h1 class="t-title" id="greet">أهلاً، <span class="sw">نورت مكة</span></h1>
<div class="row" style="min-height:44px"><button id="originBtn" data-sheet="origin" class="row g1" style="border:none;background:none;padding:0;height:44px;cursor:pointer;font-size:14px;color:var(--muted)"><svg class="ic s16"><use href="#i-pin"/></svg><span id="originLbl">العزيزية</span><span id="whoPart" hidden><span aria-hidden="true"> · </span><span id="whoLbl">زائر</span></span><svg class="ic s16"><use href="#i-down"/></svg></button>
<span id="whoAsk" hidden></span></div>
</header>
<div class="row g2" style="margin-top:var(--s2)"><button class="ask glass rim" data-go="chat" style="flex:1;min-width:0"><span class="mark"><img src="img/suhail-star.png" alt=""></span><span style="flex:1">اوصف لي طلعتك، وأنا أدلّك</span></button><button class="ib lg glass rim press" data-sheet="filter" aria-label="الترتيب والتصفية"><svg class="ic"><use href="#i-filter"/></svg></button></div>
<span class="sortLbl sortLbl-src" hidden>الأقرب</span>
<div id="homeBody" class="stack"></div>
</div></div>
<div class="fade"></div>
</section>

'''
PLACE = '''<!-- PLACE -->
<section class="view" data-view="place" data-status="light" data-tab="-1">
<div class="scroll" id="plBody"></div>
<div class="row between topbar" id="placeTop" style="position:absolute;top:56px;right:var(--m);left:var(--m);z-index:5"><button class="ib gphoto rim press" data-back aria-label="رجوع"><svg class="ic s20"><use href="#i-back"/></svg></button><button class="ib gphoto rim press" aria-label="احفظ" data-toast="انحفظ في محفوظاتك"><svg class="ic s20"><use href="#i-save"/></svg></button></div>
<div class="fade"></div>
<div class="bar" id="plBar"><button class="bp" style="flex:1" data-dir=""><svg class="ic f s20"><use href="#i-go"/></svg>دلّني</button><button class="ask-btn glass rim press" data-ask-jump><img src="img/suhail-star.png" alt="">اسألني</button></div>
</section>

'''
DEMO = '''<h2>جرّب حالة المستخدم</h2><div class="states">''' + ''.join(
    f'<button type="button" data-state-demo="{k}" aria-pressed="{str(k=="new").lower()}">{v}</button>' for k, v in [
        ('new', 'جديد'), ('noloc', 'رفض الموقع'), ('filtered', 'صفّى'), ('asked', 'سأل سهيل'), ('back', 'عائد'),
        ('loading', 'تحميل'), ('empty', 'لا نتائج'), ('offline', 'بدون إنترنت'), ('stress', 'اسم طويل'), ('reset', 'من جديد')]) + '</div>\n</aside>'

css = (here / 'v22.css').read_text(encoding='utf-8')
js = (here / 'v22.js').read_text(encoding='utf-8')

for name in ('_local', 'index'):
    s = (here / f'base-{name}.html').read_text(encoding='utf-8').replace('\r\n', '\n')
    s = sub(s, '\n</style>', css + '\n</style>')
    s = block(s, '<!-- HOME -->', '<!-- PLACE -->', HOME)
    s = block(s, '<!-- PLACE -->', '<!-- JOURNEY -->', PLACE)
    s = sub(s, '</aside>', DEMO)
    # wording: cheapest / most expensive
    s = sub(s, 'data-sort="الأرخص"', 'data-sort="الأقل سعراً"'); s = sub(s, 'السعر: من الأرخص', 'الأقل سعراً')
    s = sub(s, 'data-sort="الأغلى"', 'data-sort="الأعلى سعراً"'); s = sub(s, 'السعر: من الأغلى', 'الأعلى سعراً')
    s = sub(s, 'data-close data-toast="عرضنا 18 مكان"', 'id="filterApply" data-close data-toast="عرضنا 18 مكان"')
    # no popup before content
    s = sub(s, "if(!k&&!asked&&current==='home'){asked=true;setTimeout(()=>$('#whoDlg').classList.add('on'),700);}", '')
    s = sub(s, "segInit('typeSeg');", '')
    s = sub(s, "if(o)show('place');", "if(o)openPlace(o.dataset.open);")
    s = sub(s, "const d=e.target.closest('[data-dir]');if(d){e.stopPropagation();openSheet('maps');return;}", '')
    s = sub(s, "'<span class=\"ag-btn main\" data-dir>", "'<span class=\"ag-btn main\" data-dir>") if False else s
    s = sub(s, 'class="ag-btn main" data-dir>', 'class="ag-btn main" data-dir="\'+k+\'">')
    s = sub(s, "'السعر وكم يدفع الزوار عادة، و«اسألني عن المكان» بجواب ومصدر.'", "'كل معلومة مرتبة، و«اسألني عن المكان» يجاوب داخل الصفحة ويعرض الإجراء، وتحتها أماكن تشبهه.'")
    s = sub(s, "'«أهلاً، نورت مكة» مع الحي، وحقل سهيل، وبطاقات تبدأ من الهامش نفسه.'", "'ممتلئة من أول ثانية: التصنيفات، القريب المفتوح، أبرز مكة. بدّل حالة المستخدم من القائمة. (صفحة التصنيف في الدفعة ٢، فالضغط عليها يفتح الخريطة أو القسم.)'")
    s = sub(s, "}\nconst start=(location.hash||'').slice(1)", js + "}\nconst start=(location.hash||'').slice(1)")
    s = s.replace('السعر من الأرخص', 'الأقل سعراً')
    (root / f'{name}.html').write_text(s, encoding='utf-8', newline='\n')
    print(name, len(s))
