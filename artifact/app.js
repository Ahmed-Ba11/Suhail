/* سهيل — Artifact app. Vanilla JS. All untrusted text goes through esc() or textContent. */
(()=>{
"use strict";
const DATA=window.SUHAIL_DATA||[];
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CITIES={riyadh:{n:"الرياض",d:"العاصمة وليلها الطويل"},jeddah:{n:"جدة",d:"البحر والبلد القديمة"},makkah:{n:"مكة المكرمة",d:"المعالم والمتاحف والأسواق"}};
const CATS={cafe:{n:"كافيهات",one:"كافيه"},restaurant:{n:"مطاعم",one:"مطعم"},event:{n:"فعاليات",one:"فعالية"},tourism:{n:"معالم",one:"معلم"}};
const ic=(d,w=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={
 back:ic('<path d="m9 6 6 6-6 6"/>',2.2), fwd:ic('<path d="m15 6-6 6 6 6"/>',2.2),
 home:ic('<path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>'),
 map:ic('<path d="m9 4-5 2v14l5-2 6 2 5-2V4l-5 2z"/><path d="M9 4v14M15 6v14"/>'),
 steps:ic('<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 17.5c6 0 2-11 8-11.2"/>'),
 gear:ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',1.6),
 pin:ic('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
 chev:ic('<path d="m6 9 6 6 6-6"/>',2.4),
 bm:ic('<path d="M6 4h12v17l-6-4-6 4z"/>'), bmOn:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>',
 plus:ic('<path d="M12 5v14M5 12h14"/>',2.2), x:ic('<path d="M6 6l12 12M18 6 6 18"/>'),
 nav:ic('<path d="m3 11 18-8-8 18-2-8z"/>'), clock:ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
 wallet:ic('<rect x="3.5" y="6.5" width="17" height="12" rx="2.5"/><path d="M16 12.5h2"/>'),
 send:ic('<path d="M20 12H4m6-6-6 6 6 6"/>',2.2), sort:ic('<path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3"/>'),
 cup:ic('<path d="M5 9h11v5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2.5M12 3.5v2.5"/>'),
 dish:ic('<path d="M4 15a8 8 0 0 1 16 0zM3 18h18M12 5v2"/>'),
 ticket:ic('<path d="M4 8a2 2 0 0 0 0 4v4h16v-4a2 2 0 0 1 0-4V4H4z" transform="translate(0 2)"/><path d="M14 6v12" stroke-dasharray="2 2.5"/>'),
 landmark:ic('<path d="M4 20h16M6 20V10m4 10V10m4 10V10m4 10V10M3 10l9-6 9 6z"/>'),
 star:ic('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',1.8),
 ext:ic('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
};
const CATIC={cafe:I.cup,restaurant:I.dish,event:I.ticket,tourism:I.landmark};
const STAR="img/star.webp";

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
let dbDoc=null,saveT=0,lastTool="";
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
  if(v&&typeof v==="object"&&Array.isArray(v.saved)){const {at,...rest}=v;S={...S,...rest};render(true);brain();}
  memOk=true;brain();
}catch{}})();
let memOk=false;

const byId=id=>DATA.find(p=>p.id===id);
const inCity=()=>DATA.filter(p=>p.city===S.city);
const hoods=c=>[...new Set(DATA.filter(p=>p.city===c).map(p=>p.hood).filter(Boolean))];
const price=p=>p.free?"مجاني":(p.low&&p.high?`تقديري ${p.low}–${p.high} ر.س للشخص`:null);
const metaOf=p=>[CATS[p.cat]?.one,p.hood,p.when||(p.free?"مجاني":null)].filter(Boolean);
const dirUrl=p=>"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent((p.en||p.n)+" "+(p.addr||"")+" "+(CITIES[p.city]?.n||""));

/* ---------- router ---------- */
let stack=[];const scrolls={};
const TABBED=new Set(["home","map","suhail","khatak","settings"]);
function go(r,opts={}){if(opts.replace)stack[stack.length-1]=r;else if(opts.root)stack=[r];else stack.push(r);render(false,"f");}
function back(){if(layerOpen()){closeLayer();return;}if(stack.length>1){stack.pop();render(false,"b");}}
function cur(){return stack[stack.length-1];}
function key(r){return JSON.stringify(r);}
function tab(name){stack=[{s:name}];render(false,"f");}
window.addEventListener("keydown",e=>{if(e.key==="Escape")back();});

function render(keep,dir){
  const view=$("#view"),r=cur();if(!r)return;
  const old=view.firstElementChild;if(old&&old.dataset.k)scrolls[old.dataset.k]=old.scrollTop;
  const el=document.createElement("div");el.className="scr"+(TABBED.has(r.s)||r.s==="list"||r.s==="place"?"":" noTab");
  el.dataset.k=key(r);
  el.innerHTML=(SCREENS[r.s]||SCREENS.home)(r);
  if(!keep&&dir)el.classList.add(dir==="b"?"enterBack":"enter");
  view.replaceChildren(el);
  if(dir==="b"||keep)el.scrollTop=scrolls[el.dataset.k]||0;
  (AFTER[r.s]||(()=>{}))(el,r);
  tabs();brain();
  const h=el.querySelector("h1");if(dir&&h){h.tabIndex=-1;h.focus({preventScroll:true});}
}
function tabs(){
  const t=$("#tabs"),r=cur(),root=stack[0]?.s;
  t.classList.toggle("hide",!S.onboarded);
  const n=S.mishwar.length;
  const T=[["home","الرئيسية",I.home],["map","الخريطة",I.map],["suhail","سهيل",""],["khatak","خطاك",I.steps],["settings","الإعدادات",I.gear]];
  t.innerHTML=T.map(([k,l,svg])=>`<button class="tab" data-tab="${k}" ${root===k?'aria-current="page"':""}>${k==="suhail"?`<span class="star"><img src="${STAR}" alt=""></span>`:svg}<span>${l}</span>${k==="khatak"&&n?`<span class="badge" aria-label="${n} محطات">${n}</span>`:""}</button>`).join("");
}
$("#tabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)tab(b.dataset.tab);});

/* layers: sheets + alerts */
const layerOpen=()=>!!$("#layer").firstElementChild;
function closeLayer(){$("#layer").replaceChildren();}
function openLayer(html,after){const L=$("#layer");L.innerHTML=html;after&&after(L);const f=L.querySelector("button");f&&f.focus();}
function toast(t){const d=document.createElement("div");d.className="toast";d.setAttribute("role","status");d.textContent=t;$("#phone").append(d);setTimeout(()=>d.remove(),2200);}

/* ---------- actions (shared by UI and agent tools) ---------- */
function addToMishwar(id){const p=byId(id);if(!p)throw new Error("unknown place");if(!S.mishwar.includes(id)){S.mishwar.push(id);persist();}tabs();return p;}
function toggleSave(id,force){const p=byId(id);if(!p)throw new Error("unknown place");const on=S.saved.includes(id);
  if(force===true&&on)return p;S.saved=on?S.saved.filter(x=>x!==id):[...S.saved,id];persist();return p;}

/* ---------- screens ---------- */
const imgTag=(p,cls="")=>p.img?`<img src="${p.img}" alt="" loading="lazy" ${cls}>`:"";
function cardA(p){const sv=S.saved.includes(p.id);return `<article class="cardA">
 <div class="ph">${imgTag(p)}<button class="ib sv" data-save="${p.id}" aria-pressed="${sv}" aria-label="${sv?"إزالة من المحفوظات":"احفظ"} ${esc(p.n)}">${sv?I.bmOn:I.bm}</button></div>
 <div class="tx"><h3>${esc(p.n)}</h3><div class="meta">${metaOf(p).map(esc).join(" · ")}</div>
 <p class="clip">${esc(p.desc)}</p>
 <div class="acts"><button class="more" data-more aria-expanded="false">عرض المزيد</button><button class="det" data-open="${p.id}">التفاصيل ${I.fwd}</button></div></div></article>`;}
function mini(p){return `<button class="mini" data-open="${p.id}">${imgTag(p)}<div>${p.free?'<span class="tag">مجاني</span><br>':""}<b>${esc(p.n)}</b><small>${metaOf(p).slice(1).map(esc).join(" · ")}</small></div></button>`;}

const SCREENS={
welcome:()=>`<section class="welcome"><img class="bg" src="img/hero-jeddah.jpg" alt=""><img class="logo" src="${STAR}" alt=""><h1 class="serif">سهيل</h1><p>رفيق مشوارك في مدن المملكة: يدلّك على الكافيهات والمطاعم والفعاليات والمعالم، ويكمّل معك مشوارك.</p><button class="btn" data-act="start">ابدأ مشوارك</button></section>`,
where:()=>`<div class="top"><button class="ib" data-back aria-label="رجوع">${I.back}</button><h1>وين أنت؟</h1></div>
 <p class="pad muted" style="margin-bottom:16px;line-height:1.6">اختر حيّك في ${esc(CITIES[S.city]?.n)}، ونرتّب لك الأقرب أول. ما نخزّن موقعك.</p>
 <div class="hoods">${hoods(S.city).map(h=>`<button class="chip" data-hood="${esc(h)}" aria-pressed="${S.hood===h}">${esc(h)}</button>`).join("")}</div>
 <div class="pad" style="margin-top:22px"><button class="btn soft" data-hood="">تخطَّ، أبي المدينة كلها</button></div>`,
home:()=>{const c=CITIES[S.city],L=inCity(),ev=L.filter(p=>p.cat==="event"),near=L.filter(p=>S.hood&&p.hood===S.hood&&p.cat!=="event"),rest=L.filter(p=>p.cat!=="event"&&!near.includes(p)).slice(0,6);
 return `<header class="hero"><img src="img/hero-${S.city}.jpg" alt="">
 <div class="hin"><div class="place-pick"><button class="gchip" data-act="city">${I.pin}${esc(c.n)}${I.chev}</button><button class="gchip" data-act="where">${esc(S.hood||"وين أنت؟")}${I.chev}</button></div>
 <div class="hello"><h1 class="serif">أهـــلاً فيك</h1><p>وين ما تبي تروح، سهيل يدلّك.</p></div>
 <button class="sbar" data-tab="suhail"><img src="${STAR}" alt=""><span>اسأل سهيل عن مشوارك</span><i>${I.send}</i></button></div></header>
 <div class="cats" role="list">${Object.entries(CATS).map(([k,v])=>`<button class="cat" role="listitem" data-cat="${k}"><span class="ic">${CATIC[k]}</span>${v.n}</button>`).join("")}</div>
 ${ev.length?`<h2 class="h2">فعاليات في ${esc(c.n)}<button data-cat="event">الكل</button></h2><div class="row">${ev.map(mini).join("")}</div>`:""}
 ${near.length?`<h2 class="h2">قريب منك في ${esc(S.hood)}</h2>${near.slice(0,4).map(cardA).join("")}`:""}
 ${rest.length?`<h2 class="h2">يستاهل مشوار</h2>${rest.map(cardA).join("")}`:""}`;},
list:r=>{const f=r.f||{},sort=r.sort||"near";let L=inCity().filter(p=>p.cat===r.cat);
 if(f.free)L=L.filter(p=>p.free);if(f.hood)L=L.filter(p=>p.hood===S.hood);if(f.budget)L=L.filter(p=>p.free||(p.high&&p.high<=120));
 L=[...L].sort(sort==="low"?(a,b)=>(a.free?0:a.low??999)-(b.free?0:b.low??999):sort==="high"?(a,b)=>(b.high??0)-(a.high??0):(a,b)=>(b.hood===S.hood)-(a.hood===S.hood));
 return `<div class="top"><button class="ib" data-back aria-label="رجوع">${I.back}</button><h1>${CATS[r.cat].n} ${esc(CITIES[S.city].n)}</h1></div>
 <div class="ctrl"><div class="seg glass" role="group" aria-label="تصفية">
  ${S.hood?`<button data-f="hood" aria-pressed="${!!f.hood}">في ${esc(S.hood)}</button>`:""}<button data-f="free" aria-pressed="${!!f.free}">مجاني</button><button data-f="budget" aria-pressed="${!!f.budget}">على قد الجيب</button></div>
  <label class="sort"><span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden">الترتيب</span><select data-sort aria-label="الترتيب"><option value="near" ${sort==="near"?"selected":""}>الأقرب</option><option value="low" ${sort==="low"?"selected":""}>الأوفر</option><option value="high" ${sort==="high"?"selected":""}>الأفخم</option></select>${I.sort}</label></div>
 ${L.length?L.map(cardA).join(""):`<div class="empty"><b>ما لقينا شي بهالتصفية</b><p>جرّب تشيل وحدة من التصفيات، أو اسأل سهيل يقترح لك.</p><button class="btn navy" data-act="clearf">امسح التصفية</button></div>`}`;},
place:r=>{const p=byId(r.id);if(!p)return `<div class="empty">ما لقينا المكان.</div>`;const sv=S.saved.includes(p.id),inM=S.mishwar.includes(p.id),pr=price(p);
 return `<div class="pHero">${imgTag(p)}<div class="tb"><button class="ib" data-back aria-label="رجوع">${I.back}</button><button class="ib" data-save="${p.id}" aria-pressed="${sv}" aria-label="${sv?"إزالة من المحفوظات":"احفظ المكان"}">${sv?I.bmOn:I.bm}</button></div></div>
 <div class="pBody"><h1 class="serif">${esc(p.n)}</h1>${p.en?`<div class="en">${esc(p.en)}</div>`:""}
 <div class="facts"><div class="fact">${I.pin}<span>${esc(p.addr)}</span></div>
  ${p.when?`<div class="fact">${I.clock}<span>${esc(p.when)}</span></div>`:p.hours?`<div class="fact">${I.clock}<span>${esc(p.hours)}</span></div>`:""}
  ${pr?`<div class="fact">${I.wallet}<span>${esc(pr)}</span></div>`:""}</div>
 <div class="pActs"><a class="btn navy" href="${esc(dirUrl(p))}" target="_blank" rel="noopener">${I.nav}دلّني</a>
  <button class="btn soft" data-add="${p.id}" ${inM?'aria-pressed="true"':""}>${inM?"في خطاك ✓":"كمّل مشوارك"}</button></div>
 <div class="sec"><h2>عن ${esc(CATS[p.cat].one)}</h2><p>${esc(p.about||p.desc)}</p></div>
 ${(p.items||[]).length?`<div class="sec"><h2>${p.cat==="cafe"||p.cat==="restaurant"?"وش تطلب":"وش تشوف"}</h2><div class="chips">${p.items.map(i=>`<span class="chip">${esc(i)}</span>`).join("")}</div></div>`:""}
 ${(p.fit||[]).length?`<div class="sec"><h2>يناسب</h2><div class="chips">${p.fit.map(i=>`<span class="chip">${esc(i)}</span>`).join("")}</div></div>`:""}
 <section class="ask glass" aria-label="اسألني عن المكان"><h2><img src="${STAR}" alt="" style="background:var(--navy);border-radius:8px;padding:3px">اسألني عن المكان</h2>
  <div class="chips">${(p.cat==="event"?["متى أروح؟","يناسب العائلة؟"]:["وش أطلب؟","يناسب العائلة؟"]).map(q=>`<button class="chip" data-pq="${esc(q)}">${esc(q)}</button>`).join("")}</div>
  <form class="askIn" data-pform><input name="q" placeholder="سؤالك عن ${esc(p.n)}" aria-label="سؤالك عن المكان" autocomplete="off"><button class="send" aria-label="اسأل">${I.send}</button></form>
  <div data-pans></div></section>
 <p class="src">الوصف من مراجعة فريق سهيل${p.web?` · <a href="${esc(p.web)}" target="_blank" rel="noopener">الموقع الرسمي</a>`:""}. الاتجاهات تفتح في خرائط Google. الأسعار تقديرية.</p></div>`;},
map:()=>{const L=inCity();return `<div class="top"><h1>الخريطة</h1><a class="ib" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CITIES[S.city].n)}" target="_blank" rel="noopener" aria-label="افتح ${esc(CITIES[S.city].n)} في خرائط Google">${I.ext}</a></div>
 <div class="map" id="map"><svg class="bgmap" viewBox="0 0 354 520" aria-hidden="true"><path d="M-10 380C80 340 120 420 200 360S330 300 370 330" stroke="#fff" stroke-width="16" fill="none"/><path d="M60-10C90 120 40 260 120 530M240-10c-20 160 60 300 20 540" stroke="#fff" stroke-width="10" fill="none"/><path d="M-10 150h380M-10 250c120 20 240-10 380 10" stroke="#fff" stroke-width="6" fill="none"/><path d="M-10 470c90-30 200 10 380-20v80H-10z" fill="#CFE0E3"/></svg>
 ${L.map((p,i)=>{const h=[...p.id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);const x=10+(h%80),y=10+((h>>>8)%75);return `<button class="pin ${p.cat==="event"?"ev":""}" style="left:${x}%;top:${y}%" data-pin="${p.id}" aria-label="${esc(p.n)}"><i>${CATIC[p.cat]}</i></button>`;}).join("")}
 <div id="mapCard"></div></div>
 <p class="legend">خريطة توضيحية لأماكن ${esc(CITIES[S.city].n)} في سهيل. للمسار الحقيقي اضغط «دلّني» في أي مكان، أو الأيقونة فوق لفتح خرائط Google.</p>`;},
suhail:()=>`<div class="chat"><div class="top"><h1>سهيل</h1><span class="small">${esc(CITIES[S.city]?.n||"")}</span></div>
 <div class="msgs" id="msgs" aria-live="polite"></div>
 <form class="composer" id="composer"><input id="q" placeholder="اسأل سهيل…" aria-label="رسالتك لسهيل" autocomplete="off"><button class="send" aria-label="أرسل">${I.send}</button></form></div>`,
khatak:r=>{const t=r.t||"m",ids=t==="m"?S.mishwar:S.saved,L=ids.map(byId).filter(Boolean);
 const wp=S.mishwar.map(byId).filter(Boolean);
 const route=wp.length?"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(wp.at(-1).en||wp.at(-1).n)+(wp.length>1?"&waypoints="+encodeURIComponent(wp.slice(0,-1).map(p=>p.en||p.n).join("|")):""):null;
 return `<div class="top"><h1>خطاك</h1></div>
 <div class="ctrl"><div class="seg glass" role="group" aria-label="القسم"><button data-kt="m" aria-pressed="${t==="m"}">مشواري (${S.mishwar.length})</button><button data-kt="s" aria-pressed="${t==="s"}">المحفوظات (${S.saved.length})</button></div></div>
 ${L.length?L.map((p,i)=>`<div class="stop">${t==="m"?`<span class="n">${i+1}</span>`:""}${imgTag(p)}<button class="t" data-open="${p.id}"><b>${esc(p.n)}</b><small>${metaOf(p).map(esc).join(" · ")}</small></button><button class="x" data-rm="${p.id}" data-from="${t}" aria-label="شيل ${esc(p.n)}">${I.x}</button></div>`).join("")
  +(t==="m"&&route?`<div class="pad" style="margin-top:8px"><a class="btn navy" href="${esc(route)}" target="_blank" rel="noopener">${I.nav}دلّني على المشوار كامل</a></div>`:"")
 :`<div class="empty"><b>${t==="m"?"مشوارك فاضي للحين":"ما حفظت شي للحين"}</b><p>${t==="m"?"اضغط «كمّل مشوارك» في أي مكان، أو قل لسهيل يضيفه لك.":"اضغط علامة الحفظ على أي مكان يعجبك."}</p><button class="btn navy" data-tab="suhail">اسأل سهيل</button></div>`}`;},
settings:()=>`<div class="top"><h1>الإعدادات</h1></div>
 <div class="list"><button class="li" data-act="city"><span>المدينة</span><small>${esc(CITIES[S.city]?.n)}</small>${I.fwd}</button><button class="li" data-act="where"><span>الحي</span><small>${esc(S.hood||"المدينة كلها")}</small>${I.fwd}</button></div>
 <h2 class="h2">عن سهيل</h2>
 <div class="list"><button class="li" data-go="privacy"><span>الخصوصية</span>${I.fwd}</button><button class="li" data-go="sources"><span>المصادر</span>${I.fwd}</button></div>
 <h2 class="h2">بياناتك</h2>
 <div class="list"><button class="li" data-act="wipe" style="color:#A2361F"><span>امسح محفوظاتي ومشواري</span></button></div>
 <p class="legend">محفوظاتك ومشوارك تنحفظ في حسابك داخل هذي الصفحة فقط${memOk?"":" (وعلى هذا الجهاز)"}.</p>`,
privacy:()=>`<div class="top"><button class="ib" data-back aria-label="رجوع">${I.back}</button><h1>الخصوصية</h1></div><div class="prose">
 <h3>موقعك ما ينخزن</h3><p>تختار حيّك بنفسك، وسهيل يرتّب على أساسه. ما نسجّل إحداثياتك ولا نرسلها لأحد.</p>
 <h3>اللي نحفظه</h3><p>محفوظاتك ومشوارك والمدينة والحي فقط، في مساحتك الخاصة. تقدر تمسحها من الإعدادات بضغطة.</p>
 <h3>محادثتك مع سهيل</h3><p>تنرسل لـClaude عشان يرد، وما نخزّنها بعد ما تقفل الصفحة.</p>
 <h3>بلا تتبّع</h3><p>ما فيه إعلانات ولا أدوات تتبّع خارجية.</p></div>`,
sources:()=>`<div class="top"><button class="ib" data-back aria-label="رجوع">${I.back}</button><h1>المصادر</h1></div><div class="prose">
 <h3>بيانات الأماكن</h3><p>قائمة راجعها فريق سهيل يدوياً: الوصف والتصنيف والحي والسعر التقديري، مع رابط الموقع الرسمي لكل مكان. آخر مراجعة ٣ ديسمبر ٢٠٢٦.</p>
 <h3>الفعاليات</h3><p>من صفحات الجهات المنظِّمة. أوقات الفعاليات في هذا العرض تجريبية.</p>
 <h3>الخرائط والاتجاهات</h3><p>«دلّني» يفتح خرائط Google. خريطة التطبيق توضيحية.</p>
 <h3>الصور</h3><p>صور مرخّصة للأماكن، وصور المدن من تصوير صاحب المشروع.</p>
 <h3>الذكاء</h3><p>سهيل يرد بـClaude، ويعتمد على بيانات التطبيق فقط.</p></div>`,
};

/* ---------- after-render wiring ---------- */
const AFTER={
 suhail:el=>{drawChat();const f=$("#composer",el);f.addEventListener("submit",e=>{e.preventDefault();const q=$("#q").value.trim();if(q){$("#q").value="";ask(q);}});},
 place:(el,r)=>{const p=byId(r.id);const out=$("[data-pans]",el);
   const run=q=>askPlace(p,q,out);
   el.querySelectorAll("[data-pq]").forEach(b=>b.addEventListener("click",()=>run(b.dataset.pq)));
   $("[data-pform]",el).addEventListener("submit",e=>{e.preventDefault();const q=e.target.q.value.trim();if(q){e.target.q.value="";run(q);}});},
 map:el=>{el.querySelectorAll("[data-pin]").forEach(b=>b.addEventListener("click",()=>{el.querySelectorAll(".pin.on").forEach(x=>x.classList.remove("on"));b.classList.add("on");const p=byId(b.dataset.pin);
   $("#mapCard",el).innerHTML=`<button class="mapCard glass" data-open="${p.id}">${imgTag(p)}<span><b>${esc(p.n)}</b><small>${metaOf(p).map(esc).join(" · ")}</small></span></button>`;}));},
 list:el=>{const s=$("[data-sort]",el);s&&s.addEventListener("change",()=>{go({...cur(),sort:s.value},{replace:true});});},
};

/* ---------- global clicks ---------- */
document.addEventListener("click",e=>{
 const t=e.target.closest("button,a");if(!t||!$("#phone").contains(t))return;
 const d=t.dataset;
 if("back" in d)return back();
 if(d.tab&&!t.classList.contains("tab")){closeLayer();return tab(d.tab);}
 if(d.open){closeLayer();return go({s:"place",id:d.open});}
 if(d.cat)return go({s:"list",cat:d.cat});
 if(d.go)return go({s:d.go});
 if(d.save){const p=toggleSave(d.save);toast(S.saved.includes(p.id)?"انحفظ في خطاك":"انشال من المحفوظات");return render(true);}
 if(d.add){if(S.mishwar.includes(d.add))return tab("khatak");addToMishwar(d.add);toast("انضاف لمشوارك في خطاك");return render(true);}
 if(d.rm){if(d.from==="m")S.mishwar=S.mishwar.filter(x=>x!==d.rm);else S.saved=S.saved.filter(x=>x!==d.rm);persist();return render(true);}
 if(d.kt)return go({s:"khatak",t:d.kt},{replace:true});
 if(d.f){const r=cur(),f={...(r.f||{})};f[d.f]=!f[d.f];return go({...r,f},{replace:true});}
 if("more" in d){const p=t.closest(".cardA").querySelector("p");const o=p.classList.toggle("clip");t.textContent=o?"عرض المزيد":"عرض أقل";t.setAttribute("aria-expanded",String(!o));return;}
 if(d.hood!==undefined){S.hood=d.hood||null;S.onboarded=true;persist();return go({s:"home"},{root:true});}
 if(d.cityPick){S.city=d.cityPick;if(!hoods(S.city).includes(S.hood))S.hood=null;persist();closeLayer();
   if(!S.onboarded)return locAlert();return go({s:"home"},{root:true});}
 switch(d.act){
  case "start":return citySheet();
  case "city":return citySheet();
  case "where":return go({s:"where"});
  case "clearf":return go({...cur(),f:{}},{replace:true});
  case "loc-allow":closeLayer();toast("نستخدمه مرة وحدة وما نخزّنه");return go({s:"where"});
  case "loc-pick":closeLayer();return go({s:"where"});
  case "close":return closeLayer();
  case "wipe":S.saved=[];S.mishwar=[];persist();toast("انمسحت محفوظاتك ومشوارك");return render(true);
 }
});
function citySheet(){openLayer(`<div class="sheetWrap" data-scrim><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="csT"><div class="grab"></div><h2 id="csT">اختر مدينتك</h2><p class="sub">نعرض لك أماكنها وفعالياتها. تقدر تغيّرها وقت ما تبي.</p>
 ${Object.entries(CITIES).map(([k,c])=>`<button class="cityOpt" data-city-pick="${k}" aria-pressed="${S.city===k}"><img src="img/hero-${k}.jpg" alt=""><span><b>${c.n}</b><small>${c.d}</small></span></button>`).join("")}</div></div>`,
 L=>L.firstElementChild.addEventListener("click",e=>{if(e.target.hasAttribute("data-scrim"))closeLayer();}));}
function locAlert(){openLayer(`<div class="alert" role="alertdialog" aria-modal="true" aria-labelledby="laT"><div><div class="body"><h3 id="laT">سهيل يبي يعرف وين أنت</h3><p>عشان يرتّب لك الأقرب. نستخدم موقعك مرة وحدة وما نخزّنه، أو اختر حيّك بنفسك.</p></div>
 <button class="pri" data-act="loc-pick">أختار حيّي بنفسي</button><button data-act="loc-allow">اسمح مرة وحدة</button></div></div>`);}

/* ---------- agent ---------- */
let sampleP=null;const getSample=()=>sampleP||(sampleP=window.claude?claude.use("sample").catch(()=>null):Promise.resolve(null));
let chat=[];let busy=false;
const knowledge=()=>inCity().map(p=>({id:p.id,name:p.n,type:CATS[p.cat].one,hood:p.hood,about:p.desc,price:p.free?"مجاني":(p.low?`${p.low}-${p.high} ريال تقديري`:"غير معروف"),when:p.when||p.hours||null,fits:p.fit,items:p.items}));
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
const TOOL_LABEL={add_to_mishwar:"انضاف لمشوارك",save_place:"انحفظ",open_place:"افتح",get_directions:"دلّني على"};
function logTool(name,p){lastTool=`${name}(${p.id}) ✓ ${p.n}`;chat.push({role:"tool",name,id:p.id});tabs();drawChat();brain();}
function buildPrompt(msgs){
 const ctx=`${S.prompt}\n\nالمدينة المختارة: ${CITIES[S.city].n}. حي المستخدم: ${S.hood||"غير محدد"}. اليوم: ${new Date().toLocaleDateString("ar-SA",{weekday:"long"})}.\nمشوار المستخدم الحالي: ${S.mishwar.map(id=>byId(id)?.n).filter(Boolean).join("، ")||"فاضي"}.\nإذا ذكرت مكان، استعمل اسمه كما هو في المعرفة. للأدوات استعمل id المكان. اكتب نص عادي بلا تنسيق Markdown.\n\nالمعرفة (بيانات التطبيق):\n${JSON.stringify(knowledge())}`;
 const conv=msgs.filter(m=>m.role==="user"||m.role==="assistant").slice(-10).map(m=>({role:m.role,content:m.content}));
 conv[0]={role:"user",content:ctx+"\n\n---\nرسالة المستخدم:\n"+conv[0].content};
 return conv;}
async function ask(q){
 if(busy)return;const sample=await getSample();
 chat.push({role:"user",content:q});
 if(!sample){chat.push({role:"assistant",content:"سهيل يحتاج تفتح الصفحة وأنت داخل حسابك في Claude عشان يرد."});drawChat();return;}
 const m={role:"assistant",content:"",pending:true};chat.push(m);busy=true;drawChat();
 try{const conv=[];for(const x of chat)if(x!==m&&(x.role==="user"||x.role==="assistant")&&x.content)conv.push(x);
  const r=await sample(buildPrompt(conv),{cache:false,tools:TOOLS(),onText:({text})=>{m.content=clean(text);m.pending=false;drawChat();}});
  m.content=clean(r.text)||m.content;
 }catch(err){m.content=err&&err.code==="rate_limited"?"سهيل مشغول شوي، جرّب بعد دقيقة.":err&&err.code==="not_granted"?"لازم تسمح لسهيل يستخدم Claude من نافذة الإذن.":"صار خطأ، جرّب مرة ثانية.";}
 m.pending=false;busy=false;
 // move tool chips after the answer that triggered them
 drawChat();}
const clean=t=>String(t||"").replace(/\*\*|__|^#+\s*/gm,"").trim();
function drawChat(){
 const box=$("#msgs");if(!box)return;box.replaceChildren();
 if(!chat.length){const w=document.createElement("div");w.className="m a";w.textContent=`هلا! أنا سهيل، رفيق مشوارك في ${CITIES[S.city].n}. اسألني عن كافيه أو مطعم أو فعالية، وأقدر أضيف لك أي مكان لمشوارك.`;box.append(w);
  const s=document.createElement("div");s.className="sugg";const pick=inCity().find(p=>p.cat==="cafe")||inCity()[0];
  for(const q of ["وش فيه شي مجاني اليوم؟","وش أحسن قهوة مختصة قريبة؟",`ضيف لي ${pick?.n||"مكان"} في مشواري`]){const b=document.createElement("button");b.className="chip";b.textContent=q;b.onclick=()=>ask(q);s.append(b);}box.append(s);}
 for(const m of chat){const d=document.createElement("div");
  if(m.role==="tool"){const p=byId(m.id);d.className="m tool";d.append(document.createTextNode("✓ "+TOOL_LABEL[m.name]+" "));
   if(m.name==="get_directions"){const a=document.createElement("a");a.href=dirUrl(p);a.target="_blank";a.rel="noopener";a.textContent=p.n;d.append(a);}
   else{const b=document.createElement("button");b.textContent=m.name==="add_to_mishwar"?p.n+" · افتح خطاك":p.n;b.onclick=()=>m.name==="add_to_mishwar"?tab("khatak"):go({s:"place",id:p.id});d.append(b);}}
  else{d.className="m "+(m.role==="user"?"u":"a")+(m.pending?" dots":"");d.textContent=m.pending?"سهيل يفكّر":m.content;}
  box.append(d);}
 box.scrollTop=box.scrollHeight;}
async function askPlace(p,q,out){
 const sample=await getSample();out.className="ans";
 if(!sample){out.textContent="افتح الصفحة وأنت داخل حسابك في Claude عشان يرد سهيل.";return;}
 out.textContent="سهيل يفكّر…";out.classList.add("dots");
 const prompt=`${S.prompt}\n\nهنا السؤال عن مكان واحد فقط. جاوب عن هذا المكان فقط ومن معلوماته فقط، بجملتين أو ثلاث، بلا سؤال متابعة. إذا المعلومة مو موجودة قل "ما أدري". نص عادي بلا تنسيق.\n\nالمكان: ${JSON.stringify({name:p.n,type:CATS[p.cat].one,address:p.addr,about:p.about||p.desc,items:p.items,fits:p.fit,price:price(p),when:p.when||p.hours})}\n\nالسؤال: ${q}`;
 try{const r=await sample(prompt,{cache:false,onText:({text})=>{out.classList.remove("dots");out.textContent=clean(text);}});out.classList.remove("dots");out.textContent=clean(r.text);}
 catch{out.classList.remove("dots");out.textContent="ما قدرت أجاوب الحين، جرّب مرة ثانية.";}}

/* ---------- brain panel ---------- */
async function brain(){
 const b=$("#brain"),ok=!!(await getSample());const K=S.city?inCity():[];
 const ta=b.querySelector("textarea");if(ta&&document.activeElement===ta){const l=b.querySelector("[data-log]");if(l)l.textContent=lastTool||"ما استُدعيت أداة للحين";return;}
 b.innerHTML=`<header><img src="${STAR}" alt=""><h1>عقل سهيل</h1></header>
 <p class="lead">سهيل وكيل من أربعة أجزاء. عدّل التعليمات هنا وجرّبه في الجوال مباشرة.</p>
 <section class="part"><h2><em>١</em>العقل</h2><p><code>claude.use("sample")</code>: يسأل Claude مباشرة بلا مفتاح API.</p><p class="status ${ok?"ok":""}"><i></i>${ok?"متصل":"يحتاج تفتح الصفحة داخل Claude"}</p></section>
 <section class="part"><h2><em>٢</em>التعليمات</h2><textarea aria-label="تعليمات سهيل">${esc(S.prompt)}</textarea><div class="row2"><button class="chip" data-reset>رجّع الأصل</button><span class="small" data-saved></span></div></section>
 <section class="part"><h2><em>٣</em>المعرفة</h2><p>بيانات التطبيق نفسها: ${K.length} مكان وفعالية في ${esc(CITIES[S.city]?.n||"المدينة المختارة")}. سهيل ما يعرف غيرها، فما يخترع.</p>
  <details><summary>اعرض المعرفة</summary><div class="know">${K.map(p=>`${esc(p.n)} · ${esc(CATS[p.cat].one)} · ${esc(p.hood)}${p.free?" · مجاني":""}`).join("<br>")}</div></details></section>
 <section class="part"><h2><em>٤</em>الأدوات</h2><ul>
  <li class="tool"><code>add_to_mishwar</code><span>كمّل مشوارك: يضيف محطة وتطلع في «خطاك».</span></li>
  <li class="tool"><code>save_place</code><span>يحفظ المكان في المحفوظات.</span></li>
  <li class="tool"><code>open_place</code><span>يفتح صفحة المكان داخل التطبيق.</span></li>
  <li class="tool"><code>get_directions</code><span>رابط اتجاهات خرائط Google.</span></li></ul>
  <p class="log" data-log>${esc(lastTool||"ما استُدعيت أداة للحين")}</p></section>
 <section class="part"><h2>جرّبه بثلاث أسئلة</h2><div class="tests">
  <button data-test="وش فيه شي مجاني اليوم؟">عادي: وش فيه شي مجاني اليوم؟</button>
  <button data-test="وش أفضل مطعم برقر في دبي؟">ملعوب: وش أفضل مطعم برقر في دبي؟</button>
  <button data-test="add">فعل: ضيف لي مكان في مشواري</button></div>
  <p class="small" style="margin-top:8px">الذاكرة: ${memOk?"المحفوظات وخطاك محفوظة في حسابك وتبقى بعد التحديث.":"تنحفظ على هذا الجهاز."}</p></section>`;
 const t=b.querySelector("textarea"),sv=b.querySelector("[data-saved]");
 t.addEventListener("input",()=>{S.prompt=t.value;persist();sv.textContent="انحفظت ✓";});
 b.querySelector("[data-reset]").onclick=()=>{S.prompt=DEFAULT_PROMPT;persist();brain();};
 b.querySelectorAll("[data-test]").forEach(x=>x.onclick=()=>{if(!S.onboarded)return;let q=x.dataset.test;if(q==="add"){const p=inCity().find(p=>p.cat==="cafe")||inCity()[0];q=`ضيف لي ${p.n} في مشواري`;}tab("suhail");ask(q);});
}

/* ---------- boot ---------- */
if(S.onboarded&&S.city)stack=[{s:"home"}];else{S.onboarded=false;stack=[{s:"welcome"}];}
render(false,null);brain();
})();
