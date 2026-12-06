from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','jeddah');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4500)
    pg.evaluate("document.querySelector('[data-cat=cafe]').click()");pg.wait_for_timeout(900)
    G="""()=>{const v=document.querySelector('.view.on'),f=v.querySelector('.r-fb'),s=v.querySelectorAll('.r-sort .chip'),r=e=>e.getBoundingClientRect();
    return{fb:f?[r(f).left,r(f).width,r(f).height]:null,chip:s.length?[r(s[0]).left,r(s[0]).height]:null,chipLeftmostIsFilter:f&&[...s].every(x=>r(x).left>=r(f).right-1),badge:(v.querySelector('.r-bd')||{}).textContent||null,count:v.querySelectorAll('.lca').length,title:v.querySelector('.r-lt')&&v.querySelector('.r-lt').innerText}}"""
    print('none',pg.evaluate(G));pg.screenshot(path='docs/shots/v2-list-none.png')
    pg.evaluate("document.querySelector('.view.on .r-fb').click()");pg.wait_for_timeout(700);pg.screenshot(path='docs/shots/v2-list-sheet.png')
    print('sheet chips',pg.evaluate("[...document.querySelectorAll('.sheet .chip,.sh-body .chip')].slice(0,12).map(x=>x.textContent.trim())"))
    b.close()
