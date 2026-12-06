from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
INIT=open('demo/frames2.py',encoding='utf-8').read().split('INIT="""')[1].split('"""')[0]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','jeddah');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4800)
    pg.evaluate(INIT)
    S=lambda n:pg.screenshot(path=f'docs/shots/v2-search-{n}.png')
    V="document.querySelector('.view.on').dataset.view"
    pg.tap('#hsAsk');pg.wait_for_timeout(500);pg.evaluate("__setKb(336,true)");pg.wait_for_timeout(500);S('1-open-kb')
    pg.keyboard.type('قهوة');pg.wait_for_timeout(500);S('2-typing')
    pg.keyboard.press('Enter');pg.wait_for_timeout(2600);S('3-results-kb-open')
    print('results cards',pg.evaluate("document.querySelectorAll('#hsRes .hs-card').length"))
    pg.evaluate("__setKb(0,true)");pg.wait_for_timeout(500);S('4-results-kb-closed')
    pg.evaluate("document.querySelector('#hsRes .hs-card').click()");pg.wait_for_timeout(800)
    print('open place ->',pg.evaluate(V));S('5-place')
    pg.evaluate("document.querySelector('[data-view=place] [data-back]').click()");pg.wait_for_timeout(800)
    print('back ->',pg.evaluate(V),'results still:',pg.evaluate("document.querySelectorAll('#hsRes .hs-card').length"),'kb focus:',pg.evaluate("document.activeElement.id"),'bar top',pg.evaluate("document.querySelector('#hsBar').getBoundingClientRect().top"));S('6-back-to-results')
    pg.click('#hsCancel');pg.wait_for_timeout(900);print('close ->',pg.evaluate(V),pg.evaluate("document.querySelector('#hsBar').getBoundingClientRect().top"));S('7-home')
    # long text wrap + no-results
    pg.tap('#hsAsk');pg.wait_for_timeout(500);pg.keyboard.type('أبغى مكان هادي جداً للجلسة مع الأصدقاء وفيه موقف سيارات وأسعار معقولة وقهوة مختصة');pg.wait_for_timeout(400);S('8-long')
    print('bar h',pg.evaluate("document.querySelector('#hsBar').offsetHeight"),'hscroll',pg.evaluate("document.querySelector('#screen').scrollWidth>document.querySelector('#screen').clientWidth"))
    b.close()
