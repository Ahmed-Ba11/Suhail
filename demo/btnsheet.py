from playwright.sync_api import sync_playwright
U='http://localhost:8770/demo/index.html'
HTML=r"""
<div id="bsheet" style="position:absolute;inset:0;z-index:999;overflow:auto;background:#F4EFE6;padding:14px;direction:rtl;font-family:inherit">
 <style>#bsheet h5{margin:10px 0 6px;font:600 12px/1.4 sans-serif;color:#6E6A62}#bsheet .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px;border-radius:20px}
 #bsheet .l{background:#F4EFE6}#bsheet .d{background:linear-gradient(135deg,#1c2a3a,#3b2a24)}#bsheet .p{background:url(img/ratio-latte.jpg) center/cover}#bsheet .w{background:#fff}
 #bsheet .row .ib{position:relative}</style>
 <h5>1 · primary navy (dock دلّني / apply / send)</h5>
 <div class="row l"><button class="bp dp-cta" style="width:150px">دلّني</button><button class="send"><svg class="ic s20"><use href="#i-back"/></svg></button></div>
 <h5>2 · glass secondary (sheet buttons) — ivory / white / dark</h5>
 <div class="row l"><button class="bs">مسح</button><button class="bp" style="width:130px">عرض النتائج</button></div>
 <div class="row w"><button class="bs">مسح</button><button class="bp" style="width:130px">عرض النتائج</button></div>
 <div class="row d"><button class="bs">مسح</button><button class="bp" style="width:130px">عرض النتائج</button></div>
 <h5>3 · glass chip (off / on)</h5>
 <div class="row l"><button class="chip">قهوة</button><button class="chip">عشاء</button><button class="chip on">مفتوح الحين</button></div>
 <div class="row d"><button class="chip">قهوة</button><button class="chip on">مفتوح الحين</button></div>
 <h5>4 · round glass over images (light photo / dark / mixed)</h5>
 <div class="row p"><span class="r-tools" style="position:static"><button class="ib gphoto rim"><svg class="ic s20"><use href="#i-save"/></svg></button><button class="ib gphoto rim"><svg class="ic s20"><use href="#i-back"/></svg></button></span><a class="hc-go gphoto rim" style="position:static">دلّني</a></div>
 <div class="row d"><span class="r-tools" style="position:static"><button class="ib gphoto rim"><svg class="ic s20"><use href="#i-save"/></svg></button></span><a class="hc-go gphoto rim" style="position:static">دلّني</a></div>
 <h5>5 · icon buttons on ivory / list card pair</h5>
 <div class="row l"><button class="ib"><svg class="ic s20"><use href="#i-back"/></svg></button><button class="ib"><svg class="ic s20"><use href="#i-save"/></svg></button></div>
 <div class="row w lca" style="display:flex;box-shadow:none"><div class="cacts" style="width:100%"><button class="xa">عرض المزيد</button><button data-place="x">التفاصيل</button></div></div>
</div>"""
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':1100},has_touch=True,is_mobile=True,device_scale_factor=2);pg=c.new_page()
    pg.goto(U);pg.evaluate("localStorage.clear();localStorage.setItem('suhail.city','jeddah');localStorage.setItem('suhail.who','visitor')");pg.goto(U);pg.wait_for_timeout(4800)
    pg.evaluate("h=>document.querySelector('#screen').insertAdjacentHTML('beforeend',h)",HTML);pg.wait_for_timeout(500)
    pg.screenshot(path='docs/shots/v2-button-families.png')
    b.close()
