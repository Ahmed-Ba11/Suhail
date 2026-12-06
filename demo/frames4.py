# D1-V2 motion note: the whole journey 10x, bar + pill rect recorded every frame.
# home -> search -> type -> send -> result -> place -> back -> follow-up -> close.
# Reject: any reversal of the bar's travel, any pill width change after the first frame, any jump bigger than the curve allows.
import json,sys
from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html';KB=336
INIT="""window.__kb=0;const vv=window.visualViewport;Object.defineProperty(vv,'height',{get:()=>innerHeight-window.__kb});
const fire=()=>{vv.dispatchEvent(new Event('resize'));vv.dispatchEvent(new Event('scroll'))};
window.__setKb=(h,prog)=>{if(!prog){window.__kb=h;fire();return}const a=window.__kb,t0=performance.now(),D=280;(function s(){const k=Math.min(1,(performance.now()-t0)/D),e=1-Math.pow(1-k,3);window.__kb=Math.round(a+(h-a)*e);fire();if(k<1)requestAnimationFrame(s)})()};
window.__fr=[];window.__rec=false;window.__ph='';window.__ev=0;['pointerdown','click'].forEach(t=>document.addEventListener(t,()=>{window.__ev=performance.now()},true));
(function L(ts){if(window.__rec){const b=document.querySelector('#hsBar').getBoundingClientRect(),a=document.querySelector('#hsAsk').getBoundingClientRect();
window.__fr.push([ts||performance.now(),b.top,b.height,a.left,a.width,a.height,window.__ph,window.__ev])}requestAnimationFrame(L)})()"""

def bez(t,x1=.23,y1=1,x2=.32,y2=1):
    lo,hi=0.0,1.0
    for _ in range(40):
        m=(lo+hi)/2;x=3*(1-m)**2*m*x1+3*(1-m)*m*m*x2+m**3
        if x<t:lo=m
        else:hi=m
    m=(lo+hi)/2;return 3*(1-m)**2*m*y1+3*(1-m)*m*m*y2+m**3
def fitres(f,D=280):
    """time-aware: the bar must follow the declared curve from some start time; returns (max residual px, ms from event to first movement)"""
    a,z=f[0][1],f[-1][1];dist=z-a
    if abs(dist)<50:return None
    mv=[x for x in f if abs(x[1]-a)>0.5]
    if not mv:return None
    first=mv[0][0];best=1e9
    for off in range(0,200):
        t0=first-off
        # time-domain error: every frame must lie on the curve within +-8 ms (half a frame at 60 Hz)
        worst=0
        for x in f:
            p=x[1];e=min(abs(p-(a+dist*bez(min(1,max(0,(x[0]+d-t0)/D))))) for d in range(-8,9,2))
            worst=max(worst,e)
        best=min(best,worst)
    return round(best,1),round(first-mv[0][7],0) if mv[0][7] else None

def seg(fr,ph):
    f=[x for x in fr if x[6]==ph]
    if len(f)<2:return dict(ph=ph,n=len(f))
    tops=[x[1] for x in f];d=[tops[i+1]-tops[i] for i in range(len(tops)-1)]
    sg=[1 if x>0.3 else -1 if x<-0.3 else 0 for x in d];sg=[s for s in sg if s]
    return dict(ph=ph,n=len(f),start=round(tops[0],1),end=round(tops[-1],1),rev=sum(1 for i in range(len(sg)-1) if sg[i]!=sg[i+1]),
      maxstep=round(max(abs(x) for x in d),1),w=round(max(x[4] for x in f)-min(x[4] for x in f),2),h=round(max(x[5] for x in f)-min(x[5] for x in f),2),
      barh=round(max(x[2] for x in f)-min(x[2] for x in f),2),fit=fitres(f))
bad=[];runs=[];RAW={}
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','jeddah');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4500)
    pg.evaluate(INIT)
    V="document.querySelector('.view.on').dataset.view"
    def P(n):pg.evaluate(f"window.__ph='{n}'")
    for i in range(int(sys.argv[1]) if len(sys.argv)>1 else 30):
        pg.evaluate("window.__ph='pre';window.__fr=[];window.__rec=true")
        P('open');pg.tap('#hsAsk');pg.wait_for_timeout(450)
        P('kb-show');pg.evaluate("__setKb(336,true)");pg.wait_for_timeout(450)
        P('type');pg.keyboard.type('قهوة هادية');pg.wait_for_timeout(250)
        P('send');pg.keyboard.press('Enter');pg.wait_for_timeout(2600)
        P('kb-hide');pg.evaluate("document.activeElement.blur();__setKb(0,true)");pg.wait_for_timeout(450)
        P('place');pg.evaluate("document.querySelector('#hsRes .hs-card').click()");pg.wait_for_timeout(700)
        P('back');pg.evaluate("document.querySelector('[data-view=place] [data-back]').click()");pg.wait_for_timeout(700)
        P('followup');pg.tap('#hsAsk');pg.wait_for_timeout(450)
        P('kb-show2');pg.evaluate("__setKb(336,true)");pg.wait_for_timeout(450)
        P('close');pg.evaluate("document.activeElement.blur();__setKb(0,true)");pg.click('#hsCancel');pg.wait_for_timeout(800)
        pg.evaluate("window.__rec=false")
        fr=pg.evaluate("window.__fr");RAW[i]=fr;s=[seg(fr,n) for n in ('open','kb-show','type','send','kb-hide','place','back','followup','kb-show2','close')]
        runs.append(s)
        for x in s:
            if x.get('n',0)<2:continue
            if x['ph'] in('open','close') and x['rev']:bad.append((i,'reversal',x))
            if x['ph'] not in('open','close') and x['rev']:bad.append((i,'bar moved/reversed',x))
            if x['w']>0.6 or x['h']>0.6:bad.append((i,'pill size changed',x))
            if x['ph'] in('open','close') and (x.get('fit') is None or x['fit'][0]>4):bad.append((i,'off-curve (jump/bounce)',x))
        if pg.evaluate(V)!='home':bad.append((i,'did not return home',pg.evaluate(V)))
    b.close()
json.dump(dict(runs=runs,bad=bad,errs=errs,raw={i:RAW[i] for i in set(b[0] for b in bad)}),open('docs/frames4-journey.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('BAD',len(bad),'errs',errs[:2]);[print(x) for x in bad[:8]];[print(x) for x in runs[0]]
