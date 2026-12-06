import sys,json,time
from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
CITIES=['riyadh','jeddah','makkah'];CN={'riyadh':0,'jeddah':1,'makkah':2}
LEG=['بينيدكت','خريستو','كريمري','بيت الفطور']
BAD=['null','undefined','NaN','[object']
SCAN="""(cid)=>{const out=[];const v=document.querySelector('.view.on');if(!v)return ['no active view'];
const t=v.innerText;for(const w of %s)if(t.includes(w))out.push('text:'+w);
for(const w of %s)if(t.includes(w))out.push('legacy:'+w);
for(const i of v.querySelectorAll('img')){const s=i.getAttribute('src')||'';if(i.offsetParent===null)continue;if(i.complete&&i.naturalWidth===0)out.push('broken-img:'+s);
 const m=s.match(/p-(riyadh|jeddah|makkah)_/);if(m&&m[1]!==cid)out.push('wrong-city-img:'+s)}
for(const e of v.querySelectorAll('[data-place]')){const k=e.dataset.place;if(k&&!k.startsWith(cid+'_'))out.push('wrong-city-place:'+k)}
const de=document.documentElement;if(document.querySelector('#screen').scrollWidth>document.querySelector('#screen').clientWidth+1)out.push('hscroll-screen');
for(const e of v.querySelectorAll('.scroll,.page')){if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!=='auto'&&getComputedStyle(e).overflowX!=='scroll')out.push('hscroll:'+e.className)}
for(const e of v.querySelectorAll('.stack,.rail,.hc-in,.lca .bd')){if(e.children.length===0&&e.innerText.trim()===''&&e.offsetHeight>0&&!e.id)out.push('empty-box:'+e.className)}
return out}""" % (json.dumps(BAD),json.dumps(LEG))
issues=[];log=[]
def rec(city,mode,where,probs):
    if isinstance(probs,str):probs=[probs]
    for p in probs:issues.append((city,mode,where,p))
def run(b,city,mode):
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
    errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    sc=lambda w:rec(city,mode,w,pg.evaluate(SCAN,city))
    def lat(sel_js,label):
        r=pg.evaluate("async()=>{const t=performance.now();"+sel_js+";await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return Math.round(performance.now()-t)}");log.append((city,mode,label,r));return r
    if mode=='fresh':
        pg.goto(U);pg.evaluate("localStorage.clear()");pg.goto(U);pg.wait_for_timeout(600)
        if pg.evaluate("document.querySelector('.view.on').dataset.view")!='splash':rec(city,mode,'splash','not on splash')
        pg.wait_for_timeout(3500)
        if pg.evaluate("document.querySelector('.view.on').dataset.view")!='hello':rec(city,mode,'hello','not on hello')
        pg.screenshot(path=f'docs/shots/audit-{city}-{mode}-hello.png')
        pg.evaluate("document.querySelector('#helloGo').click()");pg.wait_for_timeout(5000)
        if pg.evaluate("document.querySelector('.view.on').dataset.view")!='welcome':rec(city,mode,'welcome','not on welcome')
        pg.evaluate("document.querySelector('.w2-city').click()");pg.wait_for_timeout(500)
        pg.evaluate(f"document.querySelector('[data-city=\"{CN[city]}\"]').click()");pg.wait_for_timeout(900)
        pg.evaluate("document.querySelector('[data-close]')&&document.querySelectorAll('[data-close]').forEach(b=>b.offsetParent&&b.click())");pg.wait_for_timeout(500)
        cn=pg.evaluate("document.querySelector('.w2-cta').innerText")
        if {'riyadh':'الرياض','jeddah':'جدة','makkah':'مكة'}[city] not in cn:rec(city,mode,'welcome','cta city mismatch:'+cn)
        pg.screenshot(path=f'docs/shots/audit-{city}-{mode}-welcome.png')
        pg.evaluate("document.querySelector('#wlGo').click()");pg.wait_for_timeout(2200)
        if pg.evaluate("document.querySelector('#whoPop').hidden"):rec(city,mode,'popup','visitor popup not shown')
        else:
            pg.screenshot(path=f'docs/shots/audit-{city}-{mode}-popup.png');pg.evaluate("document.querySelector('[data-rw=visitor]').click()");pg.wait_for_timeout(500)
    else:
        pg.goto(U);pg.evaluate(f"localStorage.clear();localStorage.setItem('suhail.city','{city}');localStorage.setItem('suhail.who','visitor');localStorage.setItem('suhail.onb','d1fix-1')");pg.goto(U);pg.wait_for_timeout(500)
        if pg.evaluate("document.querySelector('.view.on').dataset.view")!='splash':rec(city,mode,'splash','returning user missed splash')
        pg.wait_for_timeout(4000)
    if pg.evaluate("document.querySelector('.view.on').dataset.view")!='home':rec(city,mode,'home','not home: '+pg.evaluate("document.querySelector('.view.on').dataset.view"))
    pg.wait_for_timeout(600)
    src=pg.evaluate("document.querySelector('#hsImg').getAttribute('src')")
    if city not in src:rec(city,mode,'hero','hero image '+src)
    hood=pg.evaluate("document.querySelector('#hsLocT').textContent")
    if {'riyadh':'الرياض','jeddah':'جدة','makkah':'مكة'}[city] not in hood:rec(city,mode,'hood','loc '+hood)
    sc('home');pg.screenshot(path=f'docs/shots/audit-{city}-{mode}-home.png')
    pg.evaluate("document.querySelector('[data-view=home] .scroll').scrollTop=700");pg.wait_for_timeout(300);sc('home-scrolled')
    pg.evaluate("document.querySelector('[data-view=home] .scroll').scrollTop=0")
    if mode=='returning':
      # hood sheet
      pg.evaluate("document.querySelector('#hsLoc').click()");pg.wait_for_timeout(600)
      hs=pg.evaluate("[...document.querySelectorAll('#hoodList .rrow')].map(r=>r.innerText.replace(/\\n/g,' '))")
      pg.evaluate("document.querySelector('[data-pick-hood]')&&document.querySelector('[data-pick-hood]').click()");pg.wait_for_timeout(500)
      if pg.evaluate("document.querySelectorAll('.sheet-layer.on').length"):pg.evaluate("document.querySelectorAll('[data-close]').forEach(b=>b.offsetParent&&b.click())")
      if pg.evaluate("document.querySelector('#hsLocT').textContent").find({'riyadh':'الرياض','jeddah':'جدة','makkah':'مكة'}[city])<0:rec(city,mode,'hood-pick','city changed after hood pick')
      # search 10 cycles
      qs=['قهوة','عشاء','هادئة','مطعم','كافيه']
      for i in range(10):
        pg.evaluate("document.querySelector('#hsTa').focus()");pg.wait_for_timeout(150)
        pg.keyboard.type(qs[i%5]);pg.wait_for_timeout(250)
        pg.evaluate("__hs.run(document.querySelector('#hsTa').value||'قهوة')");pg.wait_for_timeout(1700)
        sc(f'search-results-{i}')
        n=pg.evaluate("document.querySelectorAll('#hsRes .hs-card').length")
        if n==0:rec(city,mode,f'search-{i}','no results')
        else:
          pg.evaluate("document.querySelector('#hsRes .hs-card').click()");pg.wait_for_timeout(700)
          if pg.evaluate("document.querySelector('.view.on').dataset.view")!='place':rec(city,mode,f'search-{i}','place not opened')
          pg.evaluate("document.querySelector('[data-view=place] [data-back]').click()");pg.wait_for_timeout(500)
        pg.evaluate("document.querySelector('#hsCancel').click()");pg.wait_for_timeout(1500)
        y=pg.evaluate("Math.round(document.querySelector('#hsBar').getBoundingClientRect().top)")
        if y!=324:rec(city,mode,f'search-{i}','bar not home y='+str(y))
        pg.evaluate("document.querySelector('#hsTa').value=''")
      # categories
      for cat in ('cafe','restaurant','event','tourism'):
        if not pg.evaluate(f"!!document.querySelector('[data-cat={cat}]')"):rec(city,mode,'cat','missing '+cat);continue
        l=lat(f"document.querySelector('[data-cat={cat}]').click()",'cat-click');pg.wait_for_timeout(600);sc('list-'+cat)
        n0=pg.evaluate("document.querySelectorAll('[data-view=section] .lca').length")
        pg.evaluate("document.querySelector('[data-ls=cheap]').click()");pg.wait_for_timeout(200)
        a=pg.evaluate("[...document.querySelectorAll('[data-view=section] .lca')].map(e=>e.dataset.id)")
        pg.evaluate("document.querySelector('[data-ls=near]').click()")
        pg.evaluate("document.querySelector('.r-fb').click()");pg.wait_for_timeout(500)
        pg.evaluate("document.querySelector('[data-fo]').click();document.querySelector('[data-fc]').click()");pg.wait_for_timeout(200)
        cnt=pg.evaluate("document.querySelector('[data-fapply]').textContent")
        pg.evaluate("document.querySelector('[data-fapply]:not([disabled])')&&document.querySelector('[data-fapply]').click()");pg.wait_for_timeout(500)
        if pg.evaluate("!!document.querySelector('.sheet-layer.on')"):pg.evaluate("document.querySelector('[data-fclear]').click();document.querySelectorAll('[data-close]').forEach(b=>b.offsetParent&&b.click())");pg.wait_for_timeout(400);
        shown=pg.evaluate("document.querySelectorAll('[data-view=section] .lca').length");empty=pg.evaluate("!!document.querySelector('[data-view=section] .empty')")
        sc('list-filtered-'+cat);pg.screenshot(path=f'docs/shots/audit-{city}-list-{cat}.png')
        log.append((city,mode,f'filter {cat}',f'{n0} -> {shown} apply="{cnt.strip()}" empty={empty}'))
        pg.evaluate("document.querySelector('[data-lclear]')&&document.querySelector('[data-lclear]').click()");pg.wait_for_timeout(200)
        # expand + save toggle
        pg.evaluate("document.querySelector('[data-view=section] [data-lcx]')&&document.querySelector('[data-view=section] [data-lcx]').click()");pg.wait_for_timeout(400)
        # place page
        k=pg.evaluate("document.querySelector('[data-view=section] .lca')&&document.querySelector('[data-view=section] .lca').dataset.id")
        if k:
          sv0=pg.evaluate("document.querySelector('[data-view=section] [data-sv]').getAttribute('aria-pressed')")
          pg.evaluate("document.querySelector('[data-view=section] [data-sv]').click()");sv1=pg.evaluate("document.querySelector('[data-view=section] [data-sv]').getAttribute('aria-pressed')")
          pg.evaluate("document.querySelector('[data-view=section] [data-sv]').click()")
          if sv0==sv1:rec(city,mode,'save','toggle no effect '+k)
          lat("document.querySelector('[data-view=section] .lca-hit').click()",'place-open');pg.wait_for_timeout(800);sc('place-'+cat)
          info=pg.evaluate("""(()=>{const v=document.querySelector('[data-view=place]');return {title:v.querySelector('h1').textContent,links:[...v.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),btns:[...v.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>(b.getAttribute('aria-label')||b.textContent).trim()),gm:!!v.querySelector('.r-tools a'),imgs:[...v.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0)}})()""")
          for h in info['links']:
            if not (h.startswith('http') or h.startswith('tel:')):rec(city,mode,'links','bad href '+h+' @'+k)
          if not info['gm']:rec(city,mode,'place-'+cat,'no google maps icon '+k)
          pg.screenshot(path=f'docs/shots/audit-{city}-place-{cat}.png')
          # ask
          q=pg.evaluate("document.querySelector('#aq [data-q]')&&document.querySelector('#aq [data-q]').dataset.q")
          if q:
            pg.evaluate("document.querySelector('#aq [data-q]').click()");pg.wait_for_timeout(1800)
            ans=pg.evaluate("document.querySelector('#aqLog').innerText");
            if len(ans)<8:rec(city,mode,'ask','empty answer '+k)
            if any(x in ans for x in LEG):rec(city,mode,'ask','legacy in answer')
          # similar A->B->C->back
          sim=pg.evaluate("document.querySelectorAll('#plBody .dp-sim [data-place]').length")
          if sim:
            pg.evaluate("document.querySelectorAll('#plBody .dp-sim [data-place]')[0].click()");pg.wait_for_timeout(500);sc('place-similar-B')
            pg.evaluate("document.querySelectorAll('#plBody .dp-sim [data-place]')[0].click()");pg.wait_for_timeout(500)
          # end of page
          pg.evaluate("(()=>{const s=document.querySelector('[data-view=place] .scroll');s.scrollTop=s.scrollHeight})()");pg.wait_for_timeout(300)
          r=pg.evaluate("(()=>{const bar=document.querySelector('#plBar').getBoundingClientRect();const last=[...document.querySelector('.dp-pb').children].pop().getBoundingClientRect();return last.bottom>bar.top})()")
          if r:rec(city,mode,'place-end','last section under bar '+k)
          # all vertical gaps
          gaps=pg.evaluate("(()=>{let p=null;const g=[];for(const c of document.querySelector('.dp-pb').children){const r=c.getBoundingClientRect();if(p!==null)g.push(Math.round(r.top-p));p=r.bottom}return g})()")
          if any(x>40 for x in gaps):rec(city,mode,'place-gaps','gap>40 '+str(gaps)+' '+k)
          pg.evaluate("document.querySelector('[data-view=place] [data-back]').click()");pg.wait_for_timeout(600)
          if pg.evaluate("document.querySelector('.view.on').dataset.view")!='section':rec(city,mode,'back','A->B->C back not list: '+pg.evaluate("document.querySelector('.view.on').dataset.view"))
        pg.evaluate("document.querySelector('[data-view=section] [data-back]').click()");pg.wait_for_timeout(500)
      # hc card dir / map link / save on home
      pg.evaluate("document.querySelector('[data-view=home] .scroll').scrollTop=300")
      hh=pg.evaluate("[...document.querySelectorAll('#homeBody .hc-go')].map(a=>a.getAttribute('href'))")
      if not hh or any(not (h or '').startswith('http') for h in hh):rec(city,mode,'home-hc','bad دلّني hrefs '+str(hh))
      # map / chat / plan / journey
      for v in ('map','chat','plan','journey'):
        pg.evaluate(f"location.hash='{v}'");pg.wait_for_timeout(700);sc(v);pg.screenshot(path=f'docs/shots/audit-{city}-{v}.png')
      pg.evaluate("location.hash='chat'");pg.wait_for_timeout(500)
      for i in range(3):
        pg.evaluate(f"document.querySelectorAll('[data-chat]')[{i}].click()");pg.wait_for_timeout(500)
      sc('chat-after')
      pg.evaluate("location.hash='map'");pg.wait_for_timeout(600)
      for pin in range(min(3,pg.evaluate("document.querySelectorAll('[data-view=map] .pin').length"))):
        pg.evaluate(f"document.querySelector('[data-view=map] .pin[data-pin=\"{pin}\"]').click()");pg.wait_for_timeout(600)
        a=pg.evaluate("document.querySelector('#mapRail .rcard.focus b').textContent");pg.evaluate("document.querySelector('#mapRail .rcard.focus').click()");pg.wait_for_timeout(600)
        t=pg.evaluate("document.querySelector('[data-view=place] h1').textContent")
        if a.strip()!=t.strip():rec(city,mode,'map','pin/card/place mismatch '+a+' vs '+t)
        pg.evaluate("document.querySelector('[data-view=place] [data-back]').click()");pg.wait_for_timeout(500)
    e=[x for x in errs if '404' not in x]
    for x in e:rec(city,mode,'console',x[:120])
    c.close()
with sync_playwright() as p:
    b=p.chromium.launch()
    for city in CITIES:
        for mode in ('fresh','returning'):
            try:run(b,city,mode)
            except Exception as ex:issues.append((city,mode,'EXC',str(ex)[:200]))
    b.close()
seen=[];[seen.append(x) for x in issues if x not in seen]
open('docs/audit-result.json','w',encoding='utf-8').write(json.dumps({'issues':seen,'lat':log},ensure_ascii=False,indent=0))
print('DONE',len(seen))
