/* ===== v23: welcome flow ===== */
const wlRM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const CITIES=[
 {id:'riyadh',n:'الرياض',img:'img/W-RUH.webp',alt:'برج الفيصلية في الرياض',pos:'50% 40%',hood:'العليا'},
 {id:'jeddah',n:'جدة',img:'img/W-JED.webp',alt:'رواشين البلد في جدة',pos:'50% 50%',hood:'الحمراء'},
 {id:'makkah',n:'مكة',img:'img/W-MAK.webp',alt:'قمة برج الساعة في مكة',pos:'50% 30%',hood:'العزيزية'}];
const WL={ci:0,picked:false,seq:0,ctx:'welcome',askAfter:false,long:false};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const cname=i=>WL.long&&i===0?'المدينة المنورة وضواحيها الشمالية':CITIES[i].n;
function wlPreload(){CITIES.forEach(c=>{if(c._p)return;const im=new Image();im.src=c.img;c._p=im;if(im.decode)im.decode().catch(()=>{});});}
function wlRows(){$('#cityList').innerHTML=CITIES.map((c,i)=>'<button class="rrow'+(i===WL.ci?' on':'')+'" role="radio" aria-checked="'+(i===WL.ci)+'" data-city="'+i+'"><img class="cth" src="'+c.img+'" alt=""><span style="flex:1;font-weight:500;min-width:0">'+esc(cname(i))+'</span><span class="check"></span></button>').join('');}
function applyCity(){const n=cname(WL.ci);
 $$('.wl-cn').forEach(e=>e.textContent=n);$('#chipName').textContent=n;
 const g=$('#greet');if(g&&state.who!=='local')g.innerHTML='أهلاً، <span class="sw">نورت '+esc(n)+'</span>';
 const w=document.createTreeWalker($('[data-view=home]'),NodeFilter.SHOW_TEXT);let x;while(x=w.nextNode()){if(x.nodeValue.includes('مكة'))x.nodeValue=x.nodeValue.replace(/مكة/g,CITIES[WL.ci].n);}
 state.origin=CITIES[WL.ci].hood;const ol=$('#originLbl');if(ol)ol.textContent=state.origin;const wr=$('#whoRow');if(wr)wr.textContent=(state.who==='local'?'من أهلها':'زائر')+' · '+state.origin;
 const pc=$('#pfCity');if(pc)pc.textContent=n;
 $$('#cityList .rrow').forEach(r=>{const on=+r.dataset.city===WL.ci;r.classList.toggle('on',on);r.setAttribute('aria-checked',on)});}
const _rh=renderHome;renderHome=function(){_rh();applyCity();};
const _sw=setWho;setWho=function(w){_sw(w);applyCity();};
function wlEnter(){WL.seq++;WL.ci=0;WL.picked=false;const c=CITIES[0],st=$('#wlStack');
 st.innerHTML='';const im=new Image();im.className='wl-ph cur';im.alt=c.alt;im.style.objectPosition=c.pos;im.src=c.img;st.appendChild(im);
 $('#wlPrev').classList.remove('gone');views.welcome.classList.remove('wl-play');applyCity();}
function wlPlay(fly){const v=views.welcome;v.classList.remove('wl-play','wl-landed','wl-pop');if(!fly)v.classList.add('wl-pop');void v.offsetWidth;v.classList.add('wl-play');
 if(!fly)setTimeout(()=>{if(current==='welcome')v.classList.add('wl-landed')},900);
 wlAskLoop();}
const ASKS=['قهوة هادية للمذاكرة؟','عشا يناسب العايلة قريب منك؟','وش الفعاليات الليلة؟'];let wlAT;
function wlAskLoop(){clearInterval(wlAT);const t=$('#wlAskT');t.textContent=ASKS[0];t.classList.remove('out');if(wlRM())return;let i=0;
 setTimeout(()=>{wlAT=setInterval(()=>{if(current!=='welcome'){clearInterval(wlAT);return}t.classList.add('out');setTimeout(()=>{i=(i+1)%ASKS.length;t.textContent=ASKS[i];t.classList.remove('out')},300)},2800)},2200);}
/* the splash star flies to its place beside "أنا سهيل" (shared element) */
function wlFlyStar(){const src=document.querySelector('#spForm .f-star'),tgt=$('#wlStar');if(!src||!tgt)return;
 const sc=$('#screen').getBoundingClientRect(),a=src.getBoundingClientRect(),b=tgt.getBoundingClientRect();
 const f=document.createElement('img');f.src=tgt.src;f.alt='';f.className='travel';Object.assign(f.style,{left:(a.left-sc.left)+'px',top:(a.top-sc.top)+'px',width:a.width+'px',height:a.height+'px',zIndex:60});$('#screen').appendChild(f);src.style.visibility='hidden';
 const dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2),k=b.width/a.width;
 f.animate([{transform:'none'},{transform:'translate('+dx*.5+'px,'+(dy*.5-50)+'px) scale('+(k+(1-k)*.45)+') rotate(-10deg)',offset:.55},{transform:'translate('+dx+'px,'+dy+'px) scale('+k+')'}],{duration:950,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).onfinish=()=>{views.welcome.classList.add('wl-landed');f.remove();};}
function wlSwap(i,my){const c=CITIES[i],st=$('#wlStack');const old=st.querySelector('.wl-ph.cur');
 const nu=new Image();nu.className='wl-ph';nu.alt=c.alt;nu.style.objectPosition=c.pos;nu.style.opacity=0;nu.src=c.img;
 const ok=()=>{if(my!==WL.seq)return;st.appendChild(nu);nu.classList.add('cur');if(old)old.classList.remove('cur');void nu.offsetWidth;nu.style.opacity=1;
  setTimeout(()=>{if(my!==WL.seq)return;st.querySelectorAll('.wl-ph:not(.cur)').forEach(e=>e.remove())},wlRM()?0:520);};
 const bad=()=>{if(my!==WL.seq)return;if(old){old.classList.remove('cur');old.style.opacity=0;}};/* failed image: neutral warm ground, never a wrong photo */
 if(nu.decode)nu.decode().then(ok,bad);else{nu.onload=ok;nu.onerror=bad;}}
function wlPick(i){const my=++WL.seq;WL.ci=i;applyCity();
 if(WL.ctx==='welcome'){WL.picked=true;$('#wlPrev').classList.add('gone');wlSwap(i,my);}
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
 if(id==='splash'){const sf=document.querySelector('#spForm .f-star');if(sf)sf.style.visibility='';wlEnter();_show('splash',false);wlT=setTimeout(wlLeaveSplash,wlRM()?300:1700);return;}
 if(id==='welcome'){wlEnter();_show('welcome',false);wlPlay();wlPreload();return;}
 _show(id,push);};
function wlLeaveSplash(){if(current!=='splash')return;clearTimeout(wlT);status.classList.add('light');wlFade('splash','welcome',450);if(wlRM()){wlPlay();wlPreload();return;}wlPlay(true);wlFlyStar();wlPreload();}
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
