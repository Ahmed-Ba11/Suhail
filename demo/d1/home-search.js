/* ===== D1 A01–A03: hero-r3 + search model A, ported from src-v25/app.html + app-core.js (vanilla, no React/Glisse).
   One dataset: the search reads v24 AGP/X (real places merged by d1/data.py). Search logic is local, not the live assistant (D2). ===== */
{
const HV=views.home,HS=HV.querySelector('.scroll');
const AR=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const norm=s=>s.trim().replace(/\s+/g," ");
/* ---- bar geometry: one source of truth (app-core.js, literal) ---- */
function kbHeight(innerH,vv){if(!vv)return 0;const k=Math.round(innerH-vv.height-vv.offsetTop);return k>120?k:0;}
function barY({view,heroY,scrollTop,topY}){
  /* top-anchored: the field never follows the keyboard. Home keeps the hero position. */
  return view==="home"?heroY-scrollTop:topY;}
/* ---- search (app-core.js, literal; PLACES is a view over AGP/X) ---- */
const HC={riyadh:{hood:"العليا",g2:"نوّرت الريـاض",pos:"86% 50%"},jeddah:{hood:"الشاطئ",g2:"نوّرت جـدة",pos:"50% 55%"},makkah:{hood:"العزيزية",g2:"نوّرت مكـة",pos:"50% 60%"}};
const IDEAS={riyadh:["قهوة هادية أقدر أشتغل فيها","عشاء نجدي قريب","مطعم يناسب جمعة الربع"],jeddah:["قهوة مختصة قريبة","عشاء على البحر","كافيه بجلسة هادية"],makkah:["قهوة مختصة في العوالي","عشاء عائلي قريب","حلا وقهوة بعد العشاء"]};
const PHRASES=["قهوة مختصة قريبة","قهوة هادية أقدر أشتغل فيها","قهوة وحلا","قهوة بجلسات خارجية","عشاء عائلي قريب","عشاء هادي لشخصين","عشاء على البحر","مطعم سعره معقول","مطعم يناسب جمعة الربع","فطور متأخر"];
const PLACES=Object.keys(X).filter(k=>X[k].real&&(X[k].cat==='cafe'||X[k].cat==='restaurant')).map(k=>({id:k,sub:X[k].sub||[],city:X[k].city,cat:X[k].cat,n:AGP[k].n,en:X[k].en||'',addr:X[k].addr,desc:X[k].desc||'',low:X[k].low,high:X[k].high,spendStatus:X[k].spendStatus,pos:X[k].pos||[]}));
const mins=p=>{let s=0;for(const c of p.id)s=(s*31+c.charCodeAt(0))%997;return 4+s%15;};
const spend=p=>p.low!=null&&p.spendStatus!=="unknown"?(p.high&&p.high!==p.low?`${AR(Math.round(p.low))} إلى ${AR(Math.round(p.high))}`:`${AR(Math.round(p.low))}+`):null;
const cityId=()=>CITIES[WL.ci].id,cityName=id=>(CITIES.find(c=>c.id===id)||CITIES[0]).n;
function intent(q,city){
  const t=norm(q),lt=t.toLowerCase();const pool=PLACES.filter(p=>p.city===city);
  const name=pool.find(p=>(p.n.length>2&&t.includes(p.n))||(p.en&&lt.includes(p.en.toLowerCase()))||(t.length>=3&&p.n.startsWith(t)));
  if(name)return{kind:"name",place:name};
  const cafe=/قهو|كافي|كوفي|حلا|شتغل|مذاكر/.test(t),food=/عشا|غدا|مطعم|فطور|اكل|أكل|نجدي|بحري|جمعة/.test(t);
  return{kind:"describe",cat:cafe&&!food?"cafe":food&&!cafe?"restaurant":null,quiet:/هاد|هدو/.test(t),work:/شتغل|مذاكر|لابتوب/.test(t),cheap:/رخيص|أرخص|ارخص|معقول|اوفر|أوفر/.test(t),near:/قريب|أقرب|اقرب/.test(t)};}
function rank(it,city,sortBy){
  const pool=PLACES.filter(p=>p.city===city&&(!it.cat||p.cat===it.cat));
  if(sortBy==="near")return [...pool].sort((a,b)=>mins(a)-mins(b)).slice(0,3).map((p,i)=>({p,lab:i?null:"الأقرب"}));
  if(sortBy==="cheap")return pool.filter(spend).sort((a,b)=>a.low-b.low).slice(0,3).map((p,i)=>({p,lab:i?null:"الأوفر"}));
  const kw=[it.quiet&&/هاد|هدو|جلس/,it.work&&/عمل|شغل|هاد|جلس/].filter(Boolean);
  const score=p=>p.pos.length+kw.reduce((a,r)=>a+(r.test(p.pos.join(" ")+p.desc)?3:0),0)-mins(p)*.05;
  const best=[...pool].sort((a,b)=>score(b)-score(a))[0];
  const near=pool.filter(p=>p!==best).sort((a,b)=>mins(a)-mins(b))[0];
  const cheap=pool.filter(p=>p!==best&&p!==near&&spend(p)).sort((a,b)=>a.low-b.low)[0];
  return [best&&{p:best,lab:"الأنسب لك"},near&&{p:near,lab:"الأقرب"},cheap&&{p:cheap,lab:"الأوفر"}].filter(Boolean);}
function results(it,city,sortBy){
  if(it.kind==="name")return [{p:it.place,lab:"المطابق"},...rank({cat:it.place.cat},city).filter(r=>r.p!==it.place).slice(0,2).map(r=>({p:r.p,lab:null}))];
  return rank(it,city,sortBy);}
function why(p,lab){
  if(lab==="الأقرب")return "أقرب خيار لك بين الأماكن اللي تناسب طلبك.";
  if(lab==="الأوفر")return "أقل صرف تقديري بين الخيارات.";
  return p.pos.length?"يمدحون فيه "+p.pos.slice(0,2).join(" و")+".":p.desc;}
function reply(it,city,n,sortBy){
  const c=cityName(city);
  if(it.kind==="name")return `هذا «${it.place.n}» في ${c}، وتحته خياران قريبان من نفس النوع لو حاب تقارن.`;
  if(sortBy==="near")return "رتبت لك نفس الطلب حسب الأقرب لك.";
  if(sortBy==="cheap")return "رتبت لك نفس الطلب من الأوفر، والأسعار تقديرية.";
  const what=it.cat==="cafe"?"كافيه":it.cat==="restaurant"?"مطعم":"مكان";
  const q=[it.quiet&&"هادي",it.work&&"تقدر تشتغل فيه",it.cheap&&"سعره معقول"].filter(Boolean).join(" و");
  const lead=`فهمت إنك تبي ${what}${q?" "+q:""} في ${c}.`;
  return n>=3?`${lead} اخترت لك ثلاثة: الأنسب لطلبك، والأقرب، والأوفر.`:`${lead} لقيت ${n===1?"خيار واحد":"خيارين"} بس يناسبون طلبك.`;}
function suggest(q,city){
  const t=norm(q);
  return{t,long:t.length>28,
    places:t.length>=2?PLACES.filter(p=>p.city===city&&(p.n.includes(t)||p.en.toLowerCase().includes(t.toLowerCase()))).slice(0,3):[],
    phrases:t?PHRASES.filter(s=>s.includes(t)&&s!==t).slice(0,4):[]};}

/* ---- icons (app.html, literal) ---- */
const I=(d,sw=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const Pin=I('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>');
const Chev='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const Arrow=I('<path d="M19 12H5m6-6-6 6 6 6"/>',2.2);
const Sliders=I('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>');
const Clock=I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>');
const Search=I('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>');
const Spark=I('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',1.8);
const Car=I('<path d="M5 16h14M6.5 16l1.4-5.2A2 2 0 0 1 9.8 9.3h4.4a2 2 0 0 1 1.9 1.5L17.5 16M6 16v2.5M18 16v2.5"/>');
const Wallet=I('<rect x="3.5" y="6.5" width="17" height="12" rx="2.5"/><path d="M16 12.5h2"/>');
const Back=I('<path d="m9 6 6 6-6 6"/>',2.2);
const STAR='img/suhail-star-clean.webp';

/* ---- markup: hero replaces the v24 header; the bar, suggestions and results sit over the home layer ---- */
const page=HS.querySelector('.page');
[...page.children].forEach(el=>{if(el.id!=='homeBody')el.classList.add('d1-legacy');});
HS.insertAdjacentHTML('afterbegin',`<header class="hs-hero"><img id="hsImg" alt="" decoding="async" fetchpriority="high">
  <div class="hs-hin"><div class="hs-loc hs-gp"><button type="button" id="hsLoc" data-sheet="origin">${Pin}<span id="hsLocT"></span>${Chev}</button></div>
  <div class="hs-copy"><span class="hs-hi">أهلًا،</span><h1 class="hs-g2" id="hsG2"></h1><p class="hs-tag">وين ما تبي تروح، سهيل يدلّك.</p></div></div></header>`);
HV.insertAdjacentHTML('beforeend',`<div class="hs-calm" id="hsCalm"></div>
<section class="hs-res" id="hsRes" aria-label="نتائج سهيل" aria-hidden="true"></section>
<section class="hs-sugg" id="hsSugg" aria-hidden="true"><div class="hs-sheet" role="listbox" aria-label="اقتراحات" id="hsList"></div></section>
<div class="hs-controls" id="hsBar">
 <div class="hs-ask hs-gp" id="hsAsk"><img class="hs-star" src="img/suhail-star.png" alt=""><textarea id="hsTa" rows="1" dir="rtl" enterkeyhint="send" autocomplete="off" aria-label="اوصف لي طلعتك، وأنا أدلّك" placeholder="اوصف لي طلعتك، وأنا أدلّك"></textarea>
  <span class="hs-send" id="hsSend"><button type="button" class="hs-sendb" aria-label="أرسل لسهيل">${Arrow}</button></span></div>
 <div class="hs-flt hs-gp"><button type="button" id="hsFlt" data-sheet="filter" aria-label="التصفية">${Sliders}</button></div>
 <button type="button" class="hs-cancel" id="hsCancel">إلغاء</button>
</div><span class="hs-sab" id="hsSab"></span>`);
HV.classList.add('hs-home');
const bar=$('#hsBar'),ta=$('#hsTa'),ask=$('#hsAsk'),sugg=$('#hsSugg'),list=$('#hsList'),resEl=$('#hsRes'),sab=$('#hsSab'),sendW=$('#hsSend'),cancelB=$('#hsCancel'),fltB=$('#hsFlt');
const touch=matchMedia("(pointer:coarse)").matches,HERO_Y=324;
const S={view:"home",q:"",res:null,reqId:0,mode:null,raf:0,pendingKb:false,timer:0,mounted:false};

/* ---- hero: city and starting point come from the one app state (WL.ci, state.origin) ---- */
function fit(el){el.style.fontSize="";const max=el.parentElement.clientWidth;if(!max)return;let fs=parseFloat(getComputedStyle(el).fontSize);while(el.scrollWidth>max&&fs>30){fs-=1;el.style.fontSize=fs+"px";}}
function hsCity(){const id=cityId(),h=HC[id]||HC.riyadh,im=$('#hsImg'),src='img/hero-'+id+'.jpg';
  if(im.getAttribute('src')!==src){im.src=src;}im.style.objectPosition=h.pos;
  const g=$('#hsG2');g.textContent=h.g2;requestAnimationFrame(()=>fit(g));
  $('#hsLocT').textContent=state.origin+'، '+cityName(id);$('#hsLoc').setAttribute('aria-label','نقطة انطلاقك: '+state.origin+'، '+cityName(id)+'. غيّرها');
  if(S.view==='search')renderSugg();}
const _ac=applyCity;applyCity=function(){_ac();hsCity();};

/* ---- top-anchored search (D1-V2 §4): the bar moves once (home -> top) and stays. The keyboard only trims the content area below it (--kb). ONE source: visualViewport, written in rAF. ---- */
const TOP_Y=12;
function geo(){const barH=bar.offsetHeight;let kb=0;
  if(touch){const vv=window.visualViewport;if(vv){const r=Math.round(window.innerHeight-vv.height-vv.offsetTop);kb=r>=4?r:0;}} /* raw shrink: the content area follows every frame of the keyboard animation */
  return{view:S.view,heroY:HERO_Y,scrollTop:HS.scrollTop||0,topY:TOP_Y,barH,kb};}
/* N04: on home the bar used to be re-positioned from the scroll event, one frame or more behind Safari's native scroll, so it shook.
   Now, while home is at rest, the bar lives INSIDE the scroller (#hsDock) and scrolls natively in the same frame. It leaves the
   scroller only when home is left (on finger-down, before focus, so the keyboard is never dropped) and returns after travelling home. */
const dock=document.createElement('div');dock.id='hsDock';dock.className='hs-dock';HS.querySelector('.hs-hero').after(dock);
const sabEl=$('#hsSab');
const docked=()=>bar.parentNode===dock;
function refocus(f){if(f)try{ta.focus({preventScroll:true});}catch(e){}}
function attach(){if(docked()||S.view!=='home')return;const f=document.activeElement===ta;
  bar.style.transition='none';bar.style.transform=`translate3d(0,${HERO_Y}px,0)`;dock.appendChild(bar);refocus(f);}
function detach(){if(!docked())return;const f=document.activeElement===ta;
  bar.style.transition='none';bar.style.transform=`translate3d(0,${HERO_Y-(HS.scrollTop||0)}px,0)`;HV.insertBefore(bar,sabEl);void bar.offsetHeight;refocus(f);}
let preT=0;
/* D4-A1: leave the scroller on finger-UP of a real tap (still before focus); on finger-down it stole the drag, so the page could not be scrolled from the bar */
bar.addEventListener('pointerup',e=>{if(S.view!=='home'||!e.target.closest('#hsAsk'))return;detach();clearTimeout(preT);preT=setTimeout(()=>{if(S.view==='home')attach();},700);},true);
bar.addEventListener('transitionend',e=>{if(e.target===bar&&e.propertyName==='transform'&&S.view==='home')attach();});
function apply(){S.raf=0;const mode=S.mode;S.mode=null;
  if(S.view==='home'&&(docked()||mode==='none')){attach();const g=geo();HV.style.setProperty("--hsTop",(HERO_Y-g.scrollTop+g.barH+10)+"px");HV.style.setProperty("--kb","0px");return;}
  const g=geo(),y=barY(g);
  bar.style.transition=mode==="none"?"none":"";
  bar.style.transform=`translate3d(0,${y}px,0)`;
  HV.style.setProperty("--hsTop",(y+g.barH+10)+"px");
  HV.style.setProperty("--kb",(S.view==="home"?0:g.kb)+"px");}
const RANK={none:0,kb:1,view:2};
function place(mode){if(S.mode==null||RANK[mode]>RANK[S.mode])S.mode=mode;if(!S.raf)S.raf=requestAnimationFrame(apply);}
const vv=window.visualViewport;
/* keyboard events only trim the content area (--kb), in the same frame; they never touch the bar transform or its transition (a keyboard animation must not cancel the bar travelling home) */
const onVV=()=>{HV.style.setProperty("--kb",(S.view==="home"?0:geo().kb)+"px");}; /* same frame as the keyboard event: the content area never lags under it */
vv&&vv.addEventListener("resize",onVV);vv&&vv.addEventListener("scroll",onVV);
window.addEventListener("resize",()=>place("none"));
new ResizeObserver(()=>place("none")).observe(bar);
/* N04: no per-scroll work while docked; the native scroll moves the bar */
const clearPending=()=>{};

function setView(v){const was=S.view;S.view=v;HV.classList.remove('hs-home','hs-search','hs-results','hs-list');HV.classList.add('hs-'+v);
  const home=v==='home';ask.classList.toggle('hs-gp',home);ask.classList.toggle('hs-gl',!home);
  HS.setAttribute('aria-hidden',String(!home));if(home)HS.removeAttribute('inert');else HS.setAttribute('inert','');
  sugg.setAttribute('aria-hidden',String(v!=='search'));resEl.setAttribute('aria-hidden',String(v!=='results'));
  fltB.tabIndex=home?0:-1;syncBar();if(v==='search')renderSugg();
  if(was===v)return;
  if(was==="home")detach();
  place("view");}
function syncBar(){const home=S.view==='home',ed=S.res&&S.res.editing;
  ta.placeholder=S.view==="results"&&!ed?"تابع مع سهيل: أقرب، أرخص…":"اوصف لي طلعتك، وأنا أدلّك";
  sendW.classList.toggle('off',!home&&!norm(S.q));
  cancelB.textContent=S.view==="results"&&!ed?"إغلاق":"إلغاء";}
function setQ(v){S.q=v;if(ta.value!==v)ta.value=v;
  ta.style.height="40px";ta.style.height=Math.min(ta.scrollHeight,112)+"px";
  ask.style.borderRadius=(v.length>28||v.includes("\n"))?"26px":"999px";
  if(S.mounted){place("none");}
  syncBar();if(S.view==='search')renderSugg();}

/* the field is already at the top when it is focused: focus comes straight from the tap (no timers, no waiting for the keyboard) */
ta.addEventListener('focus',()=>{if(S.view==="home")setView("search");});
ta.addEventListener('input',e=>setQ(e.target.value));
ta.addEventListener('keydown',e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();submit();}if(e.key==="Escape")cancel();});
const focusBar=()=>ta.focus({preventScroll:true});
const dismissKb=()=>ta.blur();
function cancel(){const from=S.res&&S.res.from;S.reqId++;clearPending();window.__brain&&__brain.reset('home');ta.blur();setQ("");S.res=null;renderRes();setView("home");
  if(from){hist.pop();show(from,false);} /* a list opened from another screen goes back there */}
ask.addEventListener('click',e=>{if(!e.target.closest('.hs-send'))focusBar();});
/* keep focus in the textarea on touch/mouse down so the first tap acts (action runs on click) */
const keep=e=>e.preventDefault();
sendW.addEventListener('pointerdown',e=>{if(S.view!=='home')keep(e);});sendW.addEventListener('mousedown',e=>{if(S.view!=='home')keep(e);});
sendW.addEventListener('click',e=>{e.stopPropagation();S.view==='home'?focusBar():submit();});
cancelB.addEventListener('pointerdown',keep);cancelB.addEventListener('mousedown',keep);cancelB.addEventListener('click',cancel);
$('#hsCalm').addEventListener('pointerdown',()=>{if(S.view==="search")dismissKb();});
sugg.addEventListener('click',e=>{if(e.target===sugg||e.target.classList.contains('hs-sheet'))dismissKb();});
list.addEventListener('pointerdown',e=>{if(e.target.closest('.hs-it'))keep(e);});list.addEventListener('mousedown',e=>{if(e.target.closest('.hs-it'))keep(e);});

const P2=k=>({id:k,city:X[k].city,cat:X[k].cat,n:AGP[k].n,en:X[k].en||'',addr:X[k].addr||'',desc:X[k].desc||'',low:X[k].low,high:X[k].high,spendStatus:X[k].spendStatus,pos:X[k].pos||[]});
/* D2: the brain answers the home ask bar. Follow-ups typed while results are showing continue the same conversation. */
function brainRun(query,base){const id=++S.reqId;clearPending();ta.blur();setView("results");
  const follow=!!(base||(S.res&&S.res.brain&&!S.res.editing)),q0=follow&&S.res?S.res.query:query;
  if(!follow)__brain.reset('home');
  S.res={query:q0,status:"loading",it:{kind:"describe"},items:[],shown:0,reply:"",sortBy:null,follow:follow?query:null,brain:1,partial:""};renderRes();syncBar();resEl.scrollTop=0;
  let tm=0;
  __brain.ask({surface:'home',text:query,onText:t=>{if(id!==S.reqId||!S.res)return;S.res.partial=t;clearTimeout(tm);tm=setTimeout(()=>{if(id===S.reqId&&S.res&&S.res.status==='loading')renderRes();},80);}}).then(r=>{
    if(id!==S.reqId||!S.res||r.cancelled)return;clearTimeout(tm);
    if(r.unavailable){S.res.brain=0;return runLocal(query,null,null,id);}
    if(r.error){Object.assign(S.res,{status:'error',reply:r.text||r.msg,partial:'',trace:r.trace});return renderRes();}
    const items=r.ids.map(k=>({p:P2(k),lab:null,why:r.why[k]}));
    Object.assign(S.res,{status:items.length?'done':'empty',items,shown:items.length,reply:r.text,partial:'',trace:r.trace,note:''});renderRes();});}
function run(query,sortBy=null,base=null){
  /* «آخر طلباتك» = what this person really asked in this visit, per city (kept in memory only) */
  if(!base&&query){const c=cityId(),R=S.recent||(S.recent={});R[c]=[query].concat((R[c]||[]).filter(q=>q!==query)).slice(0,3);}
  if(window.__brain&&(S.view!=='results'||!S.res||S.res.editing))__brain.reset('home'); /* a new request, not a follow-up */
  if(window.__brain&&__brain.live())return brainRun(query,base);
  return runLocal(query,sortBy,base);}
function runLocal(query,sortBy,base,sameId){
  const id=sameId||++S.reqId;clearPending();const city=cityId(),it=base?base.it:intent(query,city);
  const lc=it.kind!=='name'&&window.__brain?__brain.local(query,city,'home'):null;
  if(lc&&lc.constrained&&!lc.loose){ta.blur();setView("results");S.res={query:base?base.query:query,status:"loading",it:{kind:'describe'},items:[],shown:0,reply:"",sortBy,follow:base?query:null};renderRes();syncBar();resEl.scrollTop=0;
    setTimeout(()=>{if(id!==S.reqId||!S.res)return;const items=lc.ids.map((k,i)=>({p:P2(k),lab:i||lc.alt?null:lc.a.sort==='near'?'الأقرب':lc.a.sort==='cheap'?'الأوفر':null,why:lc.why[k]}));
      Object.assign(S.res,{status:items.length?'done':'empty',items,shown:items.length,reply:lc.text,note:__brain.noteOnce()});renderRes();},700);return;}
  ta.blur();setView("results");
  S.res={query:base?base.query:query,status:"loading",it,items:[],shown:0,reply:"",sortBy,follow:base?query:null};renderRes();syncBar();resEl.scrollTop=0;
  setTimeout(()=>{if(id!==S.reqId)return; /* stale reply ignored */
    const items=results(it,city,sortBy);
    if(!items.length){S.res.status="empty";return renderRes();}
    Object.assign(S.res,{status:"done",items,reply:reply(it,city,items.length,sortBy),shown:1});renderRes();
    items.slice(1).forEach((_,i)=>setTimeout(()=>{if(id===S.reqId&&S.res){S.res.shown=i+2;renderRes();}},180*(i+1)));
  },900);}
function submit(){const t=norm(S.q);if(!t)return;const r=S.res;
  if(S.view==="results"&&r&&r.status==="done"&&!r.editing){
    const sortBy=/قرب|أقرب|اقرب/.test(t)?"near":/رخص|أرخص|ارخص|اوفر|أوفر/.test(t)?"cheap":null;
    setQ("");return run(t,sortBy,sortBy?r:null);}
  setQ("");run(t);}
function openFrom(id){clearPending();ta.blur();
  if(S.view!=="results"){const p=PLACES.find(x=>x.id===id);setView("results");if(!S.res&&p){S.res={query:p.n,status:"done",it:{kind:"name",place:p},items:[{p,lab:"المطابق"}],shown:1,reply:""};renderRes();syncBar();}}
  openPlace(id);}

/* ---- rendering ---- */
const Mark=(s,q)=>{const i=q?s.indexOf(q):-1;return i<0?esc(s):esc(s.slice(0,i))+'<span class="hs-hl">'+esc(q)+'</span>'+esc(s.slice(i+q.length));};
const opt=(act,val,inner,label)=>`<button type="button" class="hs-it" role="option" aria-selected="false" data-hs="${act}" data-v="${esc(val)}"${label?` aria-label="${esc(label)}"`:''}>${inner}</button>`;
const img=id=>'img/'+AGP[id].img+'.jpg';
function renderSugg(){const city=cityId(),Sg=suggest(S.q,city),typed=Sg.t;let h;
  if(!typed)h=`<p class="hs-gt">جرّب تسأل سهيل في ${esc(cityName(city))}</p><div class="hs-grp">${IDEAS[city].map(s=>opt('idea',s,Spark+esc(s))).join('')}</div>
    ${(S.recent&&S.recent[city]||[]).length?`<p class="hs-gt">آخر طلباتك</p><div class="hs-grp">${S.recent[city].map(s=>opt('idea',s,Clock+esc(s))).join('')}</div>`:''}`;
  else if(Sg.long)h=`<p class="hs-hint">اكتب طلبك مثل ما تقوله لصاحبك، واضغط إرسال وسهيل يفهمه.</p>`;
  else h=(Sg.places.length?`<p class="hs-gt">أماكن</p><div class="hs-grp">${Sg.places.map(p=>opt('open',p.id,`<img class="th" src="${img(p.id)}" alt=""><span>${Mark(p.n,typed)}<small>${p.cat==="cafe"?"كافيه":"مطعم"} · ${esc(p.addr.split("،")[0])}</small></span>`)).join('')}</div>`:'')+
    (Sg.phrases.length?`<p class="hs-gt">إكمال</p><div class="hs-grp">${Sg.phrases.map(s=>opt('fill',s,Search+'<span>'+Mark(s,typed)+'</span><svg class="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17 7 7 17M7 9v8h8"/></svg>',"إكمال: "+s)).join('')}</div>`:'')+
    (!Sg.places.length&&!Sg.phrases.length?`<p class="hs-hint">اضغط إرسال وسهيل يدوّر لك.</p>`:'');
  list.innerHTML=h;}
const skel='<div class="hs-skel" aria-hidden="true"><div class="hs-ph"></div><i></i><i></i></div>';
function card(r){const p=r.p,s=spend(p);
  return `<button type="button" class="hs-card" data-hs="open" data-v="${p.id}" aria-label="${esc((r.lab?r.lab+": ":"")+p.n)}">
    <div class="hs-ph"><img src="${img(p.id)}" alt="" loading="lazy">${r.lab?`<span class="hs-lab">${r.lab}</span>`:''}</div>
    <div class="hs-cb"><h3>${esc(p.n)}</h3><p class="hs-why">${esc(r.why||why(p,r.lab))}</p>
      <div class="hs-meta">${/د بالسيارة/.test(r.why||'')?'':`<span>${Car}${AR(mins(p))} د <span class="hs-est">تقديري</span></span>`}${s?`<span>${Wallet}${s} ر.س للشخص <span class="hs-est">تقديري</span></span>`:''}<span>${esc(p.addr.split("،")[0])}</span></div></div></button>`;}
function renderRes(){const r=S.res;if(!r){resEl.innerHTML='';return;}
  let b='';
  const tr=(r.trace&&r.trace.length)?`<div class="br-tr" aria-label="ما نفّذه سهيل">${r.trace.map(x=>`<span>${I('<path d="M5 12l4 4 10-10"/>')}${esc(x.label)}</span>`).join('')}</div>`:'';
  const nt=r.note?`<p class="br-note">${esc(r.note)}</p>`:'';
  if(r.status==="loading")b=r.partial?`<p class="hs-say"><img src="${STAR}" alt="">${esc(r.partial).replace(/\n/g,'<br>')}</p><div class="hs-cards">${skel}</div>`:`<p class="hs-say wait" role="status"><img src="${STAR}" alt="">${r.follow?`أطبّق «${esc(r.follow)}» على طلبك…`:"سهيل يقرأ طلبك ويختار لك…"}</p><div class="hs-cards">${skel+skel}</div>`;
  if(r.status==="error")b=`<div class="hs-state"><h3>تعذّر الرد</h3><p>${esc(r.reply)}</p><div class="hs-fups"><button type="button" class="hs-fup" data-hs="edit">عدّل طلبك</button></div></div>`;
  if(r.status==="done")b=(r.reply?`<p class="hs-say"><img src="${STAR}" alt="">${esc(r.reply).replace(/\n/g,'<br>')}</p>`:'')+tr+nt+
    `<div class="hs-cards">${r.items.slice(0,r.shown).map(card).join('')}${r.shown<r.items.length?skel:''}</div>`+
    (r.shown>=r.items.length&&r.it.kind!=="name"?`<div class="hs-fups">${["أبغى أقرب","شي أرخص"].map(s=>`<button type="button" class="hs-fup" data-hs="fup" data-v="${s}">${s}</button>`).join('')}</div>`:'');
  if(r.status==="empty")b=`<div class="hs-state"><h3>${r.reply?'ما عندي نتيجة مؤكدة':'ما لقيت شي يطابق طلبك'}</h3><p>${r.reply?esc(r.reply).replace(/\n/g,'<br>'):'جرّب تختصر الوصف أو تغيّر النوع.'}</p>${tr}${nt}<div class="hs-fups">${IDEAS[cityId()].slice(0,2).map(s=>`<button type="button" class="hs-fup" data-hs="idea" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`;
  const keepTop=resEl.scrollTop;
  resEl.innerHTML=`<div class="hs-rhead"><div class="hs-ib hs-gl"><button type="button" aria-label="رجوع" data-hs="home">${Back}</button></div>
    <div class="hs-rq">${r.list?'':'<small>طلبك</small>'}<b>${esc(r.query)}</b></div>${r.list?'':'<button type="button" class="hs-edit" data-hs="edit">تعديل</button>'}</div><div class="hs-rbody" aria-live="polite">${b}</div>`;
  resEl.scrollTop=keepTop;}
HV.addEventListener('click',e=>{const el=e.target.closest('[data-hs]');if(!el||!HV.contains(el))return;e.preventDefault();e.stopPropagation();const v=el.dataset.v;
  switch(el.dataset.hs){
    case 'idea':setQ("");run(v);break;
    case 'fill':setQ(v+" ");focusBar();break;
    case 'open':openFrom(v);break;
    case 'fup':run(v,v.includes("أقرب")?"near":"cheap",S.res);break;
    case 'home':cancel();break;
    case 'edit':setQ(S.res.query);S.res.editing=true;syncBar();focusBar();break;}},true);

/* back to home (from a place) restores the overlay as it was; the bar is re-measured once */
/* M11: leaving a screen drops focus from any field that is not in the destination, in the same tick, so the keyboard never lingers over the next screen (never re-focused automatically) */
const _show=show;show=function(id,push){const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&views[id]&&!views[id].contains(a))a.blur();_show(id,push);if(id==='home')place('none');};
/* D1 A12: show a filtered set in the same results layer (no ranking labels, no follow-ups) */
function showList(ks,title,from){const items=ks.map(k=>({p:{id:k,city:X[k].city,cat:X[k].cat,n:AGP[k].n,en:X[k].en||'',addr:X[k].addr||'',desc:X[k].desc||'',low:X[k].low,high:X[k].high,spendStatus:X[k].spendStatus,pos:X[k].pos||[]},lab:null}));
  ++S.reqId;clearPending();setView('results');S.res={query:title,status:items.length?'done':'empty',it:{kind:'name'},items,shown:items.length,reply:'',sortBy:null,follow:null,list:true,from:from||null};HV.classList.add('hs-list');renderRes();syncBar();resEl.scrollTop=0;}
window.__hs={S,setView,cancel,run,place,geo,barY,showList,TOP_Y};
hsCity();S.mounted=true;place("none");
}
