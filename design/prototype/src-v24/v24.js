/* ===== v23 -> v24: welcome flow (approved welcome v2) ===== */
const wlRM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const CITIES=[
 {id:'riyadh',n:'الرياض',img:'img/W2-RUH.webp',alt:'زقاق طيني في الدرعية بالرياض',pos:'center 50%',hood:'العليا',t:'50,35,21'},
 {id:'jeddah',n:'جدة',img:'img/W2-JED.webp',alt:'رواشين البلد في جدة',pos:'center 42%',hood:'الحمراء',t:'48,35,26',sky:.42,skyEnd:'38%'},
 {id:'makkah',n:'مكة',img:'img/W2-MAK.webp',alt:'جبل النور في مكة',pos:'center 52%',hood:'العزيزية',t:'46,36,25'}];
const WL={ci:0,picked:false,seq:0,ctx:'welcome',askAfter:false,long:false};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const cname=i=>WL.long&&i===0?'المدينة المنورة وضواحيها الشمالية':CITIES[i].n;
function wlPreload(){CITIES.forEach(c=>{if(c._p)return;const im=new Image();im.decoding='async';im.src=c.img;c._p=im;c._ready=im.decode?im.decode().catch(()=>{}):Promise.resolve();});}
/* one photo layer = image + its own tone, so a swap crossfades both together */
function wlLayer(c){const d=document.createElement('div');d.className='w2-ph';d.style.setProperty('--t',c.t);if(c.sky!=null)d.style.setProperty('--skyA',c.sky);if(c.skyEnd)d.style.setProperty('--skyEnd',c.skyEnd);
 const im=new Image();im.alt=c.alt;im.decoding='async';im.style.objectPosition=c.pos;im.src=c.img;d.appendChild(im);return {d,im};}
function wlRows(){$('#cityList').innerHTML=CITIES.map((c,i)=>'<button class="rrow'+(i===WL.ci?' on':'')+'" role="radio" aria-checked="'+(i===WL.ci)+'" data-city="'+i+'"><img class="cth" src="'+c.img+'" alt=""><span style="flex:1;font-weight:500;min-width:0">'+esc(cname(i))+'</span><span class="check"></span></button>').join('');}
function applyCity(){const n=cname(WL.ci);
 $$('.wl-cn').forEach(e=>e.textContent=n);$('#chipName').textContent=n;
 const g=$('#greet');if(g&&state.who!=='local')g.innerHTML='أهلاً، <span class="sw">نورت '+esc(n)+'</span>';
 const w=document.createTreeWalker($('[data-view=home]'),NodeFilter.SHOW_TEXT);let x;while(x=w.nextNode()){if(x.nodeValue.includes('مكة'))x.nodeValue=x.nodeValue.replace(/مكة/g,CITIES[WL.ci].n);}
 state.origin=CITIES[WL.ci].hood;const ol=$('#originLbl');if(ol)ol.textContent=state.origin;const wr=$('#whoRow');if(wr)wr.textContent=(state.who==='local'?'من أهلها':'زائر')+' · '+state.origin;
 views.welcome.style.setProperty('--tint',CITIES[WL.ci].t);const pc=$('#pfCity');if(pc)pc.textContent=n;
 $$('#cityList .rrow').forEach(r=>{const on=+r.dataset.city===WL.ci;r.classList.toggle('on',on);r.setAttribute('aria-checked',on)});}
const _rh=renderHome;renderHome=function(){_rh();applyCity();};
const _sw=setWho;setWho=function(w){_sw(w);applyCity();};
function wlEnter(){WL.seq++;WL.ci=0;WL.picked=false;const c=CITIES[0],st=$('#wlStack');
 st.innerHTML='';const L=wlLayer(c);L.d.classList.add('cur');st.appendChild(L.d);
 views.welcome.classList.remove('wl-play');applyCity();}
let wlWT=[];
function wlWords(){wlWT.forEach(clearTimeout);wlWT=[];const v=views.welcome,ws=[...v.querySelectorAll('.w2-slot>span')],ds=[...v.querySelectorAll('.w2-dots i')],best=v.querySelector('.w2-slot .w2-best'),gl=v.querySelector('.w2-glint');
 ws.forEach(w=>w.classList.remove('in','out','shine'));gl.classList.remove('on');
 const showW=i=>{ws.forEach((w,j)=>{w.classList.toggle('in',j===i);w.classList.toggle('out',j<i)});ds.forEach((d,j)=>d.classList.toggle('on',j===i));if(i===2){best.classList.add('shine');gl.classList.add('on')}};
 if(wlRM()){showW(2);return}
 [0,1,2].forEach(i=>wlWT.push(setTimeout(()=>showW(i),800+i*2400)));}
function wlPlay(){const v=views.welcome;v.classList.remove('wl-play');void v.offsetWidth;v.classList.add('wl-play');wlWords();}
function wlAskLoop(){}
function wlFlyStar(){}
function wlSwap(i,my){const c=CITIES[i],st=$('#wlStack');const old=[...st.querySelectorAll('.w2-ph')];
 const L=wlLayer(c);L.d.style.opacity=0;
 const ok=()=>{if(my!==WL.seq)return;st.appendChild(L.d);void L.d.offsetWidth;
  requestAnimationFrame(()=>{if(my!==WL.seq){L.d.remove();return}L.d.style.opacity=1;L.d.classList.add('cur');old.forEach(o=>o.classList.remove('cur'));
   setTimeout(()=>{if(my!==WL.seq)return;st.querySelectorAll('.w2-ph:not(.cur)').forEach(e=>e.remove())},wlRM()?0:560);});};
 const bad=()=>{};/* failed image: keep the current photo, never a blank flash */
 (L.im.decode?L.im.decode():new Promise((r,j)=>{L.im.onload=r;L.im.onerror=j})).then(ok,bad);}
function wlPick(i){const my=++WL.seq;WL.ci=i;applyCity();
 if(WL.ctx==='welcome'){WL.picked=true;wlSwap(i,my);}
 else{store.set('suhail.city',CITIES[i].id);toast('صار مشوارك في '+CITIES[i].n);const s=views.home.querySelector('.scroll');if(s)s.scrollTo({top:0,behavior:wlRM()?'auto':'smooth'});renderHome();}
 setTimeout(closeSheets,200);}
/* crossfade one view over another with no dip: the incoming view is opaque underneath, the outgoing fades on top */
function wlFade(fromId,toId,ms,done){const f=views[fromId],t=views[toId];
 t.style.transition='none';_show(toId,false);
 f.style.transition='none';f.style.opacity=1;f.style.zIndex=6;f.style.pointerEvents='none';f.classList.add('on');void f.offsetWidth;
 const d=wlRM()?0:ms;f.style.transition='opacity '+d+'ms var(--ease)';f.style.opacity=0;
 setTimeout(()=>{f.classList.remove('on');['transition','opacity','zIndex','pointerEvents'].forEach(k=>f.style[k]='');t.style.transition='';if(done)done();},d+40);}
const _show=show;let wlT;
show=function(id,push){clearTimeout(wlT);
 if(id==='splash'){const sf=document.querySelector('#spForm .f-star');if(sf)sf.style.visibility='';wlEnter();_show('splash',false);wlT=setTimeout(wlLeaveSplash,wlRM()?1600:3000);return;}
 if(id==='hello'){wlPreload();_show('hello',false);return;}
 if(id==='welcome'){wlEnter();_show('welcome',false);wlPlay();wlPreload();return;}
 _show(id,push);};
function wlLeaveSplash(){if(current!=='splash')return;clearTimeout(wlT);wlPreload();status.classList.remove('light');wlFade('splash','hello',wlRM()?0:520);}
function wlLeaveHello(){if(current!=='hello')return;wlEnter();wlPreload();status.classList.add('light');wlFade('hello','welcome',wlRM()?0:520);wlPlay();}
$('#helloGo').addEventListener('click',wlLeaveHello);
views.splash.addEventListener('click',wlLeaveSplash);
function wlGo(){if(current!=='welcome')return;store.set('suhail.city',CITIES[WL.ci].id);WL.askAfter=true;applyCity();renderHome();
 status.classList.add('light');setTimeout(()=>status.classList.remove('light'),wlRM()?0:230);
 const h=views.home;h.querySelector('.scroll').scrollTop=0;
 const kids=[...h.querySelectorAll('.page>*'),...h.querySelectorAll('#homeBody>*')];kids.forEach((k,i)=>k.style.setProperty('--i',Math.min(i,9)));
 h.classList.add('home-in');
 wlFade('welcome','home',500,()=>{setTimeout(()=>h.classList.remove('home-in'),700);if(WL.askAfter){WL.askAfter=false;setTimeout(()=>{if(current!=='home')return;$('#sysAlert').classList.add('on');const b=$('#sysAlert .sa-b.strong');if(b)b.focus({preventScroll:true});},wlRM()?0:500);}});}
$('#wlGo').addEventListener('click',wlGo);
$$('[data-sheet="city"]').forEach(b=>b.addEventListener('click',()=>{WL.ctx=current==='welcome'?'welcome':'app';},true));
$('#cityList').addEventListener('click',e=>{const r=e.target.closest('[data-city]');if(r)wlPick(+r.dataset.city);});
$$('[data-loc]').forEach(b=>b.addEventListener('click',()=>{$('#sysAlert').classList.remove('on');state.who=null;
 if(b.dataset.loc==='deny'){setHome('noloc');toast('تكمل بلا أوقات وصول. حدّد حيّك متى ما بغيت');}else setHome('new');}));
/* drag the city sheet down to close */
{const sh=$('[data-sheetname="city"] .sheet');let y0=null;
 sh.addEventListener('pointerdown',e=>{if(e.target.closest('.rrow,[data-close]'))return;y0=e.clientY;sh.style.transition='none';sh.setPointerCapture(e.pointerId);});
 sh.addEventListener('pointermove',e=>{if(y0!==null)sh.style.transform='translateY('+Math.max(0,e.clientY-y0)+'px)';});
 const end=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;sh.style.transition='';sh.style.transform='';if(d>80)closeSheets();};
 sh.addEventListener('pointerup',end);sh.addEventListener('pointercancel',end);}
/* demo controls beside the phone */
$$('[data-wl-demo]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.wlDemo;
 if(k==='first'){store.del('suhail.city');WL.long=false;wlRows();show('splash');}
 if(k==='back'){const id=store.get('suhail.city')||'jeddah';WL.ci=Math.max(0,CITIES.findIndex(c=>c.id===id));applyCity();renderHome();show('home',false);toast('رجعت لـ '+CITIES[WL.ci].n);}
 if(k==='long'){WL.long=!WL.long;b.setAttribute('aria-pressed',String(WL.long));wlRows();applyCity();}}));
wlRows();applyCity();
if(location.search.includes('solo'))document.documentElement.classList.add('solo');
if(location.search.includes('open=city'))setTimeout(()=>{if(current==='welcome'){WL.ctx='welcome';openSheet('city')}},2600);
/* press feedback for the glass pills (touch + keyboard) */
$$('.w2-btn').forEach(b=>{const on=()=>b.classList.add('pressed'),off=()=>b.classList.remove('pressed');b.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel','blur'].forEach(e=>b.addEventListener(e,off));});
window.__wlTest={pick:i=>{WL.ctx='welcome';wlPick(i)},layers:()=>$$('#wlStack .w2-ph').length,ci:()=>WL.ci};
