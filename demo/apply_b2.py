import pathlib
H = pathlib.Path(__file__).parent

def edit(p, pairs):
    f = H / p
    s = f.read_text(encoding='utf-8')
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    f.write_text(s, encoding='utf-8', newline='\n')

s = (H / 'd1/home-search.js').read_text(encoding='utf-8')

# 1) geometry: top-anchored bar in search/results; kb only trims the content area
i = s.index('function barY(')
j = s.index('/* ---- search (app-core.js')
s = s[:i] + '''function barY({view,heroY,scrollTop,topY}){
  /* top-anchored: the field never follows the keyboard. Home keeps the hero position. */
  return view==="home"?heroY-scrollTop:topY;}
''' + s[j:]

# 2) geo/apply/place/onVV/focus: single measurement (visualViewport -> --kb), rAF-coalesced, no waits
i = s.index('/* ---- bar position: ONE source')
j = s.index('function setView(v)')
s = s[:i] + '''/* ---- top-anchored search (D1-V2 §4): the bar moves once (home -> top) and stays. The keyboard only trims the content area below it (--kb). ONE source: visualViewport, written in rAF. ---- */
const TOP_Y=12;
function geo(){const barH=bar.offsetHeight;let kb=0;
  if(touch){const vv=window.visualViewport;kb=kbHeight(window.innerHeight,vv);}
  return{view:S.view,heroY:HERO_Y,scrollTop:HS.scrollTop||0,topY:TOP_Y,barH,kb};}
function apply(){S.raf=0;const mode=S.mode;S.mode=null;
  const g=geo(),y=barY(g);
  bar.style.transition=mode==="none"?"none":"";
  bar.style.transform=`translate3d(0,${y}px,0)`;
  HV.style.setProperty("--hsTop",(y+g.barH+10)+"px");
  HV.style.setProperty("--kb",(S.view==="home"?0:g.kb)+"px");}
const RANK={none:0,kb:1,view:2};
function place(mode){if(S.mode==null||RANK[mode]>RANK[S.mode])S.mode=mode;if(!S.raf)S.raf=requestAnimationFrame(apply);}
const vv=window.visualViewport;
const onVV=()=>place("none");
vv&&vv.addEventListener("resize",onVV);vv&&vv.addEventListener("scroll",onVV);
window.addEventListener("resize",()=>place("none"));
new ResizeObserver(()=>place("none")).observe(bar);
HS.addEventListener("scroll",()=>{if(S.view==="home")place("none");},{passive:true});
const clearPending=()=>{};

''' + s[j:]

s = s.replace('''  /* leaving search with the keyboard still up: let the keyboard-close event move the bar once */
  if(v==="results"&&touch&&geo().kb>0){setTimeout(()=>place("kb"),500);return;}
''', '')
s = s.replace('''  if(S.mounted&&!S.pendingKb){S.mode="none";cancelAnimationFrame(S.raf);S.raf=0;apply();}''', '''  if(S.mounted){place("none");}''')
i = s.index('/* iOS 26: offsetTop may stay')
j = s.index("ta.addEventListener('input'")
s = s[:i] + '''/* the field is already at the top when it is focused: focus comes straight from the tap (no timers, no waiting for the keyboard) */
ta.addEventListener('focus',()=>{if(S.view==="home")setView("search");});
''' + s[j:]
s = s.replace('window.__hs={S,setView,cancel,run,place,geo,barY,showList};', 'window.__hs={S,setView,cancel,run,place,geo,barY,showList,TOP_Y};')
(H / 'd1/home-search.js').write_text(s, encoding='utf-8', newline='\n')

# CSS: suggestions and results live BELOW the bar and above the keyboard
c = (H / 'd1/home-search.css').read_text(encoding='utf-8')
def rep(a, b):
    global c
    assert a in c, a[:80]
    c = c.replace(a, b, 1)
rep(".hs-sugg{position:absolute;inset-inline:0;top:0;height:0;z-index:20;", ".hs-sugg{position:absolute;inset-inline:0;top:var(--hsTop,76px);bottom:var(--kb,0px);z-index:20;")
rep(".hs-sugg>.hs-sheet{margin-top:auto}", ".hs-sugg>.hs-sheet{margin-top:0}")
rep(".hs-res{position:absolute;inset:0;z-index:15;", ".hs-res{position:absolute;inset-inline:0;top:var(--hsTop,76px);bottom:var(--kb,0px);z-index:15;")
rep(".hs-rbody{padding:0 16px var(--barSpace,140px)}", ".hs-rbody{padding:0 16px 24px}")
(H / 'd1/home-search.css').write_text(c, encoding='utf-8', newline='\n')
print('ok')
