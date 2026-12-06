import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
out='docs/shots/'
with sync_playwright() as p:
    b=p.chromium.launch(); 
    for city in ('riyadh','jeddah','makkah'):
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True)
        pg=c.new_page(); errs=[]
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto(U); pg.evaluate(f"localStorage.setItem('suhail.city','{city}');localStorage.setItem('suhail.who','visitor')")
        pg.goto(U); pg.wait_for_timeout(500); pg.screenshot(path=out+f'{city}-0-splash.png')
        pg.wait_for_timeout(4500); pg.screenshot(path=out+f'{city}-1-home.png')
        pg.evaluate("document.querySelector('[data-view=home] .scroll').scrollTop=520"); pg.wait_for_timeout(400); pg.screenshot(path=out+f'{city}-2-home-scroll.png')
        pg.evaluate("document.querySelector('[data-view=home] .scroll').scrollTop=0")
        pg.click('[data-cat=cafe]'); pg.wait_for_timeout(700); pg.screenshot(path=out+f'{city}-3-list.png')
        pg.click('[data-view=section] .lca-hit'); pg.wait_for_timeout(900); pg.screenshot(path=out+f'{city}-4-place.png')
        pg.evaluate("document.querySelector('[data-view=place] .scroll').scrollTop=500"); pg.wait_for_timeout(300); pg.screenshot(path=out+f'{city}-5-place-scroll.png')
        print(city,'errors',[e for e in errs if '404' not in e][:3])
        c.close()
    b.close()
