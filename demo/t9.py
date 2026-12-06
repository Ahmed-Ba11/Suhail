from playwright.sync_api import sync_playwright
J="""(()=>{const s=document.querySelector('.w2-slot');const sp=[...s.children].map(x=>{const cs=getComputedStyle(x);return [x.textContent,[...x.textContent].map(c=>c.charCodeAt(0).toString(16)).join(' '),cs.fontFamily,cs.fontWeight,cs.fontFeatureSettings,cs.letterSpacing,cs.fontSize]});return sp})()"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,url in (('orig','http://localhost:8770/design/prototype/index.html'),('demo','http://localhost:8770/demo/index.html')):
        pg=b.new_page();pg.goto(url+'#welcome');pg.evaluate("localStorage.clear()");pg.goto(url+'#welcome');pg.wait_for_timeout(2500)
        print(name,pg.evaluate(J))
