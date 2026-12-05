// V4 acceptance checks (WebKit, iPhone 393×852). Serve the built artifact on 8791 first.
// Usage: node _test-v4.mjs <playwright module dir> [only-substring]
import {createRequire} from "node:module";import {join} from "node:path";
const [pwDir,only=""]=process.argv.slice(2);const {webkit,devices}=createRequire(join(pwDir,"x.js"))("playwright");
const BASE="http://127.0.0.1:8791/preview.html?full#riyadh";
const b=await webkit.launch();let pass=0,fail=0;
async function page(extra={}){const c=await b.newContext({...devices["iPhone 15"],viewport:{width:393,height:852},...extra});const p=await c.newPage();
  const errs=[];p.on("pageerror",e=>errs.push(e.message));p.errs=errs;await p.goto(BASE);await p.waitForSelector(".wc");
  await p.addStyleTag({content:"*{transition-duration:0s!important}"});return p;}
async function T(name,fn){if(only&&!name.includes(only))return;try{await fn();pass++;console.log("ok  ",name);}catch(e){fail++;console.log("FAIL",name,"→",e.message.split("\n")[0]);}}
const eq=(a,e,m="")=>{if(JSON.stringify(a)!==JSON.stringify(e))throw new Error(`${m} got ${JSON.stringify(a)} want ${JSON.stringify(e)}`);};
const ok=(v,m)=>{if(!v)throw new Error(m);};
const openList=async(p,i=0)=>{await p.locator(".wc").nth(i).click();await p.waitForSelector(".lc");await p.waitForTimeout(300);};
async function openPlace(p,name){for(let i=0;i<4;i++){await p.goto(BASE);await p.waitForSelector(".wc");await openList(p,i);
  const btn=p.getByRole("button",{name:"التفاصيل، "+name});if(await btn.count()){await btn.first().click();await p.waitForTimeout(500);return;}}throw new Error("no "+name);}
/* parse rgb()/rgba() and color(srgb r g b / a) (what color-mix() computes to) into 0–255 channels */
const rgbOf=c=>{const n=c.match(/[\d.]+/g).map(Number);return /^color\(/.test(c)?[n[0]*255,n[1]*255,n[2]*255,n[3]??1]:[n[0],n[1],n[2],n[3]??1];};
const navyGlass=c=>{const [r,g,b,a]=rgbOf(c);return Math.abs(r-29)<2&&Math.abs(g-31)<2&&Math.abs(b-66)<2&&a>.95;};
const lum=c=>{const [r,g,bb]=rgbOf(c).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*bb;};
const BANNED=["غير مؤكد","غير متوفر","آخر تحقق","بيانات اختبار","نسخ","العنوان","لا تقييم من سهيل","tripadvisor"];

await T("1 dark mode: glisse stays light, sort text readable",async()=>{const p=await page({colorScheme:"dark"});await openList(p);
  const c=await p.evaluate(()=>getComputedStyle(document.querySelector('.segw [role=radio][aria-checked=true]')).color);ok(lum(c)<.2,"selected sort text is light: "+c);await p.context().close();});
await T("2 rail cards keep full opacity",async()=>{const p=await page();await p.evaluate(()=>document.querySelector(".hrail").scrollIntoView({block:"center"}));await p.waitForTimeout(500);
  const o=await p.evaluate(()=>[...document.querySelectorAll(".hrail>.hc")].map(e=>getComputedStyle(e).opacity));ok(o.every(v=>v==="1"),"opacities "+o);await p.context().close();});
await T("3 no photo mask or scrim on card photos",async()=>{const p=await page();await openList(p);
  const m=await p.evaluate(()=>[...document.querySelectorAll(".hc .media img,.lc .media img")].map(i=>{const s=getComputedStyle(i);return (s.maskImage||s.webkitMaskImage||"none");}));ok(m.every(v=>v==="none"),"masks "+m[0]);await p.context().close();});
await T("4 category cards share one width",async()=>{const p=await page();const w=await p.evaluate(()=>[...document.querySelectorAll(".wc")].map(e=>Math.round(e.getBoundingClientRect().width)));
  ok(Math.max(...w)-Math.min(...w)<=1,"widths "+w);const clip=await p.evaluate(()=>[...document.querySelectorAll(".wc .w")].filter(e=>e.scrollWidth>e.parentElement.clientWidth+1).length);eq(clip,0,"clipped words");await p.context().close();});
for(const name of ["روكا","كافيه بتيل","خطوة جمل"]){
  await T("5 honest UI text · "+name,async()=>{const p=await page();await openPlace(p,name);const t=await p.evaluate(()=>document.querySelector(".place").innerText+document.querySelector(".list").innerText);
    const hit=BANNED.filter(w=>t.includes(w));eq(hit,[],"banned");ok(!/(^|\s)—(\s|$)/.test(t),"dash filler");await p.context().close();});}
await T("6 ask block restored: kashida title, star, line, chips above field, navy send",async()=>{const p=await page();await openPlace(p,"روكا");
  const r=await p.evaluate(()=>{const s=document.querySelector(".place .aq");if(!s)return null;const ch=s.querySelector(".aq-chips"),f=s.querySelector(".aq-in");
    return{t:s.querySelector("h2")?.textContent,line:s.querySelector(".aq-head p")?.textContent,star:!!s.querySelector(".aq-orb img"),order:!!(ch&&f&&(ch.compareDocumentPosition(f)&4)),
      send:getComputedStyle(s.querySelector(".aq-in .send").closest("[data-ag=primary]")).backgroundColor,fs:getComputedStyle(s.querySelector(".aq-in input")).fontSize};});
  ok(r,"no .aq");r.send=navyGlass(r.send);eq([r.t,r.line,r.star,r.order,r.send,r.fs],["اسألني عن المكان","أقرا المراجعات وأدوّر لك، وأقول لك مصدري.",true,true,true,"16px"]);await p.context().close();});
await T("7 dock: navy «دلّني», no «اسألني», light glass call/menu",async()=>{const p=await page();await openPlace(p,"روكا");
  const r=await p.evaluate(()=>({bg:getComputedStyle(document.querySelector(".dock .cta").closest("[data-ag=primary]")).backgroundColor,txt:document.querySelector(".dock").innerText,minis:document.querySelectorAll(".dock .mini").length}));
  ok(navyGlass(r.bg),"cta bg (AG primary: navy glass) "+r.bg);ok(!r.txt.includes("اسألني"),"ask in dock");eq(r.minis,2,"call+menu");await p.context().close();});
await T("8 dock never covers content at the bottom",async()=>{const p=await page();await openPlace(p,"روكا");
  const r=await p.evaluate(async()=>{const pl=document.querySelector(".place");pl.scrollTop=1e6;await new Promise(r=>setTimeout(r,300));
    const dock=document.querySelector(".dock .cta").getBoundingClientRect().top;const last=[...pl.querySelectorAll(".pb>section")].pop().getBoundingClientRect().bottom;return{dock,last};});
  ok(r.last<=r.dock,"last "+r.last+" > dock "+r.dock);await p.context().close();});
await T("9 visitors: editorial, no dots, hidden when empty",async()=>{const p=await page();await openPlace(p,"روكا");
  const r=await p.evaluate(()=>{const v=document.querySelector(".vox");return v&&{dots:v.querySelectorAll(".st").length,links:v.querySelectorAll("a").length,h:[...v.querySelectorAll("h5,dt,.vh")].map(e=>e.textContent)};});
  ok(r,"no vox");eq([r.dots,r.links],[0,0]);ok(r.h.includes("يمدحون"),"subheads "+r.h);
  await openPlace(p,"خطوة جمل");eq(await p.locator(".vox").count(),0,"empty vox shown");await p.context().close();});
await T("10 details: no hours badge pill, no address in identity line",async()=>{const p=await page();await openPlace(p,"روكا");
  const r=await p.evaluate(()=>({pill:document.querySelectorAll(".place .ptop .pill").length,line:document.querySelector(".place .ptop .addr")?.textContent||""}));
  eq(r.pill,0,"pill");ok(!/طريق|\d{3,}/.test(r.line),"address in line: "+r.line);await p.context().close();});
await T("11 spacing: heading→content tighter than section→section",async()=>{const p=await page();await openPlace(p,"روكا");
  const r=await p.evaluate(()=>{const s=[...document.querySelectorAll(".pb>section")];const gaps=[];for(let i=1;i<s.length;i++)gaps.push(s[i].getBoundingClientRect().top-s[i-1].getBoundingClientRect().bottom);
    const hc=[...document.querySelectorAll(".pb section>h4")].map(h=>h.nextElementSibling?h.nextElementSibling.getBoundingClientRect().top-h.getBoundingClientRect().bottom:0);return{sec:Math.min(...gaps),head:Math.max(...hc)};});
  ok(r.head<r.sec,"head "+r.head+" sec "+r.sec);await p.context().close();});
await T("12 list: no A/B card switch; control-variant switch present",async()=>{const p=await page();await openList(p);
  eq(await p.getByRole("button",{name:"B",exact:true}).count(),0,"B card button");ok(await p.getByRole("radiogroup",{name:"شكل أزرار البطاقة (للمراجعة)"}).count()===1,"variant switch");await p.context().close();});
await T("13 variant A: «عرض المزيد»⇄«عرض أقل», independent, no navigation, scroll kept",async()=>{const p=await page();await openList(p);
  const r=await p.evaluate(async()=>{const L=document.querySelector(".list");L.scrollTop=200;await new Promise(r=>setTimeout(r,150));const cards=[...document.querySelectorAll(".lc")];
    const btn=cards[1].querySelector(".xa");const t0=btn.textContent.trim(),s0=L.scrollTop;btn.click();await new Promise(r=>setTimeout(r,500));
    return{t0,t1:btn.textContent.trim(),exp:btn.getAttribute("aria-expanded"),others:cards.filter((c,i)=>i!==1&&c.classList.contains("x")).length,place:document.querySelector(".place").classList.contains("on"),dS:L.scrollTop-s0,
      order:(()=>{const d=cards[1].querySelector(".det.pri").getBoundingClientRect(),x=btn.getBoundingClientRect();return d.left<x.left&&Math.abs(d.height-x.height)<1&&d.width>x.width;})()};});
  eq([r.t0,r.t1,r.exp,r.others,r.place,r.dS,r.order],["عرض المزيد","عرض أقل","true",0,false,0,true]);await p.context().close();});
await T("14 variant B: segmented مختصر|موسّع per card, details on the left",async()=>{const p=await page();await openList(p);
  await p.getByRole("radio",{name:"مقسّم"}).click();await p.waitForTimeout(200);
  const g=p.getByRole("radiogroup",{name:/^كثافة /});ok(await g.count()>=3,"per-card groups "+await g.count());
  await g.nth(0).getByRole("radio",{name:"موسّع"}).click();await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const c=[...document.querySelectorAll(".lc")];const d=c[0].querySelector(".det.pri").getBoundingClientRect(),s=c[0].querySelector(".kseg").getBoundingClientRect();
    return{x0:c[0].classList.contains("x"),x1:c[1].classList.contains("x"),left:d.left<s.left};});
  eq([r.x0,r.x1,r.left],[true,false,true]);await p.context().close();});
await T("15 filter: opens, narrows, shows active count, clears",async()=>{const p=await page();await openList(p,1);
  const n0=await p.locator(".lc").count();await p.getByRole("button",{name:/^تصفية/}).click();await p.waitForTimeout(400);
  const opt=p.locator("[data-fopt]").first();await opt.click();await p.getByRole("button",{name:/^عرض النتائج/}).click();await p.waitForTimeout(400);
  const n1=await p.locator(".lc").count();const lab=await p.getByRole("button",{name:/^تصفية/}).getAttribute("aria-label");ok(n1<n0&&n1>0,`count ${n0}→${n1}`);ok(/١/.test(lab),"active count "+lab);
  await p.getByRole("button",{name:"امسح التصفية"}).click();await p.waitForTimeout(300);eq(await p.locator(".lc").count(),n0,"cleared");await p.context().close();});
await T("16 no sources line on the place page; full sources page still works",async()=>{const p=await page();await openPlace(p,"روكا");
  eq(await p.locator('.place a[href*="sources.html"]').count(),0,"sources link");ok(!(await p.locator(".place").innerText()).includes("من أين نجيب"),"sources text");
  await p.goto("http://127.0.0.1:8791/sources.html");await p.waitForSelector("#riyadh_roka_midtown");ok((await p.locator("#riyadh_roka_midtown").innerText()).includes("tripadvisor"),"review source listed");await p.context().close();});
await T("18 no review-age line under visitors",async()=>{for(const n of ["روكا","كافيه بتيل"]){const p=await page();await openPlace(p,n);ok(!(await p.locator(".place").innerText()).includes("آراء من"),n);await p.context().close();}});
const GM=/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=[^&]+&query_place_id=ChIJ73QkKFwDLz4Rv2z4L4QyySA$/;
await T("19 Google Maps glass icon on list card, place page and similar cards",async()=>{const p=await page();await openList(p);
  const lc=p.locator('.lc[data-id="riyadh_roka_midtown"] a.gmap');if(await lc.count()){ok(GM.test(await lc.getAttribute("href")),"list href");}
  ok(await p.locator(".lc a.gmap").count()>=3,"list cards have maps");ok(await p.locator(".hc a.gmap").count()>=0,"");
  await openPlace(p,"روكا");const a=p.locator(".place a.gmap").first();ok(GM.test(await a.getAttribute("href")),"place href "+await a.getAttribute("href"));
  ok(/خرائط قوقل/.test(await a.getAttribute("aria-label")),"label");eq(await a.getAttribute("target"),"_blank");
  ok(await p.locator(".place .hc a.gmap").count()>=1,"similar cards have maps");await p.context().close();});
await T("20 buttons: clear glass, capsule/circle, ≥44px, heavier text; dock دلّني stays navy",async()=>{const p=await page();await openList(p);
  const r=await p.evaluate(()=>{const sel=".lc .save,.lc .det,.lc .gmapg,.ftb";const g=[...document.querySelectorAll(sel)].slice(0,12);
    return g.map(e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect(),t=e.querySelector("button,a");return{c:e.className,v:e.dataset.variant,tint:e.hasAttribute("data-tint"),h:Math.round(b.height),w:Math.round(b.width),fw:+getComputedStyle(t).fontWeight,txt:t.textContent.trim().length>0};});});
  for(const x of r){eq(x.v,"clear",x.c+" variant");ok(!x.tint,x.c+" no white tint");ok(x.h>=44&&x.w>=44,x.c+" size "+x.w+"x"+x.h);if(x.txt)ok(x.fw>=600,x.c+" weight "+x.fw);}
  await openPlace(p,"روكا");const q=await p.evaluate(()=>[...document.querySelectorAll(".place .lkg,.place .psave .save,.place .back .lg-glass,.place .gmapg,.dock .mini")].map(e=>({c:e.className,v:e.dataset.variant,h:Math.round(e.getBoundingClientRect().height)})));
  ok(q.length>=4,"place controls "+q.length);for(const x of q){eq(x.v,"clear",x.c+" variant");ok(x.h>=44,x.c+" h "+x.h);}
  const cta=await p.evaluate(()=>getComputedStyle(document.querySelector(".dock .cta").closest("[data-ag=primary]")).backgroundColor);ok(navyGlass(cta),"navy cta "+cta);await p.context().close();});
await T("21 home card دلّني is clear glass, not white",async()=>{const p=await page();await p.evaluate(()=>document.querySelector(".hrail").scrollIntoView({block:"center"}));
  const r=await p.evaluate(()=>{const e=document.querySelector(".hc .go2");return{v:e.dataset.variant,t:e.hasAttribute("data-tint"),h:e.getBoundingClientRect().height};});eq([r.v,r.t],["clear",false]);ok(r.h>=44,"h "+r.h);await p.context().close();});
await T("22 save is a rimmed clear circle; no rating capsule without data",async()=>{const p=await page();await openList(p);
  const r=await p.evaluate(()=>{const e=document.querySelector(".lc .save"),b=e.getBoundingClientRect(),s=getComputedStyle(e);return{w:Math.round(b.width),h:Math.round(b.height),rad:s.borderRadius,rim:s.boxShadow};});
  ok(r.w===r.h&&r.w>=44,"circle "+r.w+"x"+r.h);ok(/50%|9999?px|\d\dpx/.test(r.rad),"radius "+r.rad);ok(/inset/.test(r.rim),"rim "+r.rim);
  eq(await p.locator(".rate").count(),0,"rating shown without data");await p.context().close();});
await T("23 place page rhythm: no section gap implies missing content",async()=>{for(const n of ["روكا","كافيه بتيل","خطوة جمل"]){const p=await page();await openPlace(p,n);
  const g=await p.evaluate(()=>{const s=[...document.querySelectorAll(".pb>*")].filter(e=>e.getBoundingClientRect().height>0);const out=[];for(let i=1;i<s.length;i++)out.push([s[i].className.split(" ")[0],Math.round(s[i].getBoundingClientRect().top-s[i-1].getBoundingClientRect().bottom)]);
    const sim=document.querySelector(".sim"),pb=document.querySelector(".pb");return{out,tail:sim?Math.round(pb.getBoundingClientRect().bottom-sim.getBoundingClientRect().bottom):0};});
  for(const [c,v] of g.out)ok(v>=20&&v<=36,n+" gap before "+c+" = "+v);await p.context().close();}});
await T("17 no page errors on home → list → place",async()=>{const p=await page();await openPlace(p,"روكا");eq(p.errs,[],"errors");await p.context().close();});
const big=async p=>{await p.addStyleTag({content:"html{font-size:200%!important}"});await p.waitForTimeout(300);};
await T("24 360px with an active filter: no sideways scroll, clear button whole",async()=>{const p=await page({viewport:{width:360,height:780}});await openList(p,1);
  await p.getByRole("button",{name:/^تصفية/}).click();await p.waitForTimeout(400);await p.locator("[data-fopt]").first().click();await p.getByRole("button",{name:/^عرض النتائج/}).click();await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const l=document.querySelector(".list"),c=document.querySelector(".tools .fclr").getBoundingClientRect();return{o:l.scrollWidth-l.clientWidth,w:Math.round(c.width),left:Math.round(c.left)};});
  ok(r.o<=0,"overflow "+r.o);ok(r.w>=80&&r.left>=0,"clear button "+JSON.stringify(r));await p.context().close();});
await T("25 200% text: category words not clipped; card controls hold their text",async()=>{const p=await page({viewport:{width:360,height:780}});await big(p);
  const clip=await p.evaluate(()=>[...document.querySelectorAll(".wc .w")].filter(e=>e.scrollWidth>e.parentElement.clientWidth+1).length);eq(clip,0,"clipped words");
  await openList(p);const r=await p.evaluate(()=>[...document.querySelectorAll(".lc .cacts button")].slice(0,4).map(b=>{const rg=document.createRange();rg.selectNodeContents(b);const t=rg.getBoundingClientRect(),o=b.getBoundingClientRect();return Math.round(Math.max(o.top-t.top,t.bottom-o.bottom,o.left-t.left,t.right-o.right));}));ok(r.every(v=>v<=0),"text outside pill "+r);
  const f=await p.evaluate(()=>[...document.querySelectorAll(".lc .info b")].slice(0,6).filter(b=>b.getClientRects().length>1&&!/\s/.test(b.textContent.trim())).length);eq(f,0,"broken numbers");await p.context().close();});
await T("26 hours: same-every-day 12h hours show today's time, never «يختلف»",async()=>{const p=await page();await p.goto("http://127.0.0.1:8791/preview.html?full#makkah");await p.waitForSelector(".wc");
  for(let i=0;i<4;i++){await p.goto("http://127.0.0.1:8791/preview.html?full#makkah");await p.waitForSelector(".wc");await openList(p,i);const btn=p.getByRole("button",{name:"التفاصيل، متحف برج الساعة"});if(await btn.count()){await btn.first().click();await p.waitForTimeout(500);break;}}
  const t=await p.locator(".place .hrow").innerText();ok(!t.includes("يختلف")&&/٩:٠٠ ص/.test(t),t);await p.context().close();});
await T("27 focus returns to «تصفية» after apply and after clear",async()=>{const p=await page();await openList(p,1);
  await p.getByRole("button",{name:/^تصفية/}).click();await p.waitForTimeout(400);await p.locator("[data-fopt]").first().click();await p.getByRole("button",{name:/^عرض النتائج/}).click();await p.waitForFunction(()=>/^تصفية/.test(document.activeElement?.getAttribute("aria-label")||""),null,{timeout:2500}).catch(()=>{});
  const a=await p.evaluate(()=>document.activeElement?.getAttribute("aria-label")||document.activeElement?.tagName);ok(/^تصفية/.test(a),"after apply "+a);
  await p.getByRole("button",{name:"امسح التصفية"}).click();await p.waitForTimeout(300);const c=await p.evaluate(()=>document.activeElement?.getAttribute("aria-label")||document.activeElement?.tagName);ok(/^تصفية/.test(c),"after clear "+c);await p.context().close();});
await T("28 sources page: hedged hours not labelled as published; no dash filler",async()=>{const p=await page();await p.goto("http://127.0.0.1:8791/sources.html");await p.waitForSelector("article");
  const r=await p.evaluate(()=>{const a=[...document.querySelectorAll("article")];const m=a.find(x=>x.textContent.includes("مجنّة"));return{tag:m?m.textContent.includes("يحتاج تأكيد"):null,dash:a.filter(x=>/(^|\s)—(\s|$)/.test(x.innerText)).length,old:document.body.textContent.includes("من المكان</span>")||[...document.querySelectorAll(".st")].some(e=>e.textContent==="من المكان")};});
  eq([r.tag,r.dash,r.old],[true,0,false]);await p.context().close();});
await T("29 every glass layer matches its control (no stretched glass)",async()=>{const p=await page();await openList(p);
  const chk=()=>p.evaluate(()=>[...document.querySelectorAll(".lg-glass")].filter(g=>g.getBoundingClientRect().width>0).map(g=>{const d=g.querySelector(":scope>.lg-drawn");if(!d)return null;const a=g.getBoundingClientRect(),c=d.getBoundingClientRect();return Math.abs(a.width-c.width)>2||Math.abs(a.height-c.height)>2?g.className+" "+Math.round(a.width)+"→"+Math.round(c.width):null;}).filter(Boolean));
  eq(await chk(),[],"list");await openPlace(p,"روكا");eq(await chk(),[],"place");await p.context().close();});
await T("30 glyphs on clear glass follow the photo: white over dark, ink over light",async()=>{const p=await page();await openPlace(p,"روكا");await p.waitForTimeout(600);
  const c=await p.evaluate(()=>[".place .back button",".place .psave .save button",".place .psave .gmap"].map(s=>getComputedStyle(document.querySelector(s)).color));
  for(const x of c)ok(lum(x)>.8,"dark photo glyph "+x);
  await p.goto(BASE);await p.waitForSelector(".wc");await openList(p);await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{const g=document.querySelector(".lc .save[data-glyph=ink]");return g?getComputedStyle(g.querySelector("button")).color:null;});
  ok(r&&lum(r)<.2,"light photo glyph "+r);await p.context().close();});
const contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05);};
/* material + legibility of every glass control over a photo, measured against the real pixels under it */
const glassOverPhoto=(p,sel)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(g=>g.getBoundingClientRect().width>0).map(g=>{
  const host=g.closest(".media")||g.closest(".place"),img=host.querySelector(".media>img,.gal>img");const ir=img.getBoundingClientRect(),gr=g.getBoundingClientRect();
  const c=document.createElement("canvas");c.width=24;c.height=24;const x=c.getContext("2d");const k=Math.max(ir.width/img.naturalWidth,ir.height/img.naturalHeight),ox=(ir.width-img.naturalWidth*k)/2,oy=(ir.height-img.naturalHeight*k)/2;
  x.drawImage(img,Math.max(0,(gr.left-ir.left-ox)/k),Math.max(0,(gr.top-ir.top-oy)/k),gr.width/k,gr.height/k,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let r=0,gg=0,bb=0,n=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];bb+=d[i+2];n++;}
  const s=getComputedStyle(g),m=s.backgroundColor.match(/[\d.]+/g).map(Number),a=m.length>3?m[3]:1;const avg=[r/n,gg/n,bb/n];const comp=avg.map((v,i)=>a*m[i]+(1-a)*v);
  const t=g.querySelector("a,button,span");const blur=parseFloat(s.getPropertyValue("--lg-blur"))||0;
  return{c:g.className,bg:`rgb(${m[0]},${m[1]},${m[2]})`,a,comp:`rgb(${comp.map(Math.round)})`,glyph:getComputedStyle(t).color,txt:t.textContent.trim().length>0,blur};}),sel);
const checkGlass=(list,tag)=>{ok(list.length>0,tag+" none");for(const g of list){
  ok(g.blur>=6,`${tag} ${g.c} local blur ${g.blur}`);ok(g.a<=.75,`${tag} ${g.c} not solid a=${g.a}`);
  ok(!(lum(g.bg)>.85&&g.a>.5),`${tag} ${g.c} white ${g.bg} a=${g.a}`);ok(!(lum(g.bg)<.02&&g.a>=.4),`${tag} ${g.c} heavy dark ${g.bg}`);
  const k=contrast(g.glyph,g.comp);ok(k>=(g.txt?4.5:3),`${tag} ${g.c} contrast ${k.toFixed(2)} ${g.glyph} on ${g.comp}`);}};
await T("31 filter button: icon-only glass circle ≥44, labelled, badge when active",async()=>{const p=await page();await openList(p,1);
  const r=()=>p.evaluate(()=>{const g=document.querySelector(".ftb"),b=g.querySelector("button"),q=b.getBoundingClientRect();return{t:[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(""),w:Math.round(q.width),h:Math.round(q.height),rad:getComputedStyle(g).borderRadius,lab:b.getAttribute("aria-label"),badge:b.querySelector("b")?.textContent||null};});
  let x=await r();eq([x.t,x.lab,x.badge],["","تصفية",null]);ok(x.w===x.h&&x.w>=44,"circle "+x.w+"x"+x.h);
  await p.getByRole("button",{name:/^تصفية/}).click();await p.waitForTimeout(400);await p.locator("[data-fopt]").first().click();await p.getByRole("button",{name:/^عرض النتائج/}).click();await p.waitForTimeout(600);
  x=await r();ok(/^تصفية، /.test(x.lab)&&x.badge==="١","active "+JSON.stringify(x));await p.context().close();});
await T("32 filter sheet: simple — type + open/budget only, no sort or preferences; sticky مسح + عرض النتائج",async()=>{const p=await page();await openList(p,1);
  await p.getByRole("button",{name:/^تصفية/}).click();await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{const s=document.querySelector(".fsheet");return{g:[...s.querySelectorAll(".fgrp h5")].map(h=>h.textContent),pos:getComputedStyle(s.querySelector(".fgo")).position,btn:[...s.querySelectorAll(".fgo button")].map(b=>b.textContent.trim()),opts:[...s.querySelectorAll("[data-fopt]")].map(b=>b.textContent.trim())};});
  eq(r.g,["النوع","الوقت والميزانية"],"groups");ok(r.opts.length<=8&&!r.opts.some(o=>/الأقرب|الأوفر|يناسب|راق|محبو|العائلات|الأصدقاء/.test(o)),"simple options, no sort, no preferences "+r.opts);eq(r.pos,"sticky","footer");ok(r.btn[0]==="مسح"&&/^عرض النتائج/.test(r.btn[1]),"buttons "+r.btn);
  await p.keyboard.press("Escape");await p.waitForTimeout(80);ok(await p.locator(".fsheet").count()===1,"content stays while the sheet animates out");await p.context().close();});
await T("33 adaptive glass over a dark photo (Roka): frosted, not white/solid/black, legible",async()=>{const p=await page();await openPlace(p,"روكا");await p.waitForTimeout(700);
  checkGlass(await glassOverPhoto(p,".place .back .lg-glass,.place .psave .lg-glass"),"roka");await p.context().close();});
await T("34 adaptive glass over light and varied card photos",async()=>{const p=await page();await openList(p);await p.waitForTimeout(800);
  checkGlass(await glassOverPhoto(p,".lc .mtop .lg-glass"),"list");
  await p.goto(BASE);await p.waitForSelector(".wc");await p.evaluate(()=>document.querySelector(".hrail").scrollIntoView({block:"center"}));await p.waitForTimeout(900);
  checkGlass(await glassOverPhoto(p,".hrail .hc .mtop .lg-glass,.hrail .hc .go2"),"home");await p.context().close();});
/* one adaptive glass system everywhere: every glass is AG-tagged or a glisse component; no hand-rolled blur; no solid white controls */
const agAudit=p=>p.evaluate(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=="hidden";};const bad=[];
  for(const g of document.querySelectorAll(".lg-glass")){if(!vis(g)||g.closest(".ab"))continue;if(g.dataset.ag)continue;
    if(g.matches(".lg-sheet-panel,.lg-segmented,.lg-button")||g.closest(".lg-segmented,.lg-button,.lg-sheet-panel>*:not(.lg-sheet-body)"))continue;bad.push("untagged "+g.className);}
  for(const e of document.querySelectorAll("body *")){if(!vis(e)||e.closest(".ab,.lg-glass,.lg-button,.lg-segmented,.lg-sheet-panel,.kb"))continue;const s=getComputedStyle(e);const bf=s.backdropFilter||s.webkitBackdropFilter;
    if(bf&&bf!=="none")bad.push("hand-rolled blur "+e.tagName+"."+e.className);}
  for(const e of document.querySelectorAll("button,a")){if(!vis(e)||e.closest(".ab,.kb")||e.matches(".hit,.it"))continue;/* card-wide tap targets and listbox rows sit on content surfaces, they are not controls */let n=e,bg=null;for(let i=0;i<3&&n;i++,n=n.parentElement){const c=getComputedStyle(n).backgroundColor;if(c&&c!=="rgba(0, 0, 0, 0)"){bg=c;break;}}
    if(!bg)continue;const m=bg.match(/[\d.]+/g).map(Number),a=m.length>3?m[3]:1;if(m[0]>235&&m[1]>235&&m[2]>235&&a>.85)bad.push("solid white "+e.tagName+"."+e.className+" "+(e.getAttribute("aria-label")||e.textContent.trim()).slice(0,20));}
  for(const g of document.querySelectorAll("[data-ag=photo]"))if(vis(g)&&!g.dataset.glyph)bad.push("photo glass not sampled "+g.className);
  for(const g of document.querySelectorAll("[data-ag]:is([data-interactive],[data-ag=primary])")){if(!vis(g))continue;const r=g.getBoundingClientRect();if(r.height<43.5||r.width<43.5)bad.push("small "+g.className+" "+Math.round(r.width)+"x"+Math.round(r.height));}
  return bad;});
await T("35 unified adaptive glass: home, list, place, filter sheet, city sheet",async()=>{const p=await page();await p.waitForTimeout(800);let bad=await agAudit(p);
  await p.evaluate(()=>document.querySelector(".hrail").scrollIntoView({block:"center"}));await p.waitForTimeout(700);bad=bad.concat(await agAudit(p));
  await openList(p,1);await p.waitForTimeout(700);bad=bad.concat(await agAudit(p));
  await p.getByRole("button",{name:/^تصفية/}).click();await p.waitForTimeout(1200);bad=bad.concat(await agAudit(p));await p.keyboard.press("Escape");await p.waitForTimeout(900);
  await openPlace(p,"روكا");await p.waitForTimeout(800);bad=bad.concat(await agAudit(p));
  for(const y of [700,1400,2100]){await p.evaluate(y=>{const pl=document.querySelector(".place");const sc=[pl,...pl.querySelectorAll("*")].find(x=>x.scrollHeight>x.clientHeight+50&&/(auto|scroll)/.test(getComputedStyle(x).overflowY))||pl;sc.scrollTop=y;},y);await p.waitForTimeout(400);bad=bad.concat(await agAudit(p));}
  await p.goto(BASE);await p.waitForSelector(".wc");await p.waitForTimeout(500);const loc=p.locator(".loc button,.loc a").first();if(await loc.count()){await loc.click();await p.waitForTimeout(1200);bad=bad.concat(await agAudit(p));}
  eq([...new Set(bad)],[],"glass audit");await p.context().close();});
await T("36 sheets are a thick material: panel ≥ 92% opaque, never solid white",async()=>{const p=await page();await p.waitForTimeout(600);
  const panel=async()=>p.evaluate(()=>getComputedStyle(document.querySelector("dialog[open] .lg-sheet-panel")).backgroundColor);
  await p.locator(".loc button").first().click();await p.waitForTimeout(1200);const c1=rgbOf(await panel());await p.keyboard.press("Escape");await p.waitForTimeout(900);
  await openList(p,1);await p.getByRole("button",{name:/^تصفية/}).click();await p.waitForTimeout(1200);const c2=rgbOf(await panel());
  await p.locator("[data-fopt]").first().click();await p.waitForTimeout(300);const sel=await p.evaluate(()=>{const g=document.querySelector(".fog[data-on]");const b=g.querySelector("button");return {c:getComputedStyle(b).color,sh:getComputedStyle(g).boxShadow};});
  ok(/29, 31, 66|0\.11\d* 0\.12\d* 0\.25/.test(sel.c),"selected chip glyph navy "+sel.c);ok(/inset/.test(sel.sh)&&/29, 31, 66/.test(sel.sh),"selected chip navy rim "+sel.sh);
  for(const c of [c1,c2]){ok(c[3]>=.92,"sheet alpha "+c[3]);ok(!(c[0]>=254&&c[1]>=254&&c[2]>=254&&c[3]>=.99),"solid white "+c);}await p.context().close();});
await T("37 filter sheet is one glass piece; city sheet has no visible title but keeps an accessible name",async()=>{const p=await page();await p.waitForTimeout(500);
  await p.locator(".loc button").first().click();await p.waitForTimeout(1200);
  const c=await p.evaluate(()=>{const d=document.querySelector("dialog[open]");return{txt:[...d.querySelectorAll("h1,h2,h3,.lg-sheet-title")].map(x=>x.textContent.trim()).filter(Boolean),vis:d.innerText.includes("وين أنت اليوم"),name:d.getAttribute("aria-label")||d.querySelector("[aria-label]")?.getAttribute("aria-label")};});
  eq([c.txt,c.vis],[[],false],"city sheet title");eq(c.name,"اختيار المدينة","city sheet name");
  const cs=await p.evaluate(()=>[...document.querySelectorAll("dialog[open] .cityg")].map(g=>({ag:g.dataset.ag,on:g.hasAttribute("data-on"),sh:getComputedStyle(g).boxShadow,h:g.getBoundingClientRect().height})));
  eq(cs.map(x=>[x.ag,x.on]),[["surface",true],["surface",false],["surface",false]],"city options share the AG surface + one selected");ok(/inset/.test(cs[0].sh)&&cs.every(x=>x.h>=44),"selected rim, ≥44 "+JSON.stringify(cs));await p.keyboard.press("Escape");await p.waitForTimeout(900);
  await openList(p,1);await p.getByRole("button",{name:/^تصفية/}).click();await p.waitForTimeout(1200);
  const g=await p.evaluate(()=>[...document.querySelectorAll(".fsheet .fgrp")].map((x,i)=>{const cs=getComputedStyle(x);return{bg:cs.backgroundColor,sh:cs.boxShadow,line:i?cs.borderTopWidth:"-"};}));
  ok(g.length>=2,"groups");for(const x of g){ok(/rgba\(0, 0, 0, 0\)|transparent/.test(x.bg),"inner card bg "+x.bg);eq(x.sh,"none","inner card shadow");}
  ok(g.slice(1).every(x=>parseFloat(x.line)>0&&parseFloat(x.line)<=1),"hairline between groups "+g.map(x=>x.line));await p.context().close();});
await b.close();console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
