from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','jeddah');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4500)
    for i in range(6):
        r=pg.evaluate("""()=>{const o={};let t=performance.now();window.__hs.setView('search');o.setViewSearch=+(performance.now()-t).toFixed(1);
          t=performance.now();document.body.offsetHeight;o.layout=+(performance.now()-t).toFixed(1);return o}""")
        pg.wait_for_timeout(500)
        r2=pg.evaluate("""()=>{const o={};let t=performance.now();window.__hs.cancel();o.cancel=+(performance.now()-t).toFixed(1);t=performance.now();document.body.offsetHeight;o.layout=+(performance.now()-t).toFixed(1);return o}""")
        pg.wait_for_timeout(500);print(r,r2)
    b.close()
