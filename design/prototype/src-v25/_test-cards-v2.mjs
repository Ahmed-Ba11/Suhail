// Cards v2 preview checks in WebKit (+ Chromium for long tasks). Serve the built artifact first:
//   node _build-artifact.mjs <out> <main>; node _serve.mjs <out> 8791
// Usage: node _test-cards-v2.mjs <playwright module dir> <shots dir>
import {createRequire} from "node:module";import {mkdirSync,writeFileSync} from "node:fs";import {join} from "node:path";
const [pwDir,shots="shots-v2"]=process.argv.slice(2);const {webkit,chromium,devices}=createRequire(join(pwDir,"x.js"))("playwright");
mkdirSync(shots,{recursive:true});const BASE="http://127.0.0.1:8791/preview.html?full";const R={};
const still=p=>p.addStyleTag({content:"*{transition:none!important;animation:none!important}"});
const eager=p=>p.evaluate(()=>{document.querySelectorAll("img").forEach(i=>i.loading="eager");});
async function ctx(b,w=393,h=852,extra={}){const c=await b.newContext({...devices["iPhone 15"],viewport:{width:w,height:h},...extra});return c.newPage();}
async function openList(p,city="jeddah",cat=0){await p.goto(BASE+"#"+city);await p.waitForSelector(".wc");await still(p);await p.locator(".wc").nth(cat).click();await p.waitForSelector(".lc");await eager(p);await p.waitForTimeout(900);}

const wk=await webkit.launch();
{ /* 1. support + screenshots (WebKit, iPhone 16 width) */
  const p=await ctx(wk);await openList(p);
  R.webkit={backdrop:await p.evaluate(()=>CSS.supports("backdrop-filter","blur(1px)")),webkitBackdrop:await p.evaluate(()=>CSS.supports("-webkit-backdrop-filter","blur(1px)")),
    animationTimeline:await p.evaluate(()=>CSS.supports("animation-timeline","view()")),gridRowsAnim:await p.evaluate(()=>CSS.supports("grid-template-rows","0fr")),
    reducedTransparencyQuery:await p.evaluate(()=>matchMedia("(prefers-reduced-transparency:reduce)").media!=="not all")};
  await p.screenshot({path:join(shots,"A-compact.png")});
  /* expand/collapse is per card now (toggle inside each card) */
  const setAll=v=>p.evaluate(v=>document.querySelectorAll(".lc .xt button").forEach(b=>{if((b.getAttribute("aria-expanded")==="true")!==v)b.click();}),v);
  await setAll(true);await p.waitForTimeout(300);await p.screenshot({path:join(shots,"A-expanded.png")});
  await setAll(false);await p.getByRole("button",{name:"B"}).click();await p.waitForTimeout(500);
  R.webkit.veilFilter=await p.evaluate(()=>{const v=document.querySelector(".lc.b .veil"),cs=getComputedStyle(v);return cs.backdropFilter||cs.webkitBackdropFilter;});
  await p.screenshot({path:join(shots,"B-compact.png")});
  await setAll(true);await p.waitForTimeout(300);await p.screenshot({path:join(shots,"B-expanded.png")});
  /* heights */
  const hs={};for(const m of ["A","B"])for(const x of [false,true]){await p.getByRole("button",{name:m}).click();await setAll(x);await p.waitForTimeout(400);
    hs[m+(x?" موسّع":" مختصر")]=await p.evaluate(()=>[...document.querySelectorAll(".lc")].map(e=>Math.round(e.getBoundingClientRect().height)));}
  await setAll(false);await p.waitForTimeout(300);
  R.heights=hs;
  /* 2. details + dock + bottom spacing */
  await p.getByRole("button",{name:"A"}).click();await p.getByRole("button",{name:"التفاصيل، برو 92"}).click();await p.waitForTimeout(700);await eager(p);await p.waitForTimeout(600);
  await p.screenshot({path:join(shots,"details-top.png")});
  R.dock=await p.evaluate(async()=>{const pl=document.querySelector(".place");pl.scrollTop=1e6;await new Promise(r=>setTimeout(r,200));
    const dock=document.querySelector(".dock").getBoundingClientRect(),last=[...pl.querySelectorAll(".pb>section")].pop().getBoundingClientRect(),meta=pl.querySelector(".meta2").getBoundingClientRect();
    const cta=document.querySelector(".dock .cta").getBoundingClientRect();
    return{dockTop:Math.round(dock.top),ctaH:Math.round(cta.height),lastSectionBottom:Math.round(last.bottom),metaBottom:Math.round(meta.bottom),clear:last.bottom<=cta.top,viewport:innerHeight};});
  await p.screenshot({path:join(shots,"details-bottom.png")});
  /* 3. keyboard flow from «اكتب سؤالك…» */
  await p.evaluate(()=>{document.querySelector(".place").scrollTop=0;});await p.locator(".askf").click();await p.waitForTimeout(500);
  R.ask=await p.evaluate(()=>({focused:document.activeElement?.tagName,value:document.querySelector("textarea").value,phone:document.querySelector(".phone").className,placeOpen:document.querySelector(".place").classList.contains("on")}));
  await p.screenshot({path:join(shots,"ask-keyboard.png")});
  /* 4. a11y tree of a list card and the place page */
  await p.goto(BASE+"#jeddah");await p.waitForSelector(".wc");await p.locator(".wc").first().click();await p.waitForSelector(".lc");
  R.ariaList=await p.locator(".list").ariaSnapshot();
  await p.getByRole("button",{name:"التفاصيل، برو 92"}).click();await p.waitForTimeout(600);
  R.ariaPlace=(await p.locator(".place").ariaSnapshot()).split("\n").slice(0,40).join("\n");
  R.ariaDock=await p.locator(".dock").ariaSnapshot();
  R.focusAfterOpen=await p.evaluate(()=>document.activeElement?.getAttribute("aria-label"));
  await p.context().close();}
{ /* 5. text zoom 200% (root font-size) at 393 and 360 */
  for(const w of [393,360]){const p=await ctx(wk,w,852);await openList(p);await p.addStyleTag({content:"html{font-size:200%!important}"});await p.waitForTimeout(300);
    R["zoom200_"+w]=await p.evaluate(()=>({pageOverflowX:document.querySelector(".list").scrollWidth>innerWidth,
      clipped:[...document.querySelectorAll(".list h2,.list h3,.list .info b,.list .info small,.list .sub")].filter(e=>e.scrollWidth>e.clientWidth+1).length,
      total:document.querySelectorAll(".list h2,.list h3,.list .info b,.list .info small,.list .sub").length}));
    await p.screenshot({path:join(shots,`zoom200-${w}.png`)});await p.context().close();}}
{ /* 6. fast scroll frame timing (WebKit) */
  const p=await ctx(wk);await openList(p);await p.getByRole("button",{name:"B"}).click();await p.waitForTimeout(300);
  R.scrollWebkit=await p.evaluate(async()=>{const L=document.querySelector(".list"),ts=[];let t0=performance.now();
    await new Promise(res=>{const step=t=>{ts.push(t);const k=(t-t0)/1500;L.scrollTop=(Math.sin(k*Math.PI*4)*.5+.5)*(L.scrollHeight-L.clientHeight);if(t-t0<1500)requestAnimationFrame(step);else res();};requestAnimationFrame(step);});
    const d=ts.slice(1).map((t,i)=>t-ts[i]).sort((a,b)=>a-b);return{frames:d.length,p50:+d[d.length>>1].toFixed(1),p95:+d[Math.floor(d.length*.95)].toFixed(1),over20ms:d.filter(x=>x>20).length};});
  await p.context().close();}
await wk.close();
{ /* 7. fast scroll A vs B in Chromium (WebKit headless on Windows throttles rAF, so frame timing there is not meaningful) */
  const cr=await chromium.launch();R.scrollChromium={};
  for(const m of ["A","B"]){const p=await ctx(cr);
    await p.addInitScript(()=>{window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(Math.round(e.duration)))).observe({type:"longtask",buffered:true});});
    await openList(p);await p.getByRole("button",{name:m}).click();await p.waitForTimeout(400);
    R.scrollChromium[m]=await p.evaluate(async()=>{const L=document.querySelector(".list");window.__lt=[];const ts=[];let t0=performance.now();
      await new Promise(res=>{const step=t=>{ts.push(t);const k=(t-t0)/1500;L.scrollTop=(Math.sin(k*Math.PI*4)*.5+.5)*(L.scrollHeight-L.clientHeight);if(t-t0<1500)requestAnimationFrame(step);else res();};requestAnimationFrame(step);});
      const d=ts.slice(1).map((t,i)=>t-ts[i]).sort((a,b)=>a-b);return{frames:d.length,p50:+d[d.length>>1].toFixed(1),p95:+d[Math.floor(d.length*.95)].toFixed(1),over20ms:d.filter(x=>x>20).length,longTasks:window.__lt};});
    await p.context().close();}
  await cr.close();}
{ /* 8. reduced motion stops the settle scale; details pass: week toggle + similar reason */
  const w2=await webkit.launch();
  for(const rm of ["no-preference","reduce"]){const p=await ctx(w2,393,852,{reducedMotion:rm});await p.goto(BASE+"#jeddah");await p.waitForSelector(".hrail>.hc");
    (R.settle??={})[rm]=await p.evaluate(()=>getComputedStyle(document.querySelector(".hrail>.hc")).animationName);await p.context().close();}
  const p=await ctx(w2);await openList(p);await p.getByRole("button",{name:"التفاصيل، برو 92"}).click();await p.waitForTimeout(700);
  const wk=p.getByRole("button",{name:"الأسبوع"});
  R.week={before:await wk.count()?await wk.getAttribute("aria-expanded"):"no-button",lines:0};
  if(await wk.count()){await wk.click();R.week.after=await p.getByRole("button",{name:"إخفاء"}).getAttribute("aria-expanded");R.week.lines=await p.locator("#wk>span").count();R.week.visible=await p.locator("#wk").isVisible();}
  R.similarReasons=await p.locator(".sim .why").allTextContents();
  await p.evaluate(()=>{const pl=document.querySelector(".place");pl.scrollTop=pl.scrollHeight;});await p.waitForTimeout(300);await p.screenshot({path:join(shots,"details-bottom-v3.png")});
  await p.evaluate(()=>{const pl=document.querySelector(".place");pl.scrollTop=document.querySelector(".prac").offsetTop-120;});await p.waitForTimeout(300);await p.screenshot({path:join(shots,"details-practical-v3.png")});
  await w2.close();}
writeFileSync(join(shots,"results.json"),JSON.stringify(R,null,1));console.log(JSON.stringify(R,null,1));
