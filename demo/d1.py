# D1: applies approved matrix items on top of the v24 baseline build. Usage: python d1.py  (after: cd src && python build.py)
import pathlib, re
here = pathlib.Path(__file__).parent

def sub(s, old, new, count=1):
    assert old in s, 'missing: ' + old[:90]
    return s.replace(old, new, count)

def block(s, start, end, new, keep_end=True):
    i = s.index(start); j = s.index(end, i)
    return s[:i] + new + (s[j:] if keep_end else s[j+len(end):])

def a23_shell(s):
    """A23: remove prototype shell (side index, iPhone frame, island, fake status bar, captions). UI fills the Artifact."""
    s = sub(s, '<meta charset="utf-8">\n<title>بروتوتايب سهيل</title>', '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>سهيل</title>')
    s = block(s, '<aside class="index"', '</aside>', '', keep_end=False)
    s = sub(s, '<div class="island" aria-hidden="true"></div>', '')
    s = sub(s, '<p class="caption" id="caption"></p>', '')
    # side-index builder: no #g1..#g4 lists anymore
    s = sub(s, "for(const [g,ids] of Object.entries(groups)){const ol=$('#'+g);", "for(const [g,ids] of Object.entries(groups)){const ol=$('#'+g);if(!ol)continue;")
    s = sub(s, "cap.textContent=", "cap&&(cap.textContent=")
    s = sub(s, "cap&&(cap.textContent=screens[id]?screens[id][2]:''", "cap&&(cap.textContent=screens[id]?screens[id][2]:'')")
    css = '''
/* D1 A23: no prototype shell — the app fills the Artifact */
html,body{height:100%;overflow:hidden}
body{padding:0!important;background:var(--bg)}
.stage{display:block;min-height:0;height:100%;padding:0;gap:0}
.phone-wrap{display:block;height:100%}
.phone{width:100%;max-width:480px;height:100%;margin:0 auto;padding:0;border-radius:0;background:none;box-shadow:none;transform:none!important}
.phone::before,.phone::after{display:none}
.screen{width:100%;height:100%;height:100dvh;border-radius:0}
.status,.home-ind{display:none}
'''
    return sub(s, '\n</style>', css + '\n</style>')

import sys, shutil
sys.path.insert(0, str(here / 'd1'))
import data as d1data

def a01_a03_home_search(s):
    """A01 hero-r3, A02 star in the bar, A03 search model A (src-v25/app.html), one dataset (real places merged into AGP/X)."""
    main = here.parent.parent.parent.parent / 'design/prototype/src-v25/hero-photos/soft'
    for c in ('riyadh', 'jeddah', 'makkah'):
        dst = here / 'img' / f'hero-{c}.jpg'
        if not dst.exists(): shutil.copyfile(main / f'{c}-l.jpg', dst)
    s = sub(s, 'function renderPlace(k){', '/* D1: real places in the v24 schema (d1/data.py) */\n' + d1data.js() + 'function renderPlace(k){')
    s = sub(s, '\n</style>', (here / 'd1/home-search.css').read_text(encoding='utf-8') + '\n</style>')
    s = sub(s, "const savedCity=store.get('suhail.city');", (here / 'd1/home-search.js').read_text(encoding='utf-8') + "\nconst savedCity=store.get('suhail.city');")
    return s

def a08_a10_a18_place(s):
    """A08 facts row, A09 place page (cards-v2 order + dock), A10 ask block kept per place, A18 real links only."""
    core = (here.parent / 'design/prototype/src-v25/app-core-v2.js').read_text(encoding='utf-8')
    core = core[core.index('/* ---- place hours'):core.index('/* clear glass')].replace('export ', '')
    js = (here / 'd1/place.js').read_text(encoding='utf-8').replace('/*@@CORE@@*/', core)
    s = sub(s, '\n</style>', (here / 'd1/place.css').read_text(encoding='utf-8') + '\n</style>')
    return sub(s, "const savedCity=store.get('suhail.city');", js + "\nconst savedCity=store.get('suhail.city');")

def a11_a22_glass(s):
    """A11 light glass family, navy only for دلّني; A22 baseline motion kept."""
    return addcss(s, 'glass.css')

def addcss(s, name):
    return sub(s, '\n</style>', (here / 'd1' / name).read_text(encoding='utf-8') + '\n</style>')

def addjs(s, name, text=None):
    js = text if text is not None else (here / 'd1' / name).read_text(encoding='utf-8')
    return sub(s, "const savedCity=store.get('suhail.city');", js + "\nconst savedCity=store.get('suhail.city');")

def a04_a06_cards(s):
    """A04 category cards one size, kashida room; A06 list card model A."""
    return addjs(addcss(s, 'cards.css'), 'cards.js')

def a12_a17_ux(s):
    """A12 filter sheet, A13 city title, A15 demo start point, A16 خطاك entry, A17 back closes layer first. A14 verified as is."""
    s = sub(s, '<h2 class="t-head sw">اختر مدينة</h2>', '<h2 class="t-head sw">اختر مدينتك</h2>')
    return addjs(addcss(s, 'ux.css'), 'ux.js')

def r_patch(s):
    """D1-R: returning user still sees the navy splash; visitor popup replaces the system alert; place→place is a replace (back never walks through places); city-pure home/list/map."""
    s = sub(s, "function wlLeaveSplash(){if(current!=='splash')return;clearTimeout(wlT);wlPreload();status.classList.remove('light');",
      "function wlLeaveSplash(){if(current!=='splash')return;clearTimeout(wlT);wlPreload();status.classList.remove('light');"+"\n"+" if(WL.ret){WL.ret=false;WL.ci=Math.max(0,CITIES.findIndex(c=>c.id===store.get('suhail.city')));applyCity();renderHome();wlFade('splash','home',wlRM()?0:420);return;}")
    s = sub(s, "$('#sysAlert').classList.add('on');const b=$('#sysAlert .sa-b.strong');if(b)b.focus({preventScroll:true});", "window.__whoPop&&__whoPop();")
    s = sub(s, "if(current==='place'){PL.stack.push(PL.k);renderPlace(k);}", "if(current==='place'){renderPlace(k);{const sc=views.place.querySelector('.scroll');if(sc)sc.scrollTop=0;}}")
    s = sub(s, "if(!location.hash.slice(1)&&savedCity){window.__wlRet=true;WL.ci=Math.max(0,CITIES.findIndex(c=>c.id===savedCity));applyCity();renderHome();show('home',false);}", "/* N01: onboarding is tied to a version flag. Until a user finishes the flow of this version, a saved city or a #screen left in the link must not skip splash → hello → welcome → city. */\nconst ONB_V='d1fix-1';if(store.get('suhail.onb')!==ONB_V){if(location.hash){try{history.replaceState(null,'',location.pathname+location.search);}catch(e){location.hash='';}}}else if(!location.hash.slice(1)&&savedCity){WL.ret=true;}")
    s = sub(s, "function wlGo(){if(current!=='welcome')return;store.set('suhail.city',CITIES[WL.ci].id);", "function wlGo(){if(current!=='welcome')return;store.set('suhail.city',CITIES[WL.ci].id);store.set('suhail.onb','d1fix-1');")
    s = addcss(addcss(addcss(addcss(s, 'r.css'), 'map.css'), 'brain.css'), 'journey.css')
    return addjs(addjs(addjs(addjs(addjs(s, 'map.js'), 'r.js'), 'r2.js'), 'journey.js'), 'brain.js')

def d4_patch(s):
    """D4-A5: no strip reserved for the removed fake status bar; headers start at the safe area."""
    top = 'calc(env(safe-area-inset-top,0px) + 12px)'
    for old in ('style="position:absolute;top:56px;right:var(--m);left:var(--m);z-index:5"', 'style="position:absolute;top:56px;right:0;left:0;z-index:5"'):
        assert old in s, old
        s = s.replace(old, old.replace('top:56px', 'top:' + top))
    s = sub(s, 'style="position:absolute;top:172px;right:var(--m);left:var(--m)', 'style="position:absolute;top:calc(env(safe-area-inset-top,0px) + 128px);right:var(--m);left:var(--m)')
    s = sub(s, 'style="padding-top:116px;padding-bottom:150px"', 'style="padding-top:calc(env(safe-area-inset-top,0px) + 80px);padding-bottom:150px"')
    s = addjs(s, 'mind.js')
    s = addjs(s, 'finale.js')
    for n in ('khotak', 'recap', 'guide'):
        s = addjs(addcss(s, n + '.css'), n + '.js')
    return addcss(s, 'd4.css')

def r_fonts(s):
    """D1-R F01: the original prototype never shipped the Black face (404), so weight 900 rendered with the Bold face and a visible kashida. Black has no stretched tatweel, so we match the original: drop the broken url and let the embedded Bold serve 700-900."""
    s = sub(s, '@font-face{font-family:"Thmanyah Serif";src:url(fonts/thmanyahserifdisplay-Black.woff2) format("woff2");font-weight:900;font-display:swap}', '')
    m = re.search(r'(@font-face\{font-family:"Thmanyah Serif";src:url\(data:font/woff2;base64,[A-Za-z0-9+/=]+\) format\("woff2"\);font-weight:)700', s)
    assert m
    return s[:m.end(1)] + '700 900' + s[m.end():]

def ds_layer(s):
    """D1-V2: one token + component layer (ds.css) loaded last."""
    return addcss(s, 'ds.css')

PATCHES = [a23_shell, a01_a03_home_search, a08_a10_a18_place, a11_a22_glass, a04_a06_cards, a12_a17_ux, r_patch, r_fonts, ds_layer, d4_patch]

s = (here / 'base.html').read_text(encoding='utf-8')
# D5: demo/d1/ds.css is the only place tokens are defined; base.html is local (gitignored) and may be regenerated with its own :root blocks
s = re.sub(r'(?m)^:root\{[^}]*\}[ 	]*$', '/* tokens: demo/d1/ds.css */', s)
for p in PATCHES:
    s = p(s)
(here / 'index.html').write_text(s, encoding='utf-8', newline='\n')
print('demo/index.html', len(s), [p.__name__ for p in PATCHES])
