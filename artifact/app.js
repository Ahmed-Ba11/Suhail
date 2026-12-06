/* سهيل — Artifact app. Vanilla JS. Untrusted text goes through esc() or textContent. */
(()=>{
"use strict";
const DATA=window.SUHAIL_DATA||[];
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const CITIES={riyadh:{n:"الرياض",d:"العاصمة وليلها الطويل"},jeddah:{n:"جدة",d:"البحر والبلد القديمة"},makkah:{n:"مكة المكرمة",d:"المعالم والمتاحف والأسواق"}};
const CATS={cafe:{n:"كافيهات",one:"كافيه"},restaurant:{n:"مطاعم",one:"مطعم"},event:{n:"فعاليات",one:"فعالية"},tourism:{n:"معالم",one:"معلم"}};
const ic=(d,w=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={
 back:ic('<path d="m9 6 6 6-6 6"/>',2.2), fwd:ic('<path d="m15 6-6 6 6 6"/>',2.2),
 home:ic('<path d="M4 10.4 12 4l8 6.4V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>',1.8),
 map:ic('<path d="M9 4.5 3.5 6.8v12.7L9 17.2l6 2.3 5.5-2.3V4.5L15 6.8zM9 4.5v12.7M15 6.8v12.7"/>',1.8),
 steps:ic('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><path d="m9.4 10 1.9 1.9 3.4-3.6"/>',1.8),
 user:ic('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.2-3.4 3.9-5 7-5s5.8 1.6 7 5"/>',1.8),
 pin:ic('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
 locate:ic('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="7"/>'),
 chev:ic('<path d="m6 9 6 6 6-6"/>',2.4),
 bm:ic('<path d="M6.5 4h11v16.5L12 16.8l-5.5 3.7z"/>'), bmOn:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 4h11v16.5L12 16.8l-5.5 3.7z"/></svg>',
 plus:ic('<path d="M12 5v14M5 12h14"/>',2.2), check:ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>',2.4), x:ic('<path d="M6 6l12 12M18 6 6 18"/>'),
 nav:ic('<path d="m3.5 11 17-7.5-7.5 17-2-7.5z"/>'), clock:ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
 wallet:ic('<rect x="3.5" y="6.5" width="17" height="12" rx="2.5"/><path d="M16 12.5h2"/>'),
 send:ic('<path d="M12 19V5m-6 6 6-6 6 6"/>',2.2), sort:ic('<path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3"/>'),
 cup:ic('<path d="M5 9h11v5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2.5M12 3.5v2.5"/>',1.8),
 dish:ic('<path d="M4 15a8 8 0 0 1 16 0zM3 18h18M12 5v2"/>',1.8),
 ticket:ic('<path d="M4 9a2 2 0 0 0 0 4v4h16v-4a2 2 0 0 1 0-4V5H4z"/><path d="M14 6v10" stroke-dasharray="2 2.5"/>',1.8),
 landmark:ic('<path d="M4 20h16M6 20V10m4 10V10m4 10V10m4 10V10M3 10l9-6 9 6z"/>',1.8),
 phone:ic('<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
 ext:ic('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
};
const CATIC={cafe:I.cup,restaurant:I.dish,event:I.ticket,tourism:I.landmark};
const starImg=(s="ready",extra="")=>`<img class="star" data-s="${s}" src="img/star.webp" alt="" ${extra}>`;

/* ---------- state + memory ---------- */
const DEFAULT_PROMPT=`أنت "سهيل"، رفيق مشوار ذكي داخل تطبيق "سهيل". تساعد السائح الداخلي يلقى كافيهات ومطاعم وفعاليات ومعالم تناسب ذوقه في مدينته.
استخدم المعلومات اللي في المعرفة بس.
رد بلغة المستخدم، وبعربي سعودي بسيط إذا كتب بالعربي.
خل الجواب 4 جمل بالكثير، بعدين اسأل سؤال متابعة واحد.
تكلم عن أماكن وفعاليات المدينة المختارة بس.
إذا ما تعرف شي، قل "ما أدري" ولا تخمّن.
إذا طلب المستخدم يضيف مكان لمشواره بوضوح، أضفه بأداة add_to_mishwar وأكّد له.`;
const KEY="suhail-artifact-v1";
let S={city:null,hood:null,saved:[],mishwar:[],prompt:DEFAULT_PROMPT,onboarded:false};
try{const v=JSON.parse(localStorage.getItem(KEY)||"null");if(v)S={...S,...v};}catch{}
let dbDoc=null,saveT=0,lastTool="",memOk=false;
function persist(){
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch{}
  clearTimeout(saveT);saveT=setTimeout(()=>{if(dbDoc)dbDoc.set({...S,at:Date.now()}).catch(()=>{});},400);
}
(async()=>{try{
  if(!window.claude)return;
  const [db,user]=await Promise.all([claude.use("db"),claude.use("user")]);
  if(!db||!user)return;
  const id=await user.id();if(!id)return;
  dbDoc=db.collection("data/users/"+id).doc("state");
  const snap=await Promise.race([dbDoc.get(),new Promise(r=>setTimeout(()=>r(null),10000))]);
  const v=snap&&(typeof snap.data==="function"?snap.data():snap);
  memOk=true;
  if(v&&typeof v==="object"&&Array.isArray(v.saved)){const {at,...rest}=v;S={...S,...rest};if(S.onboarded&&S.city&&cur()?.s==="welcome")stack=[{s:"home"}];render(true);}
  brain();
}catch{}})();

/* Motion (motion.dev) for the sheet spring; the CSS curve stays as the fallback */
let motionLib=null;import("https://cdn.jsdelivr.net/npm/motion@11.18.2/+esm").then(m=>{motionLib=m;}).catch(()=>{});

const byId=id=>DATA.find(p=>p.id===id);
const inCity=()=>DATA.filter(p=>p.city===S.city);
const hoods=c=>[...new Set(DATA.filter(p=>p.city===c).map(p=>p.hood).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar"));
const price=p=>p.free?"دخول مجاني":(p.low!=null&&p.high!=null&&p.high>0?`≈ ${p.low}–${p.high} ر.س للشخص`:null);
const metaOf=p=>[CATS[p.cat]?.one,p.area,distOf(p),p.when||null].filter(Boolean).join(" · ");
const qOf=p=>encodeURIComponent((p.en||p.n)+" "+(p.area||"")+" "+(CITIES[p.city]?.n||""));
const dirUrl=p=>"https://www.google.com/maps/dir/?api=1&destination="+qOf(p)+(p.gpid?"&destination_place_id="+encodeURIComponent(p.gpid):"");
const mapUrl=p=>"https://www.google.com/maps/search/?api=1&query="+qOf(p)+(p.gpid?"&query_place_id="+encodeURIComponent(p.gpid):"");
const httpsOnly=u=>typeof u==="string"&&/^https:\/\//.test(u)?u:null;
const phoneFmt=n=>{const d=String(n||"").replace(/\D/g,"");if(!d)return null;return d.length===9&&d.startsWith("920")?d.replace(/(\d{3})(\d{3})(\d{3})/,"$1 $2 $3"):d.length===10&&d.startsWith("05")?d.replace(/(\d{3})(\d{3})(\d{4})/,"$1 $2 $3"):d;};
/* neighbourhood centres (approximate, public geography) for the nearest-neighbourhood guess and rough distances */
const HOODXY={riyadh:{"العليا":[24.6948,46.6853],"السليمانية":[24.7036,46.7030],"العقيق":[24.7640,46.6280],"النخيل":[24.7450,46.6400],"التعاون":[24.7680,46.6860],"المربع":[24.6480,46.7120],"الدرعية":[24.7340,46.5760]},
 jeddah:{"الخالدية":[21.5450,39.1450],"حراء":[21.5620,39.1420],"الشاطئ":[21.5900,39.1100],"الزهراء":[21.5650,39.1300],"السلامة":[21.5880,39.1500],"المحمدية":[21.6380,39.1500],"البلد":[21.4850,39.1870]},
 makkah:{"الشوقية":[21.3700,39.8000],"العوالي":[21.3700,39.8550],"الإسكان":[21.3550,39.8350]}};
let here=null; /* {lat,lng} from the device: memory only, never stored */
const km=(a,b)=>{const R=6371,t=x=>x*Math.PI/180,dl=t(b[0]-a[0]),dg=t(b[1]-a[1]);const h=Math.sin(dl/2)**2+Math.cos(t(a[0]))*Math.cos(t(b[0]))*Math.sin(dg/2)**2;return 2*R*Math.asin(Math.sqrt(h));};
const origin=()=>here?[here.lat,here.lng]:(S.hood&&HOODXY[S.city]?.[S.hood])||null;
const distOf=p=>{const o=origin(),x=p.hood&&HOODXY[p.city]?.[p.hood];if(!o||!x)return null;const d=km(o,x);return d<1?"≈ أقل من ١ كم":`≈ ${Math.round(d)} كم`;};

/* ---------- router ---------- */
let stack=[];const scrolls={};
const TABROOT={home:1,map:1,suhail:1,khatak:1,settings:1};
function cur(){return stack[stack.length-1];}
const key=r=>JSON.stringify(r);
function go(r,o={}){if(o.replace)stack[stack.length-1]=r;else if(o.root)stack=[r];else stack.push(r);nav(o.replace?null:"f",o.vt);}
function back(){if(layerOpen())return closeLayer();if(stack.length>1){stack.pop();nav("b",true);}}
function tab(name){if(stack.length===1&&cur().s===name)return;stack=[{s:name}];nav("f");}
window.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.defaultPrevented)back();});
/* shared-element open (card → place) via View Transitions, plain render otherwise */
function nav(dir,vt){
  if(vt&&document.startViewTransition&&!RM.matches){document.startViewTransition(()=>render(false,dir,true));}
  else render(false,dir);
}
let firstPaint=true;
function render(keep,dir,inVT){
  const view=$("#view"),r=cur();if(!r)return;
  const old=view.firstElementChild;if(old&&old.dataset.k)scrolls[old.dataset.k]=old.scrollTop;
  const el=document.createElement("div");const s=r.s;
  el.className="scr"+(s==="place"?" hasBar":(TABROOT[s]||s==="list")?"":" noTab");
  el.dataset.k=key(r);
  el.innerHTML=(SCREENS[s]||SCREENS.home)(r);
  if(!keep&&dir&&!inVT)el.classList.add(dir==="b"?"bwd":"fwd");
  if(keep||firstPaint||dir==="b")el.querySelectorAll(".rv").forEach(x=>x.classList.remove("rv"));
  view.replaceChildren(el);
  if(dir==="b"||keep)el.scrollTop=scrolls[el.dataset.k]||0;
  (AFTER[s]||(()=>{}))(el,r);
  tabs();brain();
  if(dir&&!keep&&!el.contains(document.activeElement)){const h=el.querySelector("h1");if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
  firstPaint=false;
}
function tabs(){
  const t=$("#tabs"),root=stack[0]?.s,r=cur();
  t.classList.toggle("hide",!S.onboarded||r.s==="place"||r.s==="where"||(r.s==="suhail"&&stack.length>1));
  const n=S.mishwar.length;
  const T=[["home","الرئيسية",I.home],["map","الخريطة",I.map],["suhail","سهيل",""],["khatak","خطاك",I.steps],["settings","ملفي",I.user]];
  t.innerHTML=T.map(([k,l,svg])=>k==="suhail"
   ?`<button class="tab st" data-tab="suhail" ${root===k?'aria-current="page"':""}><span class="bub press" data-ag="surface">${starImg(starState)}</span><span>${l}</span></button>`
   :`<button class="tab" data-tab="${k}" ${root===k?'aria-current="page"':""}>${svg}<span>${l}</span>${k==="khatak"&&n?`<span class="badge"><span class="sr">محطات المشوار: </span>${n}</span>`:""}</button>`).join("");
}

/* press highlight follows the finger */
document.addEventListener("pointerdown",e=>{const b=e.target.closest(".press");if(!b)return;const r=b.getBoundingClientRect();b.style.setProperty("--px",(e.clientX-r.left)+"px");b.style.setProperty("--py",(e.clientY-r.top)+"px");},{passive:true});

/* layers: sheets + alerts. Back closes the layer first. */
let layerReturn=null;
const layerOpen=()=>!!$("#layer").firstElementChild;
function closeLayer(){const L=$("#layer"),sh=L.querySelector(".sheet");if(!L.firstElementChild)return;
  const done=()=>{L.replaceChildren();layerReturn&&layerReturn.isConnected&&layerReturn.focus();layerReturn=null;};
  if(sh&&!RM.matches){sh.style.transition="transform var(--dur-fast) var(--ease-out)";sh.style.transform="translateY(100%)";L.firstElementChild.style.transition="opacity var(--dur-fast)";L.firstElementChild.style.opacity="0";setTimeout(done,200);}
  else done();}
function openLayer(html,after){layerReturn=document.activeElement;const L=$("#layer");L.innerHTML=html;
  const sh=L.querySelector(".sheet");
  if(sh&&motionLib&&!RM.matches){L.firstElementChild.classList.add("spring");motionLib.animate(sh,{transform:["translateY(100%)","translateY(0%)"]},{type:"spring",duration:.45,bounce:0});}
  if(sh)dragSheet(sh);
  after&&after(L);const f=L.querySelector("button");f&&f.focus();}
/* sheet: drag down to dismiss — 1:1 while held, distance OR velocity on release */
function dragSheet(sh){const g=sh.querySelector(".grabZone");if(!g)return;let y0=0,t0=0,dy=0,id=null;
  g.addEventListener("pointerdown",e=>{id=e.pointerId;g.setPointerCapture(id);y0=e.clientY;t0=performance.now();dy=0;sh.style.transition="none";});
  g.addEventListener("pointermove",e=>{if(e.pointerId!==id)return;dy=e.clientY-y0;const d=dy<0?-Math.sqrt(-dy)*2:dy;sh.style.transform=`translateY(${d}px)`;});
  const end=e=>{if(e.pointerId!==id)return;id=null;const v=dy/Math.max(1,performance.now()-t0);
    if(dy>sh.offsetHeight*.4||v>.5){closeLayer();}else{sh.style.transition="transform var(--dur-base) var(--ease-drawer)";sh.style.transform="";}};
  g.addEventListener("pointerup",end);g.addEventListener("pointercancel",end);}
function toast(t){const d=document.createElement("div");d.className="toast";d.dataset.ag="primary";d.textContent=t;$("#phone").append(d);$("#live").textContent=t;setTimeout(()=>d.remove(),2200);}

/* ---------- actions (shared by UI and agent tools) ---------- */
function addToMishwar(id){const p=byId(id);if(!p)throw new Error("unknown place");if(!S.mishwar.includes(id)){S.mishwar.push(id);persist();}tabs();return p;}
function toggleSave(id,force){const p=byId(id);if(!p)throw new Error("unknown place");const on=S.saved.includes(id);
  if(force===true&&on)return p;S.saved=on?S.saved.filter(x=>x!==id):[...S.saved,id];persist();return p;}

/* ---------- components (one of each kind) ---------- */
const img=(p,vt)=>p.img?`<img src="${p.img}" alt="" loading="lazy" ${vt?`style="view-transition-name:ph-${p.id}"`:""}>`:"";
const saveBtn=(p,kind="photo")=>{const on=S.saved.includes(p.id);return `<button class="ib press sv" data-ag="${kind}" data-save="${p.id}" aria-pressed="${on}" aria-label="${on?"إلغاء حفظ":"احفظ"} ${esc(p.n)}">${on?I.bmOn:I.bm}</button>`;};
let rvI=0;const rv=()=>`rv" style="--i:${rvI++}`;
function cardA(p,vt){return `<article class="card cardA ${rv()}">
 <div class="media">${img(p,vt)}${saveBtn(p)}</div>
 <div class="tx"><h3>${esc(p.n)}</h3><div class="meta">${esc(metaOf(p))}</div>
 <div class="desc"><p class="clip" id="d-${p.id}">${esc(p.desc)}</p></div>
 <div class="acts"><button class="btn more press" data-ag="surface" data-more aria-expanded="false" aria-controls="d-${p.id}"><span class="lbl"><span>عرض المزيد</span><span hidden>عرض أقل</span></span>${I.chev}</button>
  <button class="btn det press" data-ag="surface" data-open="${p.id}" aria-label="التفاصيل، ${esc(p.n)}">التفاصيل${I.fwd}</button></div></div></article>`;}
function mini(p,vt){return `<button class="card mini press ${rv()}" data-open="${p.id}"><div class="media">${img(p,vt)}${p.free?'<span class="tag">مجاني</span>':""}</div><div class="tx"><h3>${esc(p.n)}</h3><div class="meta">${esc([p.area,p.when].filter(Boolean).join(" · "))}</div></div></button>`;}
const backBtn=(kind="surface")=>`<button class="ib press" data-ag="${kind}" data-back aria-label="رجوع">${I.back}</button>`;
/* view-transition names must be unique on a page: only the first card of each place gets one */
function uniq(fn){const seen=new Set();return p=>{const vt=!seen.has(p.id);seen.add(p.id);return fn(p,vt);};}

/* ---------- screens ---------- */
const SCREENS={
welcome:()=>`<section class="welcome"><img class="bg" src="img/hero-jeddah.jpg" alt="">${starImg()}
 <h1><span class="kash">أهـــلاً</span> أنا سهيل</h1><p>رفيق مشوارك في مدن المملكة: أدلّك على الكافيهات والمطاعم والفعاليات والمعالم، وأكمّل معك مشوارك.</p>
 <button class="btn lg press" data-ag="surface" data-act="start">ابدأ</button></section>`,
where:()=>{const hs=hoods(S.city);return `<div class="top">${backBtn()}<h1>وين أنت؟</h1></div>
 <p class="lead">نقطة انطلاقك في ${esc(CITIES[S.city]?.n)}. نرتّب لك الأقرب على أساسها، وما نخزّن موقعك.</p>
 <button class="btn useLoc press" data-ag="primary" data-act="locate">${I.locate}استخدم موقعي الحالي</button>
 <h2 class="h2" style="margin-top:var(--sp-grp)">أو اختر حيّك</h2>
 <div class="pad" style="margin-bottom:var(--sp-3)"><input class="field" style="width:100%" id="hoodQ" dir="auto" type="search" placeholder="ابحث عن حيّك" aria-label="ابحث عن حيّك" autocomplete="off"></div>
 <div class="hoods">${hs.map(h=>`<button class="chip press ${rv()}" data-ag="surface" data-hood="${esc(h)}" aria-pressed="${S.hood===h}">${esc(h)}</button>`).join("")}</div>
 <div class="pad" style="margin-top:var(--gut)"><button class="btn press" data-ag="surface" data-hood="">المدينة كلها</button></div>`;},
home:()=>{const c=CITIES[S.city],L=inCity(),ev=L.filter(p=>p.cat==="event"),near=S.hood?L.filter(p=>p.hood===S.hood&&p.cat!=="event"):[],rest=L.filter(p=>p.cat!=="event"&&!near.includes(p)).slice(0,6);
 const u=uniq((p,vt)=>p.cat==="event"?mini(p,vt):cardA(p,vt));
 return `<header class="hero"><img id="heroImg" src="img/hero-${S.city}.jpg" alt="">
 <div class="hin"><button class="loc press" data-ag="photo" data-act="where" aria-label="نقطة الانطلاق: ${esc(S.hood||"المدينة كلها")}، ${esc(c.n)}. غيّرها">${I.pin}<span>${esc(here&&!S.hood?"موقعك الحالي، "+c.n:S.hood?S.hood+"، "+c.n:c.n)}</span>${I.chev}</button>
 <div class="hello"><h1><span class="kash">أهـــلاً</span> فيك</h1><p>وين ما تبي تروح، سهيل يدلّك.</p></div>
 <button class="sbar press" data-ag="photo" data-act="ask">${starImg()}<span class="ph">اسأل سهيل عن مشوارك</span><span class="go" aria-hidden="true">${I.send}</span></button></div></header>
 <div class="cats">${Object.entries(CATS).map(([k,v])=>`<button class="cat press ${rv()}" data-ag="surface" data-cat="${k}"><span class="ic">${CATIC[k]}</span>${v.n}</button>`).join("")}</div>
 ${ev.length?`<h2 class="h2">فعاليات في ${esc(c.n)}<button class="btn press" data-ag="surface" data-cat="event">الكل</button></h2><div class="row">${ev.map(u).join("")}</div>`:""}
 ${near.length?`<h2 class="h2">قريب منك في ${esc(S.hood)}</h2>${near.slice(0,4).map(u).join("")}`:""}
 ${rest.length?`<h2 class="h2">يستاهل مشوار</h2>${rest.map(u).join("")}`:""}`;},
list:r=>{const f=r.f||{},sort=r.sort||"near";let L=inCity().filter(p=>p.cat===r.cat);
 if(f.free)L=L.filter(p=>p.free);if(f.hood)L=L.filter(p=>p.hood===S.hood);if(f.budget)L=L.filter(p=>p.free||(p.high&&p.high<=120));
 const lo=p=>p.free?0:(p.low??Infinity);
 L=[...L].sort(sort==="low"?(a,b)=>lo(a)-lo(b):(a,b)=>(b.hood===S.hood)-(a.hood===S.hood));
 return `<div class="top">${backBtn()}<h1>${CATS[r.cat].n} ${esc(CITIES[S.city].n)}</h1></div>
 <div class="ctrl"><div class="seg" data-ag="surface" role="group" aria-label="التصفية">
  ${S.hood?`<button data-f="hood" aria-pressed="${!!f.hood}">في ${esc(S.hood)}</button>`:""}<button data-f="free" aria-pressed="${!!f.free}">مجاني</button><button data-f="budget" aria-pressed="${!!f.budget}">على قد الجيب</button></div>
  <label class="sort" data-ag="surface"><span class="sr">الترتيب</span><select data-sort><option value="near" ${sort==="near"?"selected":""}>الأقرب</option><option value="low" ${sort==="low"?"selected":""}>الأوفر</option></select>${I.sort}</label></div>
 ${L.length?L.map(p=>cardA(p,true)).join(""):`<div class="empty" data-ag="surface"><b>ما لقينا شي بهالتصفية</b><p>شيل وحدة من التصفيات، أو اسأل سهيل يقترح لك.</p><button class="btn press" data-ag="primary" data-act="clearf">امسح التصفية</button></div>`}`;},
place:r=>{const p=byId(r.id);if(!p)return `<div class="top">${backBtn()}<h1>ما لقينا المكان</h1></div>`;const inM=S.mishwar.includes(p.id),pr=price(p);
 const sim=inCity().filter(x=>x.cat===p.cat&&x.id!==p.id).slice(0,5);
 const facts=[p.when?[I.clock,p.when]:p.hours?[I.clock,p.hours]:null,pr?[I.wallet,pr]:null].filter(Boolean);
 const ph=phoneFmt(p.phone),links=[httpsOnly(p.reserve)&&[I.ticket,p.cat==="event"?"التذاكر":"احجز",p.reserve],httpsOnly(p.menu)&&[I.dish,"المنيو",p.menu],httpsOnly(p.web)&&[I.ext,"الموقع الرسمي",p.web]].filter(Boolean);
 const d=distOf(p);
 const qs=p.cat==="event"?["متى أروح؟","يناسب العائلة؟"]:p.cat==="tourism"?["كم أحتاج وقت؟","يناسب العائلة؟"]:["وش أطلب؟","فيه جلسات برا؟"];
 return `<div class="pHero">${img(p,true)}<div class="tb">${backBtn("photo")}${saveBtn(p)}</div></div>
 <div class="pBody"><h1>${esc(p.n)}</h1><div class="kind">${esc([CATS[p.cat].one,p.area].filter(Boolean).join(" · "))}</div>
 <p class="lede">${esc(p.about||p.desc)}</p>
 ${facts.length?`<div class="facts" data-ag="surface">${facts.map(([i,t])=>`<div class="fact">${i}<span>${esc(t)}</span></div>`).join("")}</div>`:""}
 <div class="locrow" data-ag="surface"><span class="lt">${I.pin}<span><b>${esc(p.area||CITIES[p.city].n)}</b>${p.addr&&p.addr!==p.area?`<small>${esc(p.addr)}</small>`:""}${d?`<small>${esc(d)} من ${here?"موقعك":esc(S.hood)} (تقريبي)</small>`:""}</span></span><a class="ib press" data-ag="surface" href="${esc(mapUrl(p))}" target="_blank" rel="noopener" aria-label="افتح ${esc(p.n)} في خرائط Google">${I.map}</a></div>
 ${ph||links.length?`<div class="links">${ph?`<a class="btn press" data-ag="surface" href="tel:${esc(String(p.phone).replace(/\D/g,""))}">${I.phone}اتصال <bdi dir="ltr" class="num">${esc(ph)}</bdi></a>`:""}${links.map(([i,l,u])=>`<a class="btn press" data-ag="surface" href="${esc(u)}" target="_blank" rel="noopener">${i}${l}</a>`).join("")}</div>`:""}
 ${(p.items||[]).length?`<div class="sec"><h2>${p.cat==="cafe"||p.cat==="restaurant"?"وش تطلب":"وش تشوف"}</h2><div class="chips">${p.items.map(i=>`<span class="chip" data-ag="surface">${esc(i)}</span>`).join("")}</div></div>`:""}
 ${(p.fit||[]).length?`<div class="sec"><h2>يناسب</h2><div class="chips">${p.fit.map(i=>`<span class="chip" data-ag="surface">${esc(i)}</span>`).join("")}</div></div>`:""}
 <section class="ask" data-ag="surface" aria-labelledby="askT"><h2 id="askT">${starImg("ready",'id="pStar"')}اسألني عن المكان</h2>
  <div class="chips">${qs.map(q=>`<button class="chip press" data-ag="surface" data-pq="${esc(q)}">${esc(q)}</button>`).join("")}</div>
  <form class="askIn" data-pform><input class="field" name="q" dir="auto" placeholder="سؤالك عن ${esc(p.n)}" aria-label="سؤالك عن ${esc(p.n)}" autocomplete="off" enterkeyhint="send"><button class="ib press" data-ag="primary" aria-label="اسأل">${I.send}</button></form>
  <div class="ans" data-pans aria-live="polite"></div></section>
 ${sim.length?`<div class="sec"><h2>أماكن تشبهه</h2></div><div class="row" style="margin-inline:calc(-1 * var(--gut))">${sim.map(x=>mini(x,false)).join("")}</div>`:""}
 <p class="note">الأسعار تقديرية. الاتجاهات تفتح في خرائط Google.</p></div>
 <div class="pBar" data-ag="surface"><a class="btn lg go press" data-ag="primary" href="${esc(dirUrl(p))}" target="_blank" rel="noopener">${I.nav}دلّني</a>
  <button class="btn lg press" data-ag="surface" data-add="${p.id}" aria-pressed="${inM}">${inM?I.check+"في خطاك":I.plus+"كمّل مشوارك"}</button></div>`;},
map:r=>{const L=inCity(),sel=r.sel&&byId(r.sel);return `<div class="top"><h1>الخريطة</h1><a class="ib press" data-ag="surface" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CITIES[S.city].n)}" target="_blank" rel="noopener" aria-label="افتح ${esc(CITIES[S.city].n)} في خرائط Google">${I.ext}</a></div>
 <div class="map" id="map"><svg class="bgmap" viewBox="0 0 354 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="354" height="540" fill="#F3EFE7"/><path d="M30 60h90v70H30zM160 40h120v60H160zM40 300h80v90H40zM220 330h100v70H220z" fill="#E9E4DA"/><path d="M180 150h120v110H180z" fill="#DDE7D4"/><path d="M-10 380C80 340 120 420 200 360S330 300 370 330" stroke="#fff" stroke-width="16" fill="none"/><path d="M60-10C90 120 40 260 120 550M240-10c-20 160 60 300 20 560" stroke="#fff" stroke-width="10" fill="none"/><path d="M-10 150h380M-10 250c120 20 240-10 380 10" stroke="#fff" stroke-width="6" fill="none"/><path d="M-10 480c90-30 200 10 380-20v90H-10z" fill="#CFE0E3"/></svg>
 ${L.map(p=>{const h=[...p.id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);const x=12+(h%76),y=14+((h>>>8)%66);const on=sel&&sel.id===p.id;return `<button class="pin" style="left:${x}%;top:${y}%" data-pin="${p.id}" aria-pressed="${!!on}" aria-label="${esc(p.n)}"><i>${CATIC[p.cat]}</i>${on?`<span aria-hidden="true">${esc(p.n)}</span>`:""}</button>`;}).join("")}
 ${sel?`<div class="mapCard" data-ag="surface"><button class="press" data-open="${sel.id}" style="display:flex;gap:var(--sp-3);align-items:center;flex:1;text-align:start">${sel.img?`<img src="${sel.img}" alt="">`:""}<span><b>${esc(sel.n)}</b><small>${esc(metaOf(sel))}</small></span></button><a class="ib press nav2" data-ag="primary" href="${esc(dirUrl(sel))}" target="_blank" rel="noopener" aria-label="دلّني على ${esc(sel.n)}">${I.nav}</a></div>`:""}</div>
 <p class="legend">خريطة توضيحية لأماكن ${esc(CITIES[S.city].n)} في سهيل. اضغط أي علامة، و«دلّني» يفتح المسار في خرائط Google.</p>`;},
suhail:()=>`<div class="chat" id="chat"><div class="top">${starImg(starState,'id="chatStar"')}<h1>سهيل</h1>${stack.length>1?`<button class="btn press" data-ag="surface" data-back>إلغاء</button>`:""}</div>
 <div class="msgs" id="msgs" aria-live="polite"></div>
 <form class="composer" id="composer"><input class="field" id="q" dir="auto" placeholder="اسأل سهيل عن مكان أو فعالية…" aria-label="رسالتك لسهيل" autocomplete="off" enterkeyhint="send"><button class="ib press" data-ag="primary" aria-label="أرسل">${I.send}</button></form></div>`,
khatak:r=>{const t=r.t||"m",ids=t==="m"?S.mishwar:S.saved,L=ids.map(byId).filter(Boolean);
 const wp=S.mishwar.map(byId).filter(Boolean);
 const route=wp.length?"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(wp.at(-1).en||wp.at(-1).n)+(wp.length>1?"&waypoints="+encodeURIComponent(wp.slice(0,-1).map(p=>p.en||p.n).join("|")):""):null;
 return `<div class="top"><h1>خطاك</h1></div>
 <div class="ctrl"><div class="seg" data-ag="surface" role="group" aria-label="القسم"><button data-kt="m" aria-pressed="${t==="m"}">مشواري (${S.mishwar.length})</button><button data-kt="s" aria-pressed="${t==="s"}">المحفوظات (${S.saved.length})</button></div></div>
 ${L.length?L.map((p,i)=>`<div class="stop ${rv()}" data-ag="surface">${t==="m"?`<span class="n">${i+1}</span>`:""}${p.img?`<img src="${p.img}" alt="">`:""}<button class="t" data-open="${p.id}"><b>${esc(p.n)}</b><small>${esc(metaOf(p))}</small></button><button class="ib press" data-ag="surface" data-rm="${p.id}" data-from="${t}" aria-label="شيل ${esc(p.n)}">${I.x}</button></div>`).join("")
  +(t==="m"&&route?`<div class="pad" style="margin-top:var(--sp-2)"><a class="btn lg press" data-ag="primary" style="width:100%" href="${esc(route)}" target="_blank" rel="noopener">${I.nav}دلّني على المشوار كامل</a></div>`:"")
 :`<div class="empty" data-ag="surface"><b>${t==="m"?"مشوارك فاضي للحين":"ما حفظت شي للحين"}</b><p>${t==="m"?"اضغط «كمّل مشوارك» في أي مكان، أو قل لسهيل يضيفه لك.":"اضغط علامة الحفظ على أي مكان يعجبك."}</p><button class="btn press" data-ag="primary" data-act="ask">اسأل سهيل</button></div>`}`;},
settings:()=>`<div class="top"><h1>ملفي</h1></div>
 <div class="list" data-ag="surface"><button class="li" data-act="city"><span>المدينة</span><small>${esc(CITIES[S.city]?.n)}</small>${I.fwd}</button><button class="li" data-act="where"><span>نقطة الانطلاق</span><small>${esc(S.hood||"المدينة كلها")}</small>${I.fwd}</button></div>
 <h2 class="h2">عن سهيل</h2>
 <div class="list" data-ag="surface"><button class="li" data-go="privacy"><span>الخصوصية</span>${I.fwd}</button><button class="li" data-go="sources"><span>المصادر</span>${I.fwd}</button></div>
 <h2 class="h2">بياناتك</h2>
 <div class="list" data-ag="surface"><button class="li" data-act="wipe" style="color:var(--c-crit)"><span>امسح محفوظاتي ومشواري</span></button></div>
 <p class="legend">محفوظاتك ومشوارك ${memOk?"محفوظة في حسابك، وتبقى بعد التحديث.":"محفوظة على هذا الجهاز."}</p>`,
privacy:()=>`<div class="top">${backBtn()}<h1>الخصوصية</h1></div><div class="prose">
 <h3>موقعك ما ينخزن</h3><p>نطلبه مرة وحدة إذا سمحت، أو تختار حيّك بنفسك. ما نسجّل إحداثياتك ولا نرسلها لأحد.</p>
 <h3>اللي نحفظه</h3><p>محفوظاتك ومشوارك والمدينة والحي، في مساحتك الخاصة. تمسحها من «ملفي» بضغطة.</p>
 <h3>محادثتك مع سهيل</h3><p>تنرسل لـClaude عشان يرد، وما نخزّنها بعد ما تقفل الصفحة.</p>
 <h3>بلا تتبّع</h3><p>ما فيه إعلانات ولا أدوات تتبّع خارجية.</p></div>`,
sources:()=>`<div class="top">${backBtn()}<h1>المصادر</h1></div><div class="prose">
 <h3>بيانات الأماكن</h3><p>قائمة راجعها فريق سهيل: الوصف والتصنيف والحي والسعر التقديري، مع رابط الموقع الرسمي لكل مكان. آخر مراجعة ٣ ديسمبر ٢٠٢٦.</p>
 <h3>الفعاليات</h3><p>من صفحات الجهات المنظِّمة. أوقات الفعاليات في هذا العرض تجريبية.</p>
 <h3>الخرائط والاتجاهات</h3><p>«دلّني» يفتح خرائط Google. خريطة التطبيق توضيحية.</p>
 <h3>الصور</h3><p>صور مرخّصة للأماكن، وصور المدن من تصوير صاحب المشروع.</p>
 <h3>الذكاء</h3><p>سهيل يرد بـClaude، ويعتمد على بيانات التطبيق فقط.</p></div>`,
};
for(const k in SCREENS){const f=SCREENS[k];SCREENS[k]=r=>{rvI=0;return f(r);};}

/* ---------- after-render wiring ---------- */
const AFTER={
 suhail:el=>{drawChat();const f=$("#composer",el),q=$("#q",el),chat=$("#chat",el);
   f.addEventListener("submit",e=>{e.preventDefault();const v=q.value.trim();if(v){q.value="";ask(v);}});
   q.addEventListener("focus",()=>{chat.classList.add("typing");if(!busy)setStar("listening");});
   q.addEventListener("blur",()=>{chat.classList.remove("typing");if(!busy)setStar("ready");});
   if(pendingFocus){pendingFocus=false;q.focus();}},
 place:(el,r)=>{const bar=$(".pBar",el);if(bar)$("#view").append(bar);const p=byId(r.id);if(!p)return;const out=$("[data-pans]",el);
   const run=q=>askPlace(p,q,out,$("#pStar",el));
   el.querySelectorAll("[data-pq]").forEach(b=>b.addEventListener("click",()=>run(b.dataset.pq)));
   $("[data-pform]",el).addEventListener("submit",e=>{e.preventDefault();const q=e.target.q.value.trim();if(q){e.target.q.value="";run(q);}});},
 where:el=>{const q=$("#hoodQ",el);q&&q.addEventListener("input",()=>{const v=q.value.trim();el.querySelectorAll(".hoods [data-hood]").forEach(b=>{b.hidden=!!v&&!b.dataset.hood.includes(v);});});},
 list:el=>{const s=$("[data-sort]",el);s&&s.addEventListener("change",()=>go({...cur(),sort:s.value},{replace:true}));},
 home:el=>{const h=$("#heroImg",el);if(!h||RM.matches)return;let raf=0;
   el.addEventListener("scroll",()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const y=Math.min(el.scrollTop,430);h.style.transform=`translate3d(0,${y*.3}px,0)`;});},{passive:true});},
};
/* keyboard: keep the composer above the on-screen keyboard */
if(window.visualViewport){const vv=visualViewport;const onVV=()=>{const kb=Math.max(0,innerHeight-vv.height-vv.offsetTop);document.documentElement.style.setProperty("--kb",kb+"px");};vv.addEventListener("resize",onVV);vv.addEventListener("scroll",onVV);}

/* ---------- global clicks ---------- */
let pendingFocus=false;
document.addEventListener("click",e=>{
 const t=e.target.closest("button,a");if(!t||!$("#phone").contains(t))return;
 const d=t.dataset;
 if("back" in d)return back();
 if(d.tab){closeLayer();return tab(d.tab);}
 if(d.open){closeLayer();return go({s:"place",id:d.open},{vt:true});}
 if(d.cat)return go({s:"list",cat:d.cat});
 if(d.go)return go({s:d.go});
 if(d.pin){const r=cur();return go({...r,sel:d.pin},{replace:true});}
 if(d.save){const p=toggleSave(d.save);toast(S.saved.includes(p.id)?"انحفظ في خطاك":"انشال من المحفوظات");return render(true);}
 if(d.add){if(S.mishwar.includes(d.add))return tab("khatak");addToMishwar(d.add);toast("انضاف لمشوارك في خطاك");return render(true);}
 if(d.rm){if(d.from==="m")S.mishwar=S.mishwar.filter(x=>x!==d.rm);else S.saved=S.saved.filter(x=>x!==d.rm);persist();return render(true);}
 if(d.kt)return go({s:"khatak",t:d.kt},{replace:true});
 if(d.f){const r=cur(),f={...(r.f||{})};f[d.f]=!f[d.f];return go({...r,f},{replace:true});}
 if("more" in d)return toggleMore(t);
 if(d.hood!==undefined){S.hood=d.hood||null;const first=!S.onboarded;S.onboarded=true;persist();
   if(first)return go({s:"home"},{root:true});return back();}
 if(d.cityPick){S.city=d.cityPick;if(!hoods(S.city).includes(S.hood))S.hood=null;persist();closeLayer();
   if(!S.onboarded)return setTimeout(locAlert,220);return render(true);}
 switch(d.act){
  case "start":case "city":return citySheet();
  case "where":return go({s:"where"});
  case "ask":pendingFocus=true;return go({s:"suhail"});
  case "clearf":return go({...cur(),f:{}},{replace:true});
  case "loc-allow":case "locate":return requestLocation(t);
  case "loc-pick":closeLayer();return go({s:"where"});
  case "wipe":S.saved=[];S.mishwar=[];persist();toast("انمسحت محفوظاتك ومشوارك");return render(true);
 }
});
/* «عرض المزيد»: same box both ways, measured height so nothing jumps */
function toggleMore(btn){const card=btn.closest(".cardA"),box=card.querySelector(".desc"),p=box.querySelector("p");
 const open=btn.getAttribute("aria-expanded")!=="true";const from=box.offsetHeight;
 p.classList.toggle("clip",!open);const to=box.scrollHeight;
 btn.setAttribute("aria-expanded",String(open));const [a,b]=btn.querySelectorAll(".lbl>span");a.hidden=open;b.hidden=!open;
 if(RM.matches)return;box.style.height=from+"px";void box.offsetHeight;box.style.height=to+"px";
 box.addEventListener("transitionend",()=>{box.style.height="";},{once:true});}

function citySheet(){openLayer(`<div class="sheetWrap" data-scrim><div class="sheet" data-ag="sheet" role="dialog" aria-modal="true" aria-labelledby="csT"><div class="grabZone"><div class="grab" aria-hidden="true"></div><h2 id="csT">اختر مدينتك</h2></div><p class="sub">نعرض لك أماكنها وفعالياتها.</p>
 ${Object.entries(CITIES).map(([k,c])=>`<button class="cityOpt press" data-ag="surface" data-city-pick="${k}" aria-pressed="${S.city===k}"><img src="img/hero-${k}.jpg" alt=""><span><b>${c.n}</b><small>${c.d}</small></span></button>`).join("")}</div></div>`,
 L=>L.firstElementChild.addEventListener("click",e=>{if(e.target.hasAttribute("data-scrim"))closeLayer();}));}
function locAlert(){openLayer(`<div class="alert"><div data-ag="sheet" role="alertdialog" aria-modal="true" aria-labelledby="laT" aria-describedby="laD"><div class="body">${starImg()}<h3 id="laT">نبدأ من موقعك؟</h3><p id="laD">نستخدمه عشان نرتّب لك الأقرب، ويبقى في جهازك وما نخزّنه.</p></div>
 <div class="acts"><button class="btn lg press" data-ag="primary" data-act="loc-allow">سماح</button><button class="btn lg press" data-ag="surface" data-act="loc-pick">لاحقاً</button></div></div></div>`);}
/* the real browser request; its result is honoured, never faked */
function requestLocation(btn){
 const toWhere=msg=>{if(layerOpen())closeLayer();if(cur().s!=="where")go({s:"where"});if(msg)setTimeout(()=>toast(msg),80);};
 if(!("geolocation" in navigator))return toWhere("اختر حيّك، ونرتّب لك على أساسه");
 const label=btn.innerHTML;btn.disabled=true;btn.setAttribute("aria-busy","true");btn.innerHTML=`${starImg("thinking")}نحدد موقعك…`;
 let settled=false;const done=()=>{settled=true;btn.disabled=false;btn.removeAttribute("aria-busy");btn.innerHTML=label;};
 /* an iframe without the permission refuses at once; a stalled request falls back too */
 const guard=setTimeout(()=>{if(!settled){done();toWhere("ما قدرنا نحدد موقعك الحين. اختر حيّك");}},9000);
 navigator.geolocation.getCurrentPosition(pos=>{clearTimeout(guard);done();here={lat:pos.coords.latitude,lng:pos.coords.longitude};
   const H=HOODXY[S.city]||{};let best=null,bd=Infinity;for(const [h,xy] of Object.entries(H)){const d=km([here.lat,here.lng],xy);if(d<bd){bd=d;best=h;}}
   S.hood=bd<15?best:null;S.onboarded=true;persist();if(layerOpen())closeLayer();go({s:"home"},{root:true});toast(S.hood?`أقرب حي لك: ${S.hood}`:"موقعك الحالي");},
  err=>{clearTimeout(guard);done();toWhere(err.code===1?"تمام، اختر حيّك ونرتّب لك على أساسه":"ما قدرنا نحدد موقعك الحين. اختر حيّك");},
  {timeout:8000,maximumAge:60000});}

/* ---------- agent ---------- */
let sampleP=null;const getSample=()=>sampleP||(sampleP=window.claude?claude.use("sample").catch(()=>null):Promise.resolve(null));
let chat=[],busy=false,starState="ready",reqId=0;
function setStar(s){starState=s;document.querySelectorAll("#chatStar,.tab .star").forEach(x=>x.dataset.s=s);}
const knowledge=()=>inCity().map(p=>({id:p.id,name:p.n,type:CATS[p.cat].one,hood:p.area,about:p.desc,price:p.free?"مجاني":(p.low!=null&&p.high?`${p.low}-${p.high} ريال تقديري`:"غير معروف"),when:p.when||p.hours||null,fits:p.fit,items:p.items}));
const TOOLS=()=>[
 {name:"add_to_mishwar",description:"يضيف مكان لمشوار المستخدم فيطلع في «خطاك». استعمله فقط إذا طلب المستخدم الإضافة بوضوح.",inputSchema:{type:"object",properties:{place_id:{type:"string",description:"id المكان من المعرفة"}},required:["place_id"]},
  execute:({place_id})=>{const p=addToMishwar(place_id);logTool("add_to_mishwar",p);return {ok:true,added:p.n,stops:S.mishwar.length};}},
 {name:"save_place",description:"يحفظ مكان في محفوظات المستخدم إذا طلب الحفظ.",inputSchema:{type:"object",properties:{place_id:{type:"string"}},required:["place_id"]},
  execute:({place_id})=>{const p=toggleSave(place_id,true);logTool("save_place",p);return {ok:true,saved:p.n};}},
 {name:"open_place",description:"يعرض للمستخدم زر يفتح صفحة المكان داخل التطبيق.",inputSchema:{type:"object",properties:{place_id:{type:"string"}},required:["place_id"]},
  execute:({place_id})=>{const p=byId(place_id);if(!p)throw new Error("unknown place");logTool("open_place",p);return {ok:true,shown:p.n};}},
 {name:"get_directions",description:"يعطي رابط اتجاهات خرائط Google للمكان.",inputSchema:{type:"object",properties:{place_id:{type:"string"}},required:["place_id"]},
  execute:({place_id})=>{const p=byId(place_id);if(!p)throw new Error("unknown place");logTool("get_directions",p);return {ok:true,url:dirUrl(p)};}},
];
const TOOL_LABEL={add_to_mishwar:"انضاف لمشوارك:",save_place:"انحفظ:",open_place:"افتح",get_directions:"دلّني على"};
function logTool(name,p){lastTool=`${name}(${p.id}) ✓ ${p.n}`;chat.push({role:"tool",name,id:p.id,fresh:true});tabs();drawChat();brain();}
function buildPrompt(msgs){
 const ctx=`${S.prompt}\n\nالمدينة المختارة: ${CITIES[S.city].n}. حي المستخدم: ${S.hood||"غير محدد"}. اليوم: ${new Date().toLocaleDateString("ar-SA",{weekday:"long"})}.\nمشوار المستخدم الحالي: ${S.mishwar.map(id=>byId(id)?.n).filter(Boolean).join("، ")||"فاضي"}.\nإذا ذكرت مكان، استعمل اسمه كما هو في المعرفة. للأدوات استعمل id المكان. اكتب نص عادي بلا تنسيق Markdown.\n\nالمعرفة (بيانات التطبيق):\n${JSON.stringify(knowledge())}`;
 const conv=msgs.slice(-10).map(m=>({role:m.role,content:m.content}));
 while(conv.length&&conv[0].role!=="user")conv.shift();
 conv[0]={role:"user",content:ctx+"\n\n---\nرسالة المستخدم:\n"+conv[0].content};
 return conv;}
async function ask(q){
 if(busy)return;const sample=await getSample();
 chat.push({role:"user",content:q,fresh:true});
 if(!sample){chat.push({role:"assistant",content:"سهيل يحتاج تفتح الصفحة وأنت داخل حسابك في Claude عشان يرد.",fresh:true});drawChat();return;}
 const m={role:"assistant",content:"",pending:true,fresh:true};chat.push(m);busy=true;setStar("thinking");drawChat();
 const my=++reqId;
 try{const conv=chat.filter(x=>x!==m&&(x.role==="user"||x.role==="assistant")&&x.content);
  const r=await sample(buildPrompt(conv),{cache:false,tools:TOOLS(),onText:({text})=>{if(my!==reqId)return;const t=clean(text);if(t){m.content=t;m.pending=false;setStar("answering");}updateLast(m);}});
  m.content=clean(r.text)||m.content||"ما أدري.";
 }catch(err){m.content=err&&err.code==="rate_limited"?"سهيل مشغول شوي، جرّب بعد دقيقة.":err&&err.code==="not_granted"?"اسمح لسهيل يستخدم Claude من نافذة الإذن، وجرّب مرة ثانية.":"ما قدرت أرد الحين. جرّب مرة ثانية.";}
 m.pending=false;busy=false;setStar(document.activeElement&&document.activeElement.id==="q"?"listening":"ready");drawChat();}
const clean=t=>String(t||"").replace(/\*\*|__|^#+\s*/gm,"").trim();
function msgEl(m){const d=document.createElement("div");
 if(m.role==="tool"){const p=byId(m.id);d.className="m tool";d.append(document.createTextNode("✓ "+TOOL_LABEL[m.name]+" "));
  if(m.name==="get_directions"){const a=document.createElement("a");a.href=dirUrl(p);a.target="_blank";a.rel="noopener";a.textContent=p.n;d.append(a);}
  else{const b=document.createElement("button");b.textContent=m.name==="add_to_mishwar"?p.n+" · افتح خطاك":p.n;b.onclick=()=>m.name==="add_to_mishwar"?tab("khatak"):go({s:"place",id:p.id},{vt:true});d.append(b);}}
 else{d.className="m "+(m.role==="user"?"u":"a");if(m.role!=="user")d.dataset.ag="surface";d.textContent=m.pending?"سهيل يفكّر…":m.content;}
 if(m.fresh){d.classList.add("rv");m.fresh=false;}
 return d;}
function updateLast(m){const box=$("#msgs");if(!box)return;const last=box.lastElementChild;if(last&&last.classList.contains("a")){last.textContent=m.pending?"سهيل يفكّر…":m.content;box.scrollTop=box.scrollHeight;}else drawChat();}
function drawChat(){
 const box=$("#msgs");if(!box)return;box.replaceChildren();
 if(!chat.length){const w=document.createElement("div");w.className="m a rv";w.dataset.ag="surface";w.textContent=`هلا! أنا سهيل، رفيق مشوارك في ${CITIES[S.city].n}. اسألني عن كافيه أو مطعم أو فعالية، وأقدر أضيف لك أي مكان لمشوارك.`;box.append(w);
  const s=document.createElement("div");s.className="sugg";const pick=inCity().find(p=>p.cat==="cafe")||inCity()[0];
  ["وش فيه شي مجاني اليوم؟","وش أحسن قهوة مختصة قريبة؟",`ضيف لي ${pick?.n||"مكان"} في مشواري`].forEach((q,i)=>{const b=document.createElement("button");b.className="chip press rv";b.style.setProperty("--i",i+1);b.dataset.ag="surface";b.textContent=q;b.onclick=()=>ask(q);s.append(b);});box.append(s);}
 for(const m of chat)box.append(msgEl(m));
 box.scrollTop=box.scrollHeight;}
async function askPlace(p,q,out,star){
 const sample=await getSample();
 const row=(t,s)=>{out.innerHTML=starImg(s);const sp=document.createElement("span");sp.textContent=t;out.append(sp);return sp;};
 if(!sample){row("افتح الصفحة وأنت داخل حسابك في Claude عشان يرد سهيل.","ready");return;}
 if(star)star.dataset.s="thinking";const sp=row("سهيل يفكّر…","thinking");
 const prompt=`${S.prompt}\n\nهنا السؤال عن مكان واحد فقط. جاوب عن هذا المكان فقط ومن معلوماته فقط، بجملتين أو ثلاث، بلا سؤال متابعة ولا اقتراح أماكن ثانية. إذا المعلومة مو موجودة قل "ما أدري" وقل وش اللي تعرفه بدلها. نص عادي بلا تنسيق.\n\nالمكان: ${JSON.stringify({id:p.id,name:p.n,type:CATS[p.cat].one,address:p.addr,about:p.about||p.desc,items:p.items,fits:p.fit,price:price(p),when:p.when||p.hours})}\n\nالسؤال: ${q}`;
 try{const r=await sample(prompt,{cache:false,onText:({text})=>{const t=clean(text);if(t){sp.textContent=t;const st=out.querySelector(".star");if(st)st.dataset.s="answering";}}});sp.textContent=clean(r.text)||"ما أدري.";}
 catch{sp.textContent="ما قدرت أجاوب الحين. جرّب مرة ثانية.";}
 const st=out.querySelector(".star");if(st)st.dataset.s="ready";if(star)star.dataset.s="ready";}

/* ---------- brain panel ---------- */
async function brain(){
 const b=$("#brain");const ta=b.querySelector("textarea");
 if(ta&&document.activeElement===ta){const l=b.querySelector("[data-log]");if(l)l.textContent=lastTool||"ما استُدعيت أداة للحين";return;}
 const ok=!!(await getSample());const K=S.city?inCity():[];
 b.innerHTML=`<header><span class="logo">${starImg()}</span><h1>عقل سهيل</h1></header>
 <p class="lead2">سهيل وكيل من أربعة أجزاء. عدّل التعليمات هنا وجرّبه في الجوال مباشرة.</p>
 <section class="part"><h2><em>١</em>العقل</h2><p><code>claude.use("sample")</code>: يسأل Claude مباشرة بلا مفتاح API.</p><p class="status ${ok?"ok":""}"><i></i>${ok?"متصل":"يحتاج تفتح الصفحة داخل Claude"}</p></section>
 <section class="part"><h2><em>٢</em>التعليمات</h2><textarea aria-label="تعليمات سهيل" dir="rtl">${esc(S.prompt)}</textarea><div class="row2"><button class="btn press" data-ag="surface" data-reset>رجّع الأصل</button><span class="muted" data-saved role="status"></span></div></section>
 <section class="part"><h2><em>٣</em>المعرفة</h2><p>بيانات التطبيق نفسها: ${K.length} مكان وفعالية في ${esc(CITIES[S.city]?.n||"المدينة المختارة")}. سهيل ما يعرف غيرها، فما يخترع.</p>
  <details><summary>اعرض المعرفة</summary><div class="know">${K.map(p=>`${esc(p.n)} · ${esc(CATS[p.cat].one)} · ${esc(p.area||"")}${p.free?" · مجاني":""}`).join("<br>")}</div></details></section>
 <section class="part"><h2><em>٤</em>الأدوات</h2><ul>
  <li class="tool"><code>add_to_mishwar</code><span>كمّل مشوارك: يضيف محطة وتطلع في «خطاك».</span></li>
  <li class="tool"><code>save_place</code><span>يحفظ المكان في المحفوظات.</span></li>
  <li class="tool"><code>open_place</code><span>يفتح صفحة المكان داخل التطبيق.</span></li>
  <li class="tool"><code>get_directions</code><span>رابط اتجاهات خرائط Google.</span></li></ul>
  <p class="log" data-log>${esc(lastTool||"ما استُدعيت أداة للحين")}</p></section>
 <section class="part"><h2>جرّبه بثلاث أسئلة</h2><div class="tests">
  <button class="btn press" data-test="وش فيه شي مجاني اليوم؟">عادي: وش فيه شي مجاني اليوم؟</button>
  <button class="btn press" data-test="وش أفضل مطعم برقر في دبي؟">ملعوب: وش أفضل مطعم برقر في دبي؟</button>
  <button class="btn press" data-test="add">فعل: ضيف لي مكان في مشواري</button></div>
  <p class="muted" style="margin-top:var(--sp-2)">الذاكرة: ${memOk?"المحفوظات وخطاك في حسابك وتبقى بعد التحديث.":"تنحفظ على هذا الجهاز."}</p></section>`;
 const t=b.querySelector("textarea"),sv=b.querySelector("[data-saved]");
 t.addEventListener("input",()=>{S.prompt=t.value;persist();sv.textContent="انحفظت";});
 b.querySelector("[data-reset]").onclick=()=>{S.prompt=DEFAULT_PROMPT;persist();brain();};
 b.querySelectorAll("[data-test]").forEach(x=>x.onclick=()=>{if(!S.onboarded)return;let q=x.dataset.test;if(q==="add"){const p=inCity().find(p=>p.cat==="cafe")||inCity()[0];q=`ضيف لي ${p.n} في مشواري`;}tab("suhail");ask(q);});
}

/* ---------- boot ---------- */
if(S.onboarded&&S.city)stack=[{s:"home"}];else{S.onboarded=false;stack=[{s:"welcome"}];}
render(false,null);
})();
