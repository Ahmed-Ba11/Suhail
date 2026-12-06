from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.setItem('suhail.city','riyadh')");pg.goto(U);pg.wait_for_timeout(4300)
    pg.evaluate("""window.__kb=0;const vv=window.visualViewport;
Object.defineProperty(vv,'height',{get:()=>innerHeight-window.__kb});
window.__setKb=h=>{window.__kb=h;vv.dispatchEvent(new Event('resize'));vv.dispatchEvent(new Event('scroll'));};""")
    B="(()=>{const b=document.querySelector('#hsBar').getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]})()"
    for i in range(10):
        pg.tap('#hsTa');pg.wait_for_timeout(120);pg.evaluate("__setKb(336)")
        ys=[]
        for k in range(8):ys.append(pg.evaluate(B));pg.wait_for_timeout(60)
        pg.keyboard.type('قهوة');pg.wait_for_timeout(500);end=pg.evaluate(B)
        if i==0:pg.screenshot(path='docs/shots/riyadh-7-search-kb.png')
        pg.evaluate("document.querySelector('#hsTa').blur()");pg.evaluate("__setKb(0)");pg.wait_for_timeout(700)
        pg.click('#hsCancel');pg.wait_for_timeout(600);h=pg.evaluate(B)
        print(i,'open-samples',[y[1] for y in ys],'end',end,'target-bottom',844-336-10,'home',h)
    b.close()
