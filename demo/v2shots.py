import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html';T=sys.argv[1];C=sys.argv[2] if len(sys.argv)>2 else 'jeddah'
def S(pg,n):pg.screenshot(path=f'docs/shots/v2-{T}-{C}-{n}.png')
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2);pg=c.new_page()
    pg.goto(U);pg.evaluate(f"localStorage.clear();localStorage.setItem('suhail.city','{C}');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4800)
    pg.evaluate("document.querySelector('[data-view=home] .scroll').scrollTop=520");pg.wait_for_timeout(500);S(pg,'home-cards')
    pg.evaluate("document.querySelector('[data-view=home] .scroll').scrollTop=0")
    pg.evaluate("document.querySelector('[data-cat=cafe]').click()");pg.wait_for_timeout(800);S(pg,'list-cafe')
    pg.evaluate("document.querySelector('[data-lcx]').click()");pg.wait_for_timeout(600);S(pg,'list-cafe-expanded')
    pg.evaluate("document.querySelector('.r-fb').click()");pg.wait_for_timeout(600);S(pg,'filter')
    pg.evaluate("document.querySelectorAll('[data-close]').forEach(b=>b.offsetParent&&b.click())");pg.wait_for_timeout(400)
    pg.evaluate("document.querySelector('[data-back]').click()");pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('[data-cat=event]').click()");pg.wait_for_timeout(800);S(pg,'list-event')
    pg.evaluate("document.querySelector('[data-view=section] .lca [data-place]').click()");pg.wait_for_timeout(800);S(pg,'place-event')
    pg.evaluate("document.querySelector('[data-back]').click()");pg.wait_for_timeout(500);pg.evaluate("document.querySelector('[data-back]').click()");pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('[data-cat=restaurant]').click()");pg.wait_for_timeout(800)
    pg.evaluate("document.querySelector('[data-view=section] .lca [data-place]').click()");pg.wait_for_timeout(800);S(pg,'place-top')
    pg.evaluate("(()=>{const s=document.querySelector('[data-view=place] .scroll');s.scrollTop=s.scrollHeight})()");pg.wait_for_timeout(600);S(pg,'place-end')
    pg.evaluate("(()=>{const s=document.querySelector('[data-view=place] .scroll');s.scrollTop=s.scrollHeight*.62})()");pg.wait_for_timeout(600);S(pg,'place-mid')
    b.close()
