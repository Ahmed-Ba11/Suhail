# D1-V2 §4.7: top-anchored search. per-frame bar top + content-area bottom vs keyboard top. 10 cycles, kb progressive and one-shot.
import json,sys
from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html';KB=336;MODE=sys.argv[1] if len(sys.argv)>1 else 'prog'
INIT=open('demo/frames2.py',encoding='utf-8').read().split('INIT="""')[1].split('"""')[0].replace("document.querySelector('#hsBar').getBoundingClientRect();window.__fr.push([performance.now(),b.top,b.bottom,innerHeight-window.__kb])","document.querySelector('#hsBar').getBoundingClientRect();const a=document.querySelector('.hs-search #hsSugg,.hs-results #hsRes');const ab=a?a.getBoundingClientRect().bottom:0;window.__fr.push([performance.now(),b.top,b.bottom,innerHeight-window.__kb,ab])")
def an(fr,label,settled_from=0):
    tops=[f[1] for f in fr[settled_from:]]
    d=[tops[i+1]-tops[i] for i in range(len(tops)-1)]
    sg=[1 if x>0.3 else -1 if x<-0.3 else 0 for x in d];sg=[s for s in sg if s]
    return dict(label=label,n=len(fr),start=round(fr[0][1],1),end=round(fr[-1][1],1),rev=sum(1 for i in range(len(sg)-1) if sg[i]!=sg[i+1]),
      spread_after=round(max(tops)-min(tops),2),cover=round(max(0,max((f[4]-f[3]) for f in fr if f[4])),1) if any(f[4] for f in fr) else 0)
bad=[];res=[]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','riyadh');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4500)
    pg.evaluate(INIT);prog=str(MODE=='prog').lower()
    for i in range(10):
        pg.evaluate("window.__fr=[];window.__rec=true")
        pg.tap('#hsAsk');pg.wait_for_timeout(500)            # open: ONE move home->top
        o=an(pg.evaluate("window.__fr"),'open')
        focus=pg.evaluate("document.activeElement&&document.activeElement.id")
        pg.evaluate("window.__fr=[]");pg.evaluate(f"__setKb({KB},{prog})");pg.wait_for_timeout(700)   # keyboard shows: bar must not move
        k=an(pg.evaluate("window.__fr"),'kb-show')
        pg.evaluate("window.__fr=[]");pg.keyboard.type('قهوة هادية');pg.wait_for_timeout(300);t=an(pg.evaluate("window.__fr"),'type')
        pg.evaluate("window.__fr=[]");pg.evaluate(f"document.activeElement.blur();__setKb(0,{prog})");pg.wait_for_timeout(700)  # keyboard hides: bar must not move
        h=an(pg.evaluate("window.__fr"),'kb-hide')
        pg.evaluate("window.__fr=[]");pg.click('#hsCancel');pg.wait_for_timeout(900);cl=an(pg.evaluate("window.__fr"),'close')
        pg.evaluate("window.__rec=false")
        res.append((o,k,t,h,cl))
        if focus!='hsTa':bad.append((i,'no focus from tap',focus))
        if o['end']>13 or o['rev']:bad.append((i,'open',o))
        for x in (k,t,h):
            if x['spread_after']>0.6:bad.append((i,'bar moved',x))
            if x['cover']>4:bad.append((i,'area under keyboard',x))
        if abs(cl['end']-324)>0.6 or cl['rev']:bad.append((i,'close',cl))
    b.close()
json.dump(dict(mode=MODE,res=res,bad=bad,errs=errs),open(f'docs/frames3-{MODE}.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(MODE,'BAD',len(bad),'errs',errs[:2]);[print(x) for x in bad[:6]];print(res[0])
