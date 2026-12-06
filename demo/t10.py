from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':1300,'height':1000}).new_page()
    errs=[];pg.on('console',lambda m:errs.append(m.text[:80]) if m.type=='error' else None)
    pg.goto('http://localhost:8770/design/prototype/src-v25/cards-v2-preview.html');pg.wait_for_timeout(4000)
    pg.screenshot(path='docs/shots/ref-cards-v2.png',full_page=False);print(errs[:3],pg.title())
