# P0 search bar v2: per-frame bar vs keyboard top. Keyboard animated progressively (iOS-like 280ms ease-out) or one-shot.
import json,sys
from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html';KB=336;MODE=sys.argv[1] if len(sys.argv)>1 else 'prog';TAG=sys.argv[2] if len(sys.argv)>2 else 'x'
INIT="""window.__kb=0;const vv=window.visualViewport;Object.defineProperty(vv,'height',{get:()=>innerHeight-window.__kb});
const fire=()=>{vv.dispatchEvent(new Event('resize'));vv.dispatchEvent(new Event('scroll'))};
window.__setKb=(h,prog)=>{if(!prog){window.__kb=h;fire();return}const a=window.__kb,t0=performance.now(),D=280;(function s(){const k=Math.min(1,(performance.now()-t0)/D),e=1-Math.pow(1-k,3);window.__kb=Math.round(a+(h-a)*e);fire();if(k<1)requestAnimationFrame(s)})()};
window.__fr=[];window.__rec=false;(function L(){if(window.__rec){const b=document.querySelector('#hsBar').getBoundingClientRect();window.__fr.push([performance.now(),b.top,b.bottom,innerHeight-window.__kb])}requestAnimationFrame(L)})()"""
def an(fr,label):
    if len(fr)<2:return dict(label=label,n=len(fr))
    tops=[f[1] for f in fr];d=[tops[i+1]-tops[i] for i in range(len(tops)-1)]
    sg=[1 if x>0.3 else -1 if x<-0.3 else 0 for x in d];sg=[s for s in sg if s]
    rev=sum(1 for i in range(len(sg)-1) if sg[i]!=sg[i+1])
    overlap=max(max(0,f[2]-f[3]) for f in fr)
    return dict(label=label,n=len(fr),start=round(tops[0],1),end=round(tops[-1],1),reversals=rev,maxstep=round(max(map(abs,d)),1),overlap=round(overlap,1))
res=[];bad=[]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','riyadh');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4500)
    pg.evaluate(INIT);prog=MODE=='prog'
    for i in range(10):
        pg.evaluate("window.__fr=[];window.__rec=true")
        pg.tap('#hsTa');pg.wait_for_timeout(120);pg.evaluate(f"__setKb({KB},{str(prog).lower()})");pg.wait_for_timeout(1000)
        o=an(pg.evaluate("window.__fr"),'open');pg.evaluate("window.__rec=false")
        pg.keyboard.type('قهوة');pg.wait_for_timeout(300)
        pg.evaluate("window.__fr=[];window.__rec=true");pg.keyboard.type('هادية');pg.wait_for_timeout(500)
        t=an(pg.evaluate("window.__fr"),'type');pg.evaluate("window.__rec=false")
        pg.evaluate("window.__fr=[];window.__rec=true")
        pg.click('#hsCancel');pg.evaluate(f"__setKb(0,{str(prog).lower()})");pg.wait_for_timeout(1500)
        cl=an(pg.evaluate("window.__fr"),'close');pg.evaluate("window.__rec=false")
        res.append((o,t,cl))
        if o['reversals']:bad.append((i,'open reversals',o))
        if o['overlap']>1:bad.append((i,'open covered by kb',o))
        if t['n']>1 and abs(t['start']-t['end'])>0.6:bad.append((i,'typing moves',t))
        if t['n']>1 and t['maxstep']>0.6:bad.append((i,'typing step',t))
        if cl['reversals']:bad.append((i,'close reversals',cl))
        if cl['overlap']>1:bad.append((i,'close covered',cl))
        if abs(cl['end']-324)>0.6:bad.append((i,'close not home',cl))
    b.close()
json.dump(dict(mode=MODE,cycles=res,bad=bad),open(f'docs/frames2-{TAG}-{MODE}.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(MODE,'BAD',len(bad));[print(x) for x in bad[:6]];print(res[0])
