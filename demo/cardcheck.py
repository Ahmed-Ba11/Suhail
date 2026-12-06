import json
from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
JS="""()=>{const c=document.querySelector('.view.on .lca');const x=c.querySelector('.xa'),d=c.querySelector('[data-place].cacts button,.cacts button[data-place]');
const g=e=>getComputedStyle(e),r=e=>e.getBoundingClientRect();const rx=r(x),rd=r(d);
return{xaW:Math.round(rx.width*10)/10,xaH:rx.height,dW:Math.round(rd.width*10)/10,dH:rd.height,ratio:+(rd.width/rx.width).toFixed(2),gap:Math.round((rx.left-rd.right)*10)/10,
dBg:g(d).backgroundColor,dColor:g(d).color,xBg:g(x).backgroundColor,xBlur:g(x).backdropFilter,xImg:g(x).backgroundImage.slice(0,40),
svg:[...c.querySelectorAll('.cacts svg')].map(s=>[r(s).width,r(s).height,g(s).strokeWidth]),dLeftOfX:rd.right<=rx.left,xText:x.textContent.trim(),
fits:rd.left>=r(c).left&&rx.right<=r(c).right}}"""
out={}
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','jeddah');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4500)
    for cat in ('cafe','restaurant','event','tourism'):
        pg.evaluate(f"document.querySelector('[data-cat={cat}]').click()");pg.wait_for_timeout(900)
        a=pg.evaluate(JS)
        card=pg.query_selector('.view.on .lca');card.scroll_into_view_if_needed();pg.wait_for_timeout(300)
        card.screenshot(path=f'docs/shots/v2-btn-after-{cat}-compact.png')
        pg.evaluate("document.querySelector('.view.on .lca .xa').click()");pg.wait_for_timeout(600)
        e=pg.evaluate(JS);card.screenshot(path=f'docs/shots/v2-btn-after-{cat}-expanded.png')
        pg.screenshot(path=f'docs/shots/v2-btn-after-{cat}-screen.png')
        out[cat]=dict(compact=a,expanded=e,same_size=(a['xaW'],a['xaH'],a['dW'],a['dH'])==(e['xaW'],e['xaH'],e['dW'],e['dH']))
        pg.evaluate("document.querySelector('.view.on [data-back]').click()");pg.wait_for_timeout(700)
    b.close()
json.dump(out,open('docs/cardcheck.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for k,v in out.items():print(k,v['same_size'],v['compact']);print('  exp',v['expanded']['xText'],v['expanded']['svg'])
