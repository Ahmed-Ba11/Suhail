import sys
from playwright.sync_api import sync_playwright
import sys
PAGE=sys.argv[1];TAG=sys.argv[2]
U='http://localhost:8770/demo/'+PAGE
js="""(()=>{const pb=document.querySelector('.dp-pb');const out=[];let prev=null;for(const c of pb.children){const r=c.getBoundingClientRect();out.push([c.className||c.id||c.tagName,Math.round(r.height),prev===null?0:Math.round(r.top-prev)]);prev=r.bottom;}
const t=document.querySelector('.dp-top');const k=[...t.children].map(c=>{const r=c.getBoundingClientRect(),cs=getComputedStyle(c);return [c.className,Math.round(r.height),cs.marginTop,cs.marginBottom,cs.lineHeight]});return {sections:out,top:k,pad:getComputedStyle(pb).padding+'|'+getComputedStyle(pb).gap}})()"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True).new_page()
    pg.goto(U);pg.evaluate("localStorage.setItem('suhail.city','riyadh');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4300)
    pg.click('[data-cat=restaurant]');pg.wait_for_timeout(700)
    ids=pg.evaluate("[...document.querySelectorAll('[data-view=section] .lca')].map(e=>e.dataset.id)")
    for k in ('riyadh_roka_midtown','riyadh_visit_kafd'):
        pg.evaluate(f"document.querySelector('[data-view=section] .lca-hit, [data-place=\"{k}\"]')");
        pg.evaluate("location.hash='home'");pg.wait_for_timeout(300)
        pg.evaluate(f"""(()=>{{const b=document.createElement('button');b.dataset.place='{k}';b.style.cssText='position:fixed;top:0;left:0;width:10px;height:10px;z-index:9999';document.querySelector('#screen').appendChild(b);window.__t=b}})()""")
        pg.evaluate("__t.click()");pg.wait_for_timeout(900)
        print(k,pg.evaluate(js))
        pg.screenshot(path=f'docs/shots/spacing-{TAG}-{k}.png')
        pg.evaluate("document.querySelector('[data-view=place] .scroll').scrollTop=0")
