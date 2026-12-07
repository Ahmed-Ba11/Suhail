"""Real screens from the demo at 3x (iPhone 17: 402pt wide). Output: docs/identity-guide/build/shots/ (git-ignored)."""
import os, sys, threading, functools, http.server, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / 'docs/identity-guide/build/shots'; OUT.mkdir(parents=True, exist_ok=True)
import subprocess, time
srv = subprocess.Popen(['node', 'design/prototype/src-v25/_serve.mjs', 'demo', '8798'], cwd=ROOT, stdout=subprocess.DEVNULL)
time.sleep(1.5)
URL = 'http://127.0.0.1:8798/index.html'
W, H_ = 402, 820   # 874pt device minus the 54pt status bar drawn by the frame
only = sys.argv[1:]

with sync_playwright() as pw:
    b = pw.webkit.launch()
    def ctx():
        c = b.new_context(viewport={'width': W, 'height': H_}, device_scale_factor=3, has_touch=True, is_mobile=True)
        # the events tile photo is a concert crowd; the guide shows no photos of people, so an events photo without people stands in
        c.route('**/cat-events-*.jpg', lambda r: r.fulfill(path=str(ROOT / 'demo/img/p-riyadh_event_wonder.jpg'), content_type='image/jpeg'))
        p = c.new_page(); p.on('pageerror', lambda e: print('PAGEERR', e)); return c, p
    def home(city='riyadh', who='visitor'):
        c, p = ctx(); p.goto(URL, wait_until='domcontentloaded')
        p.evaluate("([c,w])=>{localStorage.clear();Object.entries({'suhail.city':c,'suhail.who':w,'suhail.onb':'d1fix-1'}).forEach(([k,v])=>localStorage.setItem(k,v))}", [city, who])
        p.goto('about:blank'); p.goto(URL, wait_until='domcontentloaded')
        p.wait_for_function("document.querySelector('.view.on')?.dataset.view==='home'", timeout=20000); p.wait_for_timeout(900)
        return c, p
    def shot(p, n, ms=900):
        p.wait_for_timeout(ms); p.screenshot(path=str(OUT / f'{n}.png')); print('shot', n)
    def js(p, s, ms=800): p.evaluate(s); p.wait_for_timeout(ms)
    def click(p, sel, ms=900): js(p, f"document.querySelector('{sel}').click()", ms)
    def step(name, fn):
        if only and name not in only: return
        try: fn()
        except Exception as e: print('FAIL', name, str(e).split('\n')[0])

    def onboarding():
        c, p = ctx(); p.goto(URL, wait_until='domcontentloaded'); p.evaluate("localStorage.clear()"); p.goto('about:blank'); p.goto(URL, wait_until='domcontentloaded')
        p.wait_for_timeout(500); shot(p, 'splash', 300)
        for i in range(8):
            p.wait_for_timeout(2600)
            v = p.evaluate("document.querySelector('.view.on')?.dataset.view")
            p.screenshot(path=str(OUT / f'onb-{i}-{v}.png')); print('onb', i, v)
            ok = p.evaluate("""(()=>{const v=document.querySelector('.view.on');const bs=[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().height&&getComputedStyle(b).visibility!=='hidden');
              const t=bs.map(b=>b.textContent.trim().slice(0,30));const n=bs.find(b=>/يلا|ابدأ|التالي|كمّل|كمل|خلنا|تمام/.test(b.textContent))||bs.find(b=>/الرياض/.test(b.textContent));if(n)n.click();return t})()""")
            print('  buttons', ok)
            if v == 'home': break
        c.close()
    def main_flow():
        c, p = home(); shot(p, 'home')
        click(p, '[data-cat=cafe]'); shot(p, 'list')
        click(p, '[data-view=section] [data-place]', 1200); shot(p, 'place')
        c.close()
        c, p = home(); js(p, "__brain.go('chat')"); shot(p, 'chat-intro')
        js(p, "document.querySelector('#agQ').value='ابغا قهوة هادية';document.querySelector('#agForm').requestSubmit()", 2500); shot(p, 'chat-reply')
        c.close()
        c, p = home(); js(p, "__brain.go('map')", 1500); shot(p, 'map')
        c.close()
        c, p = home(); js(p, "['riyadh_bateel_kafd','riyadh_visit_nationalmuseum','riyadh_najdvillage_takhassusi'].forEach(id=>__j.add(id))"); js(p, "__brain.go('journey');__j.render()", 1500); shot(p, 'mishwar')
        js(p, "__brain.go('plan')", 1500); shot(p, 'plan')
        c.close()
        c, p = home(); js(p, "__brain.go('profile')", 1200); shot(p, 'profile')
        c.close()
    def search():
        c, p = home(); p.click('.hs-ask textarea'); p.wait_for_timeout(500); shot(p, 'search-open')
        p.fill('.hs-ask textarea', 'ابغا عشا قريب'); p.keyboard.press('Enter'); shot(p, 'search-results', 2500); c.close()
    def khotak():
        c, p = home(); click(p, '#nav [data-go=khutak]', 1200); shot(p, 'khotak')
        click(p, '[data-view=khutak] [data-ktrip][data-ended="1"]', 1200); shot(p, 'trip')
        click(p, '[data-view=trip] [data-back]')
        click(p, '[data-view=khutak] [data-krecap]', 2500); shot(p, 'recap-0')
        for i in range(1, 14):
            if p.evaluate("document.querySelector('.rc').dataset.last==='1'"): break
            click(p, '.rc [data-rc=next]', 1800); k = p.evaluate("document.querySelector('.rc-scene.on').dataset.k"); shot(p, f'recap-{i}-{k}', 100)
        shot(p, 'recap-finale', 7000)
        click(p, '.rc [data-rc=close]')
        click(p, '[data-view=khutak] [data-kguide^=jeddah]', 2500); shot(p, 'guide')
        p.evaluate("[...document.querySelectorAll('.gd canvas')].map(c=>c.toDataURL('image/png'))")
        import base64
        for i, u in enumerate(p.evaluate("[...document.querySelectorAll('.gd canvas')].map(c=>c.toDataURL('image/png'))")):
            (OUT / f'guidepage-{i}.png').write_bytes(base64.b64decode(u.split(',')[1]))
        c.close()
    for n, f in [('onboarding', onboarding), ('main', main_flow), ('search', search), ('khotak', khotak)]: step(n, f)
    b.close()
srv.terminate()
