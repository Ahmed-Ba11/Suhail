from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,url,clip in (('orig','http://localhost:8770/design/prototype/index.html',None),('demo','http://localhost:8770/demo/index.html',None)):
        c=b.new_context(viewport={'width':1100 if name=='orig' else 390,'height':900 if name=='orig' else 844},device_scale_factor=1);pg=c.new_page()
        pg.goto(url+'#splash');pg.evaluate("localStorage.clear()");pg.goto(url+'#splash');pg.wait_for_timeout(1500)
        for v in ('splash','hello','welcome'):
            pg.evaluate(f"location.hash='{v}'");pg.wait_for_timeout(4200 if v=='welcome' else 2200)
            el=pg.query_selector('.phone') if name=='orig' else None
            (el or pg).screenshot(path=f'docs/shots/cmp-{name}-{v}.png')
        c.close()
    b.close()
