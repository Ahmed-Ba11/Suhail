from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
LEG=['بينيدكت','ريشيو','خريستو','كريمري','بيت الفطور','معرض الوحي','حراء','عين زبيدة','برج الساعة']
with sync_playwright() as p:
    b=p.chromium.launch()
    for city in ('riyadh','jeddah','makkah'):
        c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
        pg.goto(U);pg.evaluate(f"localStorage.setItem('suhail.city','{city}');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4300)
        res={}
        for v in ('home','map','plan','journey','chat','section'):
            pg.evaluate(f"location.hash='{v}'");pg.wait_for_timeout(300)
            t=pg.evaluate(f"document.querySelector('[data-view={v}]').innerText+[...document.querySelectorAll('[data-view={v}] img')].map(i=>i.alt+i.src).join()")
            hits=[w for w in LEG if w in t and not (city=='makkah' and w in('حراء','معرض الوحي','عين زبيدة','برج الساعة'))]
            res[v]=hits
        pg.evaluate("location.hash='chat'");pg.wait_for_timeout(300)
        chips=pg.evaluate("[...document.querySelectorAll('[data-chat]')].map(b=>b.textContent.trim())")
        pg.evaluate("document.querySelector('[data-chat]').click()");pg.wait_for_timeout(500)
        ans=pg.evaluate("document.querySelector('#chatLog').innerText")
        print(city,res,chips[:2],'|',ans[:90].replace('\n',' '))
        for v in('map','plan','journey','chat'):
            pg.evaluate(f"location.hash='{v}'");pg.wait_for_timeout(350);pg.screenshot(path=f'docs/shots/{city}-6-{v}.png')
        c.close()
    # F10: simulate keyboard by shrinking viewport height, 10 cycles
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.setItem('suhail.city','riyadh')");pg.goto(U);pg.wait_for_timeout(4300)
    rec=[]
    for i in range(10):
        pg.tap('#hsTa');pg.set_viewport_size({'width':390,'height':520});pg.wait_for_timeout(600)
        pg.keyboard.type('قهوة');pg.wait_for_timeout(300)
        r=pg.evaluate("(()=>{const b=document.querySelector('#hsBar').getBoundingClientRect(),s=document.querySelector('#hsSugg').getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom),innerHeight,Math.round(s.height)]})()")
        ys=[]
        for k in range(5):
            ys.append(pg.evaluate("Math.round(document.querySelector('#hsBar').getBoundingClientRect().top)"));pg.wait_for_timeout(50)
        if i==0:pg.screenshot(path='docs/shots/riyadh-7-search-kb.png')
        pg.click('#hsCancel');pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(600)
        h=pg.evaluate("Math.round(document.querySelector('#hsBar').getBoundingClientRect().top)")
        rec.append((r,len(set(ys)),h))
    for r in rec:print(r)
    b.close()
