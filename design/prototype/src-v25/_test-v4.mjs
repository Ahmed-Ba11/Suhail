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
const lum=c=>{const [r,g,bb]=c.match(/[\d.]+/g).map(Number).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*bb;};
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
      send:getComputedStyle(s.querySelector(".aq-in .send")).backgroundColor,fs:getComputedStyle(s.querySelector(".aq-in input")).fontSize};});
  ok(r,"no .aq");eq([r.t,r.line,r.star,r.order,r.send,r.fs],["اسألني عن المكان","أقرا المراجعات وأدوّر لك، وأقول لك مصدري.",true,true,"rgb(29, 31, 66)","16px"]);await p.context().close();});
await T("7 dock: navy «دلّني», no «اسألني», light glass call/menu",async()=>{const p=await page();await openPlace(p,"روكا");
  const r=await p.evaluate(()=>({bg:getComputedStyle(document.querySelector(".dock .cta")).backgroundColor,txt:document.querySelector(".dock").innerText,minis:document.querySelectorAll(".dock .mini").length}));
  eq(r.bg,"rgb(29, 31, 66)","cta bg");ok(!r.txt.includes("اسألني"),"ask in dock");eq(r.minis,2,"call+menu");await p.context().close();});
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
  const opt=p.locator("[data-fopt]").first();await opt.click();await p.getByRole("button",{name:/^اعرض/}).click();await p.waitForTimeout(400);
  const n1=await p.locator(".lc").count();const lab=await p.getByRole("button",{name:/^تصفية/}).getAttribute("aria-label");ok(n1<n0&&n1>0,`count ${n0}→${n1}`);ok(/١/.test(lab),"active count "+lab);
  await p.getByRole("button",{name:"امسح التصفية"}).click();await p.waitForTimeout(300);eq(await p.locator(".lc").count(),n0,"cleared");await p.context().close();});
await T("16 sources page reachable from the place page",async()=>{const p=await page();await openPlace(p,"روكا");
  const a=p.getByRole("link",{name:"المصادر"});eq(await a.count(),1,"one link");ok(/sources\.html#riyadh_roka_midtown/.test(await a.getAttribute("href")),"href");
  await p.goto("http://127.0.0.1:8791/sources.html#riyadh_roka_midtown");await p.waitForSelector("#riyadh_roka_midtown");ok((await p.locator("#riyadh_roka_midtown").innerText()).includes("tripadvisor"),"review source listed");await p.context().close();});
await T("17 no page errors on home → list → place",async()=>{const p=await page();await openPlace(p,"روكا");eq(p.errs,[],"errors");await p.context().close();});
await b.close();console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
