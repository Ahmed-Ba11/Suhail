/* D1-R: city-pure home / list / map, visitor popup, save+map tools, replace-detail back contract.
   One source: real places (X[k].real) filtered by CITIES[WL.ci].id. No legacy ids (benedict, ratio, christo…) are ever rendered. */
{
const cityId=()=>CITIES[WL.ci].id;
const AR=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
/* M02/M13: category tile photos are chosen per city and category from the approved set (never a religious building). Cafe/restaurant fall back to the city's first place of that type. */
const CATIMG={riyadh:{event:'p-riyadh_event_battlekart',tourism:'p-riyadh_visit_turaif'},jeddah:{event:'cat-events-jeddah',tourism:'p-jeddah_visit_waterfront'},makkah:{event:'p-makkah_marathon_2026',tourism:'p-makkah_hira_district'}};
const CATS=[['cafe','قهوة','وحلا'],['restaurant','مطاعم','قريبة'],['event','فعاليات','وأنشطة'],['tourism','معالم','وتجارب']];
const CATN={cafe:'قهوة وحلا',restaurant:'مطاعم',event:'فعاليات',tourism:'معالم وتجارب'};
const keys=(c,cat)=>Object.keys(X).filter(k=>X[k].real&&X[k].city===c&&(!cat||(Array.isArray(cat)?cat.includes(X[k].cat):X[k].cat===cat))).sort((a,b)=>AGP[a].t-AGP[b].t||a.localeCompare(b));
const LATE=/(?:^|[^\d])0?[0-4]:\d\d|[1-4] صباحًا|منتصف الليل|24/;
window.__r={keys,cityId,CATN,LATE,AR};
const SAVED=new Set(store.get('suhail.saved')?JSON.parse(store.get('suhail.saved')):[]);
const saveIc=on=>'<svg class="ic s20'+(on?' f':'')+'" aria-hidden="true"><use href="#i-save"/></svg>';
/* shared tools layer: save + Google Maps, top-left of the image, inside the image container */
function tools(k){const gm=window.__dp&&__dp.nav?__dp.nav(k):null,n=SAVED.has(k);
  return '<span class="r-tools"><button type="button" class="ib gphoto rim press" data-sv="'+k+'" aria-pressed="'+n+'" aria-label="احفظ '+esc(AGP[k].n)+'">'+saveIc(n)+'</button>'+
    (gm?'<a class="ib gphoto rim press" href="'+esc(gm)+'" target="_blank" rel="noopener" data-cp="'+esc(gm)+'" aria-label="افتح '+esc(AGP[k].n)+' في خرائط قوقل">'+icon('pin','s20')+'</a>':'')+'</span>';}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sv]');if(!b)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  const k=b.dataset.sv,on=!SAVED.has(k);on?SAVED.add(k):SAVED.delete(k);store.set('suhail.saved',JSON.stringify([...SAVED]));
  document.querySelectorAll('[data-sv="'+k+'"]').forEach(x=>{x.setAttribute('aria-pressed',on);x.innerHTML=saveIc(on);});toast(on?'حفظنا المكان':'شلناه من المحفوظات');},true);

window.__r.save=(k,on)=>{if(on===SAVED.has(k))return;on?SAVED.add(k):SAVED.delete(k);store.set('suhail.saved',JSON.stringify([...SAVED]));document.querySelectorAll('[data-sv="'+k+'"]').forEach(x=>{x.setAttribute('aria-pressed',on);x.innerHTML=saveIc(on);});toast(on?'حفظنا المكان':'تمت إزالته من المحفوظات');};
/* home card: natural photo, light info strip attached, دلّني on the image */
function hc(k,why){const P=AGP[k],E=X[k],one=P.type.split(' · ')[0];
  const f='<span class="num">≈'+AR(P.t)+' د بالسيارة</span>'+(P.p?'<span class="num">≈'+AR(P.p)+' ر.س</span>':'');
  return '<article class="hc"><button type="button" class="hc-hit" data-place="'+k+'" aria-label="تفاصيل '+esc(P.n)+'"></button>'+
    '<div class="hc-ph"><img src="img/'+P.img+'.jpg" alt="" loading="lazy" decoding="async">'+tools(k)+
    '<a class="hc-go gphoto rim press" data-jdir="'+k+'" href="'+esc(window.__dp?__dp.nav(k):'#')+'" target="_blank" rel="noopener" data-cp="'+esc(window.__dp?__dp.nav(k):'')+'">'+icon('go','f s16')+'دلّني</a></div>'+
    '<div class="hc-in"><b class="sw">'+esc(P.n)+'</b><span class="hc-sub">'+esc(one)+(E.d?' · '+esc(E.d):'')+'</span><span class="hc-f">'+f+'</span>'+(why?'<span class="hc-why">'+icon('go','s16')+esc(why)+'</span>':'')+'</div></article>';}
window.__r.hc=hc;
const sec=(t,s,b)=>'<div class="h-sec"><div><h2 class="sw">'+t+'</h2>'+(s?'<p>'+s+'</p>':'')+'</div>'+(b||'')+'</div>';

renderHome=function(){const box=$('#homeBody');if(!box)return;const c=cityId(),cn=CITIES[WL.ci].n,local=state.who==='local';
  const cats='<div class="rail" style="margin-top:var(--s4)">'+CATS.map(([cat,a,b])=>{const ks=keys(c,cat);if(!ks.length)return '';
    return '<button class="wc cat press" data-cat="'+cat+'"><img src="img/'+((CATIMG[c]||{})[cat]||AGP[ks[0]].img)+'.jpg" alt=""><span class="n">'+b+'</span><span class="w sw">'+a+'</span></button>';}).join('')+'</div>';
  const near=keys(c,['cafe','restaurant']).slice(0,5);
  const first=near.length?sec('قريبة منك','الأقرب أولاً (تقديري من حيّك)','<button class="link" data-go="map">'+icon('map','s16')+'الخريطة</button>')+'<div class="rail cards" style="margin-top:var(--s3)">'+near.map(hc).join('')+'</div>':'';
  const hl=keys(c,['event','tourism']).slice(0,3);
  const high=hl.length?sec('أبرز <span class="sw">'+cn+'</span>','')+'<div class="stack g3" style="margin-top:var(--s3)">'+hl.map(k=>'<button class="wc wide press" data-place="'+k+'"><img src="img/'+AGP[k].img+'.jpg" alt="" loading="lazy"><span class="n">'+esc(AGP[k].type.split(' · ')[0])+(X[k].d?' · '+esc(X[k].d):'')+'</span><span class="w sw" style="font-size:30px">'+esc(AGP[k].n)+'</span></button>').join('')+'</div>':'';
  const lateK=keys(c,['cafe','restaurant']).filter(k=>X[k].hours&&LATE.test(X[k].hours)).slice(0,3);
  const late=lateK.length>=2?sec(local?'ما جربته بعد':'تفتح لوقت متأخر',local?'أماكن ما مرّت في خطاك':'لو طلعتك آخر الليل')+'<div class="stack g2" style="margin-top:var(--s3)">'+lateK.map(k=>placeCard(k,'row-v')).join('')+'</div>':'';
  const all='<button class="bs press" data-go="map" style="margin-top:var(--s6);display:flex;align-items:center;justify-content:center;gap:var(--s2)">'+icon('map','s20')+'شوف كل الأماكن على الخريطة</button>';
  box.innerHTML=cats+first+high+late+all;};
/* the filter, sort and similar tiles must also be city-pure: the baseline row-v/tile variants read AGP[k], which is already real places */

/* category list: one screen (section view), card A, sort outside the sheet, filter = icon + count */
const L={cat:'cafe',sort:'near',F:{type:[],open:false,cheap:false}};
window.__list=L;
const lpool=()=>keys(cityId(),L.cat).filter(k=>{const F=L.F;
  return(!F.type.length||F.type.includes(AGP[k].type))&&(!F.cheap||(X[k].low!=null&&X[k].spendStatus!=='unknown'&&X[k].low<100))&&(!F.open||(window.__dp&&__dp.open(k)));});
const fcount=()=>(L.F.type.length?1:0)+(L.F.open?1:0)+(L.F.cheap?1:0);
function renderList(){const pg=views.section.querySelector('.page');let ks=lpool();
  if(L.sort==='cheap')ks=ks.slice().sort((a,b)=>(AGP[a].p||9999)-(AGP[b].p||9999)||AGP[a].t-AGP[b].t);
  const n=fcount();
  pg.innerHTML='<div class="row g3 r-lh"><button class="ib glass rim press" data-back aria-label="رجوع">'+icon('back','s20')+'</button><div class="r-lt"><h1 class="t-head sw">'+CATN[L.cat]+'</h1><span class="muted t-cap">'+AR(ks.length)+' مكان</span></div></div>'+
    '<div class="row g2 r-sort" role="group" aria-label="الترتيب"><button class="chip'+(L.sort==='near'?' on':'')+'" aria-pressed="'+(L.sort==='near')+'" data-ls="near">'+icon('near','')+'الأقرب</button><button class="chip'+(L.sort==='cheap'?' on':'')+'" aria-pressed="'+(L.sort==='cheap')+'" data-ls="cheap">'+icon('asc','')+'الأوفر</button>'+
    '<button class="chip r-fb'+(n?' on':'')+'" data-sheet="filter" aria-label="التصفية'+(n?'، '+AR(n)+' مفعّلة':'')+'">'+icon('filter','')+'تصفية'+(n?'<i class="r-bd">'+AR(n)+'</i>':'')+'</button></div>'+
    (ks.length?'<div class="stack g3">'+ks.map(k=>placeCard(k,'feature')).join('')+'</div>':'<div class="empty"><p class="t-body">ما فيه أماكن بهالتصفية.</p><button class="chip on" data-lclear>امسح التصفية</button></div>');}
function openList(cat){L.cat=cat;L.sort='near';L.F={type:[],open:false,cheap:false};renderList();show('section');const s=views.section.querySelector('.scroll');if(s)s.scrollTop=0;}
L.render=renderList;L.pool=lpool;
document.addEventListener('click',e=>{let b;
  if(b=e.target.closest('[data-cat]')){e.preventDefault();e.stopImmediatePropagation();openList(b.dataset.cat);return;}
  if(b=e.target.closest('[data-ls]')){L.sort=b.dataset.ls;renderList();return;}
  if(e.target.closest('[data-lclear]')){L.F={type:[],open:false,cheap:false};renderList();}
},true);

/* map: pins and cards are the city's own places */
const MP=[[114,300],[164,250],[72,362],[306,470],[150,560],[316,236]];
let MAPCAT='cafe';
function renderMap(){const c=cityId(),J=window.__j,all=J?J.MISH.ids:[];if(MAPCAT==='mish'&&!all.length)MAPCAT='cafe';
  const mish=MAPCAT==='mish',ks=mish?all.slice():keys(c,MAPCAT==='all'?['cafe','restaurant','event','tourism']:MAPCAT).slice(0,6);
  const nx=mish?J.next():null,slots=ks.slice().sort(),stOf=k=>!mish?'':J.status(k)==='visited'?'done':J.status(k)==='skipped'?'skip':k===nx?'next':'';
  const stTxt=(k,i)=>!mish?'':'<span class="t-cap muted">'+({done:'زرتها',skip:'تخطّيتها',next:'المحطة الجاية'}[stOf(k)]||'المحطة '+AR(i+1))+'</span>';
  const mr=$('#mapRail');mr.innerHTML=ks.map((k,i)=>'<button class="rcard'+(i===0?' focus':'')+'" data-i="'+i+'" data-place="'+k+'"><img src="img/'+AGP[k].img+'.jpg" alt=""><span class="txt stack g1" style="flex:1">'+stTxt(k,i)+'<b class="t-sub sw">'+esc(AGP[k].n)+'</b><span class="t-cap muted">'+esc(AGP[k].type.split(' · ')[0])+(X[k].d?' · '+esc(X[k].d):'')+'</span><b class="t-cap num" style="font-size:13px">'+(AGP[k].p?'<i class="ap">≈</i>'+AR(AGP[k].p)+' ر.س':'<span class="muted" style="font-weight:400">الصرف غير مؤكد</span>')+'</b></span></button>').join('');
  window.__map&&__map.set(ks.map(k=>({n:AGP[k].n,p:AGP[k].p||0,cat:X[k].cat,state:stOf(k),slot:mish?slots.indexOf(k):null})),mish?{route:true,sel:Math.max(0,ks.indexOf(nx))}:null);
  $('#nearLbl').textContent=mish?'مشوارك: '+AR(ks.length)+(ks.length===1?' محطة':' محطات'):ks.length?'في '+CITIES[WL.ci].n+': '+AR(ks.length)+' أماكن':'ما فيه أماكن';
  const tip=$('#tip');if(tip)tip.textContent=mish?'الخط يوريك ترتيب محطاتك، مو طريق السيارة.':ks.length?'اختر علامة أو بطاقة، وأفتح لك المكان.':'جرّب تصنيف ثاني.';
  $('#mapChips').innerHTML=(all.length?'<button class="chip'+(mish?' on glass-off':' glass rim')+'" style="border:none" data-mc="mish">'+icon('route','')+'مشواري</button>':'')+CATS.map(([cat,a,b])=>'<button class="chip'+(MAPCAT===cat?' on glass-off':' glass rim')+'" style="border:none" data-mc="'+cat+'">'+a+' '+b+'</button>').join('');}
window.__rmap={refresh:renderMap,mish(){MAPCAT='mish';show('map');renderMap();}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-mc]');if(!b)return;MAPCAT=b.dataset.mc;renderMap();});
const _ac=applyCity;applyCity=function(){_ac();renderMap();renderList();};

/* visitor popup after the city is chosen (once); the answer is one state */
(function(){const w=document.createElement('div');w.className='r-pop';w.id='whoPop';w.hidden=true;
  w.innerHTML='<div class="r-card gphoto rim" role="alertdialog" aria-modal="true" aria-labelledby="rwT"><img src="img/suhail-star.png" alt="" width="44" height="44"><h2 id="rwT" class="sw"></h2><p>عشان أقترح لك صح.</p><div class="r-btns"><button type="button" class="bp" data-rw="visitor">زائر</button><button type="button" class="bs" data-rw="local">من أهلها</button></div><button type="button" class="r-later" data-rw="">أحدده بعدين</button></div>';
  $('#screen').appendChild(w);
  window.__whoPop=function(){if(store.get('suhail.who'))return;$('#rwT').textContent='أنت زائر ولا من أهل '+CITIES[WL.ci].n+'؟';w.hidden=false;requestAnimationFrame(()=>{w.classList.add('on');const b=w.querySelector('.bp');b&&b.focus({preventScroll:true});});};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-rw]');if(!b)return;const v=b.dataset.rw;w.classList.remove('on');setTimeout(()=>{w.hidden=true;},200);
    store.set('suhail.who',v||'later');if(v){setWho(v);renderHome();toast(v==='local'?'أبشر، أقدّم لك اللي ما جربته':'أبشر، أبدأ لك بالأقرب');}});
  const sw=store.get('suhail.who');if(sw==='local'||sw==='visitor')state.who=sw;})();

/* place: save + map sit together top-left inside the image; back top-right; the bar scrolls with the image */
const _rp=renderPlace,TOP=$('#placeTop');
renderPlace=function(k){views.place.appendChild(TOP);_rp(k);const top=TOP,hero=$('#plBody .pl-hero');if(!top||!hero)return;
  const sv=top.querySelector('[data-save],button[aria-label="احفظ"],[data-sv]'),gm=top.querySelector('.dp-gm');
  top.querySelectorAll('.r-tools').forEach(x=>x.remove());
  if(sv)sv.remove();if(gm)gm.remove();
  top.insertAdjacentHTML('beforeend',tools(k));
  hero.appendChild(top);
  /* copy fallback for external links (the host may refuse to open them) */
  $('#plBar').dataset.k=k;};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-cp]');if(!b)return;e.preventDefault();e.stopPropagation();
  const u=b.dataset.cp;(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('نسخنا الرابط'),()=>toast(u.replace(/^https?:\/\//,'').slice(0,40)));},true);

/* tools on list cards (model A) */
const _pc=placeCard;
placeCard=function(k,v,o){const h=_pc(k,v,o);return(v==='feature'&&h.includes('class="media"'))?h.replace('<div class="media"><img','<div class="media">'+'<img').replace('decoding="async"></div>','decoding="async"></div>'+tools(k).replace('class="r-tools"','class="r-tools rl"')):h;};
renderMap();renderList();

/* M10 profile: real counts, honest scope, real in-app confirmation before deleting local data */
const pfSavedKeys=()=>[...SAVED].filter(k=>X[k]&&X[k].real&&X[k].city===cityId());
function pfRefresh(){const n=pfSavedKeys().length,el=$('#pfSavedN');if(el)el.textContent=AR(n);const w=$('#pfWho');if(w)w.textContent=(state.who==='local'?'من أهلها':'زائر')+' · '+state.origin+'، '+CITIES[WL.ci].n;const c=$('#pfConf');if(c){c.hidden=true;const d=$('#pfDel');d&&(d.hidden=false);}}
const _sp=show;show=function(id,push){_sp(id,push);if(id==='profile')pfRefresh();};
document.addEventListener('click',e=>{
  if(e.target.closest('#pfSaved')){const ks=pfSavedKeys();if(!ks.length){toast('ما حفظت أماكن في '+CITIES[WL.ci].n+' بعد');return;}show('home');window.__hs&&__hs.showList(ks,'محفوظاتي في '+CITIES[WL.ci].n,'profile');return;}
  if(e.target.closest('#pfDel')){$('#pfDel').hidden=true;$('#pfConf').hidden=false;$('#pfNo').focus();return;}
  if(e.target.closest('#pfNo')){pfRefresh();return;}
  if(e.target.closest('#pfYes')){try{Object.keys(localStorage).filter(k=>k.indexOf('suhail.')===0).forEach(k=>localStorage.removeItem(k));localStorage.setItem('suhail.khseed','1');}catch(x){}SAVED.clear();toast('مسحنا بياناتك من هذا الجهاز');setTimeout(()=>location.reload(),700);}
},true);

/* M15 / D4-A6: going back restores where that screen was scrolled; filters live in L and are untouched by place navigation */
const SSY={},_ss=show;show=function(id,push){const cv=current;if(cv!==id){const sc=views[cv]&&views[cv].querySelector('.scroll');if(sc)SSY[cv]=sc.scrollTop;}
  _ss(id,push);if(push===false&&cv!==id&&id!=='chat'){const sc=views[id]&&views[id].querySelector('.scroll'),y=SSY[id]||0;if(sc){sc.scrollTop=y;requestAnimationFrame(()=>{sc.scrollTop=y;});}}};
}
