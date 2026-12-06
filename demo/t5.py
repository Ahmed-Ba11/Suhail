from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True).new_page()
    pg.goto(U);pg.evaluate("localStorage.setItem('suhail.city','makkah');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4300)
    pg.evaluate("document.querySelector('[data-view=home] .scroll').scrollTop=300");pg.wait_for_timeout(500)
    pg.screenshot(path='docs/shots/glass-home-burger.png')
    pg.evaluate("document.querySelector('[data-view=home] .rail.cards').scrollLeft=-300");pg.wait_for_timeout(300)
    pg.screenshot(path='docs/shots/glass-home-dark.png')
    pg.click('[data-cat=restaurant]');pg.wait_for_timeout(900);pg.screenshot(path='docs/shots/glass-list.png')
    pg.click('[data-view=section] .lca-hit');pg.wait_for_timeout(900);pg.screenshot(path='docs/shots/glass-place.png')
    pg.evaluate("document.querySelector('[data-view=place] .scroll').scrollTop=document.querySelector('.dp-sim').offsetTop-300");pg.wait_for_timeout(500);pg.screenshot(path='docs/shots/glass-similar.png')
