import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/'+sys.argv[1];TAG=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True).new_page()
    pg.goto(U);pg.evaluate("localStorage.setItem('suhail.city','makkah');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4300)
    pg.evaluate("(()=>{const b=document.createElement('button');b.dataset.place='christo';document.querySelector('#screen').appendChild(b);b.click()})()");pg.wait_for_timeout(900)
    print(pg.evaluate("[...document.querySelector('.dp-pb').children].map(c=>[c.className||c.id,Math.round(c.getBoundingClientRect().height)])"))
    pg.evaluate("document.querySelector('[data-view=place] .scroll').scrollTop=0");pg.screenshot(path=f'docs/shots/christo-{TAG}-top.png')
    pg.evaluate("(()=>{const s=document.querySelector('[data-view=place] .scroll');const a=document.querySelector('#aq');s.scrollTop=a.getBoundingClientRect().top-s.getBoundingClientRect().top+s.scrollTop-300})()");pg.wait_for_timeout(400)
    pg.screenshot(path=f'docs/shots/christo-{TAG}-ask.png')
    print(pg.evaluate("(()=>{const bar=document.querySelector('#plBar').getBoundingClientRect(),a=document.querySelector('#aq').getBoundingClientRect();return {bar:bar.top,aqTop:a.top,aqBottom:a.bottom}})()"))
