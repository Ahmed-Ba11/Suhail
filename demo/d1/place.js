/* D1 A08 A09 A10 A18: place page = cards-v2 PlacePage order, vanilla. Helpers between the markers are copied from src-v25/app-core-v2.js. */
{
const AR=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const mins=p=>{let s=0;for(const c of p.id)s=(s*31+c.charCodeAt(0))%997;return 4+s%15;};
/*@@CORE@@*/
const itemsLabel=d=>d.cat==="cafe"?"من المنيو":d.cat==="restaurant"?"أبرز الأطباق":"أبرز ما فيه";
const SV={call:'phone',menu:'menu',web:'search',reserve:'ticket'};
const LOGS={};/* A10: answers stay with their place */
function model(k){const P=AGP[k],E=X[k],sp=E.spendStatus;
  return{id:k,n:P.n,cat:E.cat||'',hours:E.hours,phone:E.tel,menu:E.menuUrl,reserve:E.reserveUrl,web:E.web,gpid:E.gpid,
    low:E.low!=null?E.low:(E.real?null:P.p||null),high:E.high,spendStatus:sp||(E.real?'unknown':'estimate'),fit:E.feats||[],items:E.items||[],
    rating:typeof E.r==='number'?E.r:null,about:E.about||E.desc||'',nav:E.nav||null};}
function factsHTML(d){const c=factCells(d,new Date());
  return '<div class="info" style="--n:'+c.length+'">'+c.map(f=>'<span><b'+(f.key==='hours'?' class="st '+f.state+'"':'')+'>'+f.value+(f.key==='spend'?' <span class="cur">ر.س</span>':'')+'</b>'+(f.label?'<small>'+f.label+'</small>':'')+'</span>').join('')+'</div>';}
/* one «دلّني» everywhere: stored nav link, else Google Maps from place_id, else a Google Maps search by name + city (demo places) */
const CN={riyadh:'الرياض',jeddah:'جدة',makkah:'مكة'};
function navUrl(k){const E=X[k],P=AGP[k];return E.nav||mapsUrl({n:P.n,gpid:E.gpid})||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(P.n+' '+(CN[E.city]||'مكة'));}
directions=function(k){window.open(navUrl(k),'_blank','noopener');};
window.__dp={nav:navUrl,state:(k,d)=>openState(X[k].hours,d).state,model,facts:factsHTML,itemsLabel,open:k=>openState(X[k].hours,new Date()).state==='open'};
/* D5 copy: friends are «الأصحاب», and the object of «يناسب» takes the ي form. Display only: matching still reads the stored data. */
window.__fit=f=>String(f).replace(/^الأصدقاء/,'الأصحاب').replace(/^أصدقاء/,'أصحاب').replace(/محبو(?= )/g,'محبي');
const prevRender=renderPlace;
renderPlace=function(k){
  if(PL.k&&$('#aqLog'))LOGS[PL.k]=$('#aqLog').innerHTML;
  prevRender(k);const P=AGP[k],E=X[k],d=model(k),hv=hoursView(d.hours,new Date()),lines=hv?hv.lines:[];
  const links=actions(d).filter(a=>a.k==='web'||a.k==='reserve'),aq=$('#aq');
  const rt=ratingLabel(d.rating),gm=mapsUrl(d);
  const sim=(E.sim||[]).map(s=>s[0]).filter(s=>AGP[s]&&X[s]);
  const one=P.type.split(' · ')[0],hood=E.d||'';
  const html=
   '<div class="pl-hero dp-gal"><img src="img/'+P.img+'.jpg" alt="صورة '+esc(P.n)+'" class="ph" decoding="async">'+(rt?'<span class="dp-rate gphoto rim" aria-label="التقييم '+rt+' من ٥"><span aria-hidden="true">'+icon('star','s16')+rt+'</span></span>':'')+'</div>'+
   '<div class="dp-pb">'+
   '<section class="dp-top"><h1 class="pl-title sw">'+esc(P.n)+'</h1><p class="dp-addr">'+esc(one)+(hood?' · '+esc(hood):'')+'</p>'+(d.about?'<p class="dp-about">'+esc(d.about)+'</p>':'')+'</section>'+
   '<section class="dp-facts" aria-label="قبل ما تطلع">'+factsHTML(d)+'</section>'+
   ((d.fit.length||d.items.length)?'<section class="dp-fit">'+(d.fit.length?'<p><b>يناسب:</b> '+esc(d.fit.map(__fit).join('، '))+'</p>':'')+(d.items.length?'<p><b>'+itemsLabel(d)+':</b> '+esc(d.items.join('، '))+'</p>':'')+'</section>':'')+
   '<div id="dpAsk"></div>'+
   ((E.like||E.dis)?'<section class="dp-vox"><h4>وش يقول الزوار</h4><dl class="dp-voxc">'+(E.like?'<div><dt>يمدحون</dt><dd>'+esc(E.like)+'</dd></div>':'')+(E.dis?'<div><dt>ينتقدون</dt><dd>'+esc(E.dis)+'</dd></div>':'')+'</dl></section>':'')+
   ((hv||links.length||d.phone)?'<section class="dp-prac"><h4>معلومات المكان</h4>'+((hv||d.phone)?'<dl class="dp-dl">':'')+
     (hv?'<div class="dp-hrow"><dt>'+hv.label+'</dt><dd>'+hv.value+(lines.length?'<span id="dpWk" class="dp-wk" hidden>'+lines.map(l=>'<span>'+l+'</span>').join('')+'</span>':'')+'</dd>'+(lines.length?'<button type="button" class="dp-copy press" aria-expanded="false" aria-controls="dpWk" data-dpweek>الأسبوع</button>':'')+'</div>':'')+
     (d.phone?'<div class="dp-hrow"><dt>الهاتف</dt><dd><a href="tel:'+String(d.phone).replace(/[^\d+]/g,'')+'"><bdi class="num">'+esc(d.phone)+'</bdi></a></dd></div>':'')+
     ((hv||d.phone)?'</dl>':'')+(links.length?'<div class="dp-lk">'+links.map(a=>'<a href="'+esc(a.href)+'" target="_blank" rel="noopener">'+icon(SV[a.k],'s16')+(a.k==='web'?'الموقع الرسمي':a.label)+'</a>').join('')+'</div>':'')+'</section>':'')+
   (sim.length?'<section class="dp-sim"><h4>أماكن تشبهه</h4>'+rail(sim.map(s=>window.__r&&__r.hc?__r.hc(s,simReason(d,model(s))):placeCard(s,'tile',{why:simReason(d,model(s))})).join(''))+'</section>':'')+
   '</div>';
  $('#plBody').innerHTML=html;$('#dpAsk').replaceWith(aq);
  if(LOGS[k])$('#aqLog').innerHTML=LOGS[k];
  /* top bar: back + Google Maps (from place_id) + save; dock: دلّني + call/menu minis */
  const top=$('#placeTop');top.querySelector('.dp-gm')&&top.querySelector('.dp-gm').remove();
  if(gm)top.lastElementChild.insertAdjacentHTML('beforebegin','<a class="ib gphoto rim press dp-gm" href="'+esc(gm)+'" target="_blank" rel="noopener" aria-label="افتح '+esc(P.n)+' في خرائط قوقل">'+icon('pin','s20')+'</a>');
  const nav=navUrl(k),minis=actions(d).filter(a=>a.k==='call'||a.k==='menu');
  $('#plBar').innerHTML='<a class="bp dp-cta" href="'+esc(nav)+'" target="_blank" rel="noopener">'+icon('go','s20 f')+'دلّني</a>'+
    minis.map(a=>'<a class="dp-mini glass rim press" href="'+esc(a.href)+'"'+(a.k==='call'?'':' target="_blank" rel="noopener"')+' aria-label="'+a.label+'">'+icon(SV[a.k],'s20')+'</a>').join('');
  $('#plBar').dataset.k=k;
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-dpweek]');if(!b)return;const w=$('#dpWk'),on=w.hidden;w.hidden=!on;b.setAttribute('aria-expanded',on);b.textContent=on?'إخفاء':'الأسبوع';});
}
/* M05/M18: keyboard-aware dock. While a place field is focused (keyboard up) the bottom bar steps out of the way and the field scrolls into the visible area; it returns right after blur. No transform competes with the host keyboard. */
{const pv=views.place;let t=0;
pv.addEventListener('focusin',e=>{if(!e.target.closest('.aq-in'))return;clearTimeout(t);pv.classList.add('kb-open');
  setTimeout(()=>{const f=e.target.closest('.aq-in');f&&f.scrollIntoView({block:'center',behavior:'smooth'});},320);});
pv.addEventListener('focusout',e=>{if(!e.target.closest('.aq-in'))return;clearTimeout(t);t=setTimeout(()=>{if(!pv.querySelector('.aq-in:focus-within'))pv.classList.remove('kb-open');},120);});}

/* M06/M17: tel: links open an in-app sheet first (the host can block tel: with its own English toast). The number is shown, copyable, and «افتح الاتصال» still tries the real link. We never say a call happened. */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="tel:"]');if(!a||a.id==='callGo')return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  const k=(document.querySelector('#plBar')||{dataset:{}}).dataset.k,n=k&&AGP[k]?AGP[k].n:'المكان',tel=a.getAttribute('href').slice(4);
  $('#callTitle').textContent='اتصل بـ'+n;$('#callNum').textContent=(window.X&&X[k]&&X[k].tel)||tel;$('#callGo').setAttribute('href','tel:'+tel);openSheet('call');},true);
document.addEventListener('click',e=>{if(!e.target.closest('#callCopy'))return;const t=$('#callNum').textContent;
  (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('نسخنا الرقم'),()=>{const r=document.createRange();r.selectNodeContents($('#callNum'));const sl=getSelection();sl.removeAllRanges();sl.addRange(r);toast('حدّدنا الرقم، انسخه من القائمة');});});
