/* D1 A12 A15 A16 A17 */
{
const cityId=()=>CITIES[WL.ci].id;
const realIn=c=>Object.keys(X).filter(k=>X[k].real&&X[k].city===c);
/* A15: declared demo starting point, the city's own neighbourhoods only (from the place data), no GPS */
function hoodsOf(c){const s=new Set([CITIES[WL.ci].hood]);realIn(c).forEach(k=>{const d=X[k].d;if(d&&!/\d|[A-Za-z]|شارع|طريق|بوليفارد|مول|سيتي/.test(d))s.add(d);});return [...s];}
renderHoods=function(q){const n=norm(q||''),all=hoodsOf(cityId()),cn=cname(WL.ci);
  const hits=(n?all.filter(h=>norm(h).includes(n)):all).slice(0,8);
  let html=hits.map(h=>'<button class="rrow" data-pick-hood="'+esc(h)+'">'+icon('pin','s20')+'<span style="flex:1">'+esc(h)+'</span><span class="t-cap muted">'+cn+'</span></button>').join('');
  if(n&&!hits.length)html='<div class="rrow" style="cursor:default;color:var(--muted)">ما لقيت «'+esc(q)+'» في أحياء '+cn+' بالعرض</div>';
  if(!n)html='<div class="rrow t-cap muted" style="min-height:36px;cursor:default">أحياء '+cn+' في هذا العرض</div>'+html;
  const list=$('#hoodList');list.innerHTML=html;list.querySelectorAll('[data-pick-hood]').forEach(b=>b.addEventListener('click',()=>pickHood(b.dataset.pickHood)));};
const prevPick=pickHood;
pickHood=function(name){prevPick(name);const t=$('#hsLocT');if(t){t.textContent=state.origin+'، '+cname(WL.ci);$('#hsLoc').setAttribute('aria-label','نقطة انطلاقك: '+state.origin+'، '+cname(WL.ci)+'. غيّرها');}};
const os=$('[data-sheetname="origin"]');
['#gpsWrap','#placeSeg','#paneHotel'].forEach(s=>{const e=os.querySelector(s);if(e)e.remove();});
$('#paneHood').hidden=false;
os.querySelectorAll('.sh-body > p.row').forEach(p=>{if(/موقعك ما ينحفظ/.test(p.textContent))p.remove();});
os.querySelector('.sh-body').insertAdjacentHTML('afterbegin','<p class="t-cap muted d1-demo-note">نقطة انطلاق للعرض: اختر حيّك، وأوقات الوصول تقديرية منه، بدون تحديد موقعك.</p>');
const prevOpen=openSheet;
openSheet=function(n){if(n==='origin'){$('#hoodQ').value='';renderHoods('');}if(n==='filter')fRender();prevOpen(n);};

/* A12: sort lives outside (results follow-ups); the sheet has two groups the data supports, «مسح» + «عرض النتائج (N)» */
const TYPES=[['cafe','قهوة وحلا'],['restaurant','مطاعم'],['event','فعاليات'],['tourism','تجارب ومعالم']];
const F={type:[],cheap:false,open:false};
const now=new Date();
const LS=()=>current==='section'&&window.__list?window.__list:null;
function pool(){const l=LS();if(l)return l.pool();return realIn(cityId()).filter(k=>(!F.type.length||F.type.includes(X[k].cat))&&(!F.cheap||(X[k].low!=null&&X[k].spendStatus!=='unknown'&&X[k].low<100))&&(!F.open||(window.__dp&&__dp.open(k))));}
function chip(on,attr,label){return '<button type="button" class="chip'+(on?' on':'')+'" aria-pressed="'+on+'" '+attr+'>'+label+'</button>';}
function fRender(){const sh=$('[data-sheetname="filter"] .sheet');const l=LS(),FF=l?l.F:F;
  sh.querySelector('.sh-head h2').textContent='تصفية';
  const types=l?[...new Set(window.__r.keys(cityId(),l.cat).map(k=>AGP[k].type))].map(t=>[t,t]):TYPES.filter(([c])=>realIn(cityId()).some(k=>X[k].cat===c));
  sh.querySelector('.sh-body').innerHTML=(types.length<2?'':'<div class="sec"><b class="t-sub">النوع</b><div class="row g2" style="flex-wrap:wrap">'+types.map(([c,t])=>chip(FF.type.includes(c),'data-ft="'+esc(c)+'"',t)).join('')+'</div></div>')+
    '<div class="sec"><b class="t-sub">الوقت والميزانية</b><div class="row g2" style="flex-wrap:wrap">'+chip(FF.open,'data-fo','مفتوح الحين')+chip(FF.cheap,'data-fc','أقل من ١٠٠ ر.س للشخص')+'</div></div>';
  const n=pool().length;
  sh.querySelector('.sh-foot').innerHTML='<button class="bs" style="flex:1" data-fclear>مسح</button><button class="bp" style="flex:1.4" data-fapply'+(n?'':' disabled')+'>'+(n?'عرض النتائج ('+AR(n)+')':'ما فيه نتائج')+'</button>';}
const AR=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
document.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;
  const FF=(LS()||{F}).F;
  if(b=t('[data-ft]')){const c=b.dataset.ft;FF.type=FF.type.includes(c)?FF.type.filter(x=>x!==c):[...FF.type,c];fRender();}
  else if(t('[data-fo]')){FF.open=!FF.open;fRender();}
  else if(t('[data-fc]')){FF.cheap=!FF.cheap;fRender();}
  else if(t('[data-fclear]')){FF.type=[];FF.open=false;FF.cheap=false;fRender();}
  else if(t('[data-fapply]')){const l=LS();if(l){closeSheets();l.render();}else{const ks=pool();closeSheets();window.__hs&&__hs.showList&&__hs.showList(ks,'نتائج التصفية في '+cname(WL.ci));}}
},true);

/* A16: خطاك is not part of this demo; its tab says so instead of opening a dead screen */
document.addEventListener('click',e=>{const b=e.target.closest('#nav [data-go="khutak"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();toast('خطاك جاية بعد العرض');},true);
const kt=$('#nav [data-go="khutak"]');if(kt){kt.setAttribute('aria-disabled','true');kt.classList.add('d1-soon');}

/* A17: back closes the open layer first, then restores the previous context */
document.addEventListener('click',e=>{if(!e.target.closest('[data-back]'))return;if($('.sheet-layer.on')){e.preventDefault();e.stopImmediatePropagation();closeSheets();}},true);
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('.sheet-layer.on')){closeSheets();return;}const bk=views[current]&&views[current].querySelector('[data-back]');if(bk)bk.click();});
}
/* D1 A20: a map card opens its own place (baseline opened whatever place was last rendered); back returns to the map with the same marker and card selected */
document.addEventListener('click',e=>{const c=e.target.closest('#mapRail .rcard');if(!c)return;const img=(c.querySelector('img')||{}).getAttribute?.('src')||'';
  const k=Object.keys(AGP).find(k=>'img/'+AGP[k].img+'.jpg'===img);if(!k)return;window.__map&&__map.select(+c.dataset.i,{});e.preventDefault();e.stopImmediatePropagation();openPlace(k);},true);
