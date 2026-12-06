from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page()
    pg.goto('http://localhost:8770/demo/index.html');pg.evaluate("localStorage.setItem('suhail.city','jeddah')");pg.goto('http://localhost:8770/demo/index.html');pg.wait_for_timeout(4300)
    pg.evaluate("location.hash='map'");pg.wait_for_timeout(1800)
    pg.screenshot(path='docs/shots/jeddah-6-map.png');print(pg.evaluate("(()=>{const p=document.querySelector('[data-view=map] .map .pin');const r=p.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [...(function*(){let x=p;while(x){yield x.tagName+'.'+x.className+':'+getComputedStyle(x).visibility;x=x.parentElement}})()]})()"))
