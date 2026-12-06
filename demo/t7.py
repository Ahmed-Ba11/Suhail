from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
def boot(b,city='riyadh'):
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
    pg.goto(U);pg.evaluate(f"localStorage.setItem('suhail.city','{city}');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4300);return pg
PT="document.querySelector('[data-view=place] #plBody h1').textContent"
with sync_playwright() as p:
    b=p.chromium.launch();pg=boot(b)
    # F09 map: pin<->card<->place<->back
    pg.evaluate("location.hash='map'");pg.wait_for_timeout(800)
    for i in (0,2):
        pg.evaluate(f"document.querySelector('[data-view=map] .pin[data-pin=\"{i}\"]').click()");pg.wait_for_timeout(700)
        foc=pg.evaluate("document.querySelector('#mapRail .rcard.focus').dataset.i+'|'+document.querySelector('#mapRail .rcard.focus b').textContent")
        pg.evaluate("document.querySelector('#mapRail .rcard.focus').click()");pg.wait_for_timeout(700)
        t=pg.evaluate(PT);pg.evaluate("document.querySelector('[data-view=place] [data-back]').click()");pg.wait_for_timeout(600)
        print('map pin',i,'card',foc,'place',t,'back->',pg.evaluate("location.hash"),'focus kept',pg.evaluate("document.querySelector('#mapRail .rcard.focus').dataset.i"))
    # F08 back from 4 entries
    def back(entry,label):
        pg.evaluate(entry);pg.wait_for_timeout(800)
        a=pg.evaluate(PT);sim=pg.evaluate("[...document.querySelectorAll('#plBody .dp-sim [data-place]')].length")
        pg.evaluate("document.querySelectorAll('#plBody .dp-sim [data-place]')[0].click()");pg.wait_for_timeout(600)
        b2=pg.evaluate(PT);pg.evaluate("document.querySelectorAll('#plBody .dp-sim [data-place]')[0].click()");pg.wait_for_timeout(600)
        pg.evaluate("document.querySelector('[data-view=place] [data-back]').click()");pg.wait_for_timeout(700)
        print(label,'A',a,'B',b2,'back->',pg.evaluate("location.hash"))
    pg.evaluate("location.hash='home'");pg.wait_for_timeout(500)
    back("document.querySelector('#homeBody .hc-hit').click()",'home')
    pg.evaluate("location.hash='home'");pg.wait_for_timeout(300)
    back("document.querySelector('[data-cat=cafe]').click();setTimeout(()=>document.querySelector('[data-view=section] .lca-hit').click(),500)",'list')
    pg.evaluate("location.hash='map'");pg.wait_for_timeout(500)
    back("document.querySelector('#mapRail .rcard').click()",'map')
    # search results entry
    pg.evaluate("location.hash='home'");pg.wait_for_timeout(500)
    pg.evaluate("__hs.run('قهوة')");pg.wait_for_timeout(2500)
    back("document.querySelector('#hsRes .hs-card').click()",'search')
    print('after search back: results layer visible?',pg.evaluate("document.querySelector('#hsRes').getAttribute('aria-hidden')+'|'+__hs.S.view"))
    # item 7: scroll to end of place page
    for k in ('riyadh_roka_midtown','riyadh_visit_kafd'):
        pg.evaluate("location.hash='home'");pg.wait_for_timeout(300)
        pg.evaluate(f"(()=>{{const b=document.createElement('button');b.dataset.place='{k}';document.querySelector('#screen').appendChild(b);b.click()}})()");pg.wait_for_timeout(800)
        pg.evaluate("(()=>{const s=document.querySelector('[data-view=place] .scroll');s.scrollTop=s.scrollHeight})()");pg.wait_for_timeout(500)
        r=pg.evaluate("(()=>{const bar=document.querySelector('#plBar').getBoundingClientRect();const last=[...document.querySelector('.dp-pb').children].pop().getBoundingClientRect();return [Math.round(bar.top),Math.round(last.bottom)]})()")
        print(k,'bar top',r[0],'last section bottom',r[1],'covered' if r[1]>r[0] else 'clear')
        pg.screenshot(path=f'docs/shots/end-{k}.png')
    b.close()
