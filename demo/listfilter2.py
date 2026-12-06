from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','jeddah');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4500)
    pg.evaluate("document.querySelector('[data-cat=cafe]').click()");pg.wait_for_timeout(900)
    St=lambda:pg.evaluate("(()=>{const v=document.querySelector('.view.on');return {cards:v.querySelectorAll('.lca').length,badge:(v.querySelector('.r-bd')||{}).textContent||null,empty:!!v.querySelector('.r-empty,.empty,.hs-state')}})()")
    def op():pg.evaluate("document.querySelector('.view.on .r-fb').click()");pg.wait_for_timeout(600)
    def chips():return pg.evaluate("[...document.querySelectorAll('.sheet .chip,.sh-body .chip')].map(x=>x.textContent.trim())")
    def apply():
        pg.evaluate("document.querySelector('[data-fapply]').click()");pg.wait_for_timeout(700)
    print('none',St())
    op();ch=chips();print(ch)
    pg.evaluate("document.querySelectorAll('.sheet .chip,.sh-body .chip')[0].click()");pg.wait_for_timeout(300);apply();print('one',St());pg.screenshot(path='docs/shots/v2-list-one.png')
    op();pg.evaluate("document.querySelectorAll('.sheet .chip,.sh-body .chip')[1].click()");pg.wait_for_timeout(300);apply();print('several',St());pg.screenshot(path='docs/shots/v2-list-several.png')
    op();pg.evaluate("[...document.querySelectorAll('.sheet button,.sh-foot button')].find(x=>/مسح|إعادة|الكل/.test(x.textContent))?.click()");pg.wait_for_timeout(400);apply();print('clear',St())
    b.close()
