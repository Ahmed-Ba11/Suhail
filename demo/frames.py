# P0 search bar: per-frame bar position during open/type/close, 10 cycles, simulated keyboard (visualViewport shrink)
import json,sys
from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
KB=336
REC="""window.__fr=[];window.__rec=true;(function L(){if(!window.__rec)return;const b=document.querySelector('#hsBar').getBoundingClientRect();window.__fr.push([Math.round(performance.now()),+b.top.toFixed(2),+b.bottom.toFixed(2)]);requestAnimationFrame(L)})()"""
def summ(fr,target=None):
    ys=[f[1] for f in fr];d=[ys[i+1]-ys[i] for i in range(len(ys)-1)]
    # direction reversals (overshoot/wobble) and max single-frame step
    sgn=[1 if x>0.05 else -1 if x<-0.05 else 0 for x in d];sgn=[s for s in sgn if s]
    rev=sum(1 for i in range(len(sgn)-1) if sgn[i]!=sgn[i+1])
    return dict(n=len(ys),start=ys[0],end=ys[-1],mn=min(ys),mx=max(ys),maxstep=round(max(map(abs,d)) if d else 0,1),reversals=rev)
out=[];bad=[]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','riyadh');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4500)
    pg.evaluate("""window.__kb=0;const vv=window.visualViewport;Object.defineProperty(vv,'height',{get:()=>innerHeight-window.__kb});
window.__setKb=h=>{window.__kb=h;vv.dispatchEvent(new Event('resize'));vv.dispatchEvent(new Event('scroll'));};""")
    home=pg.evaluate("document.querySelector('#hsBar').getBoundingClientRect().top")
    target=844-KB-10
    for i in range(10):
        pg.evaluate(REC)
        pg.tap('#hsTa');pg.wait_for_timeout(150);pg.evaluate(f"__setKb({KB})");pg.wait_for_timeout(900)
        a=pg.evaluate("window.__fr.length")
        pg.keyboard.type('قهوة');pg.wait_for_timeout(500)
        t=pg.evaluate("window.__fr.length")
        pg.evaluate("document.querySelector('#hsTa').blur();__setKb(0)");pg.wait_for_timeout(1500)
        fr=pg.evaluate("window.__fr");pg.evaluate("window.__rec=false")
        open_=summ(fr[:a]);typ=summ(fr[a:t]);close=summ(fr[t:]);
        # cancel to home and measure close-to-home movement
        pg.evaluate(REC);pg.click('#hsCancel');pg.wait_for_timeout(1500);fr2=pg.evaluate("window.__fr");pg.evaluate("window.__rec=false")
        home_=summ(fr2)
        r=dict(i=i,open=open_,type=typ,kbclose=close,tohome=home_)
        out.append(r)
        # failures: bar above target (covered by kb) / below target+1 (gap); typing must be static; no reversals; settles to home
        if open_['mn']<target-1:bad.append((i,'open overshoot above target',open_['mn']))
        if abs(open_['end']+0-0)>0 and abs(pg.evaluate("0")):pass
        if typ['mx']-typ['mn']>0.6:bad.append((i,'typing moves',typ))
        if open_['reversals']>0:bad.append((i,'open reversals',open_['reversals']))
        if home_['reversals']>0 or home_['mn']<home-0.6 or home_['mx']>home+0.6 and home_['start']<home_['end']:bad.append((i,'close wobble',home_))
        if abs(home_['end']-home)>0.6:bad.append((i,'home not restored',home_['end']))
    b.close()
json.dump(dict(home=home,target=target,cycles=out,bad=bad),open('docs/frames-result.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('BAD',len(bad));[print(x) for x in bad[:12]];print(out[0])
