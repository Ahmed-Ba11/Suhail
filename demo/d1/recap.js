/* D4-B ملخص رحلتك: its own luminous grey studio. One persistent layer of Suhail stars (one per confirmed visit) re-forms from scene to scene.
   Manual pace, no autoplay. The constellation is a composition, not a map. */
{
const K=window.__kh,AR=window.__r.AR;
const el=document.createElement('div');el.className='rc';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','ملخص رحلتك');
$('#screen').appendChild(el);
let T=null,SC=[],I=0,FROM=null,PICK=-1,W=390,H=700;
const nm=k=>AGP[k].n;
const hash=i=>{const x=Math.sin(i*91.7+13.3)*43758.5453;return x-Math.floor(x);};
const liked=t=>{const m=new Map();t.visits.forEach(v=>{if(v.mood==='liked'||v.again)m.set(v.id,Object.assign({},m.get(v.id),{id:v.id,again:v.again||(m.get(v.id)||{}).again}));});return[...m.values()];};
const ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع'];

/* ---------- scenes: only those the data can fill ---------- */
function scenes(t){const s=[],city=K.CK[t.city],res=state.who==='local';
  s.push({k:'open',h:'<div class="rc-photo"><img src="img/hero-'+t.city+'.jpg" alt=""></div><div class="rc-txt"><p class="rc-kick">'+(res?'ملخص طلعاتك':'ملخص رحلتك')+'</p><h2 class="rc-city sw">'+city+'</h2><p class="rc-sub">'+t.period+'</p></div>'});
  s.push({k:'count',h:'<div class="rc-txt low"><p class="rc-num sw">'+AR(t.visits.length)+'</p><h2 class="rc-title sw">'+(t.visits.length===1?'زيارة وحدة':t.visits.length===2?'زيارتين':t.visits.length<11?'زيارات':'زيارة')+'</h2><p class="rc-sub">'+K.nPlaces(t.places)+' في '+K.nDays(t.days.length)+'. المس أي نجمة تشوف مكانها.</p></div>'});
  t.days.forEach((d,i)=>{const shown=d.visits.slice(0,4);
    s.push({k:'day',day:i,h:'<div class="rc-txt top"><p class="rc-kick">'+K.date(d.at,{weekday:'long',day:'numeric',month:'long'})+'</p><h2 class="rc-title sw">'+(t.days.length===1?'يومك':'اليوم '+(ORD[i]||AR(i+1)))+'</h2></div>'+
      '<div class="rc-shots n'+shown.length+'">'+d.visits.map((v,j)=>'<figure style="--d:'+(j*90)+'ms"><img src="'+K.img(v.id)+'" alt=""><figcaption><b class="sw">'+esc(nm(v.id))+'</b><span>'+[v.mood?K.MOOD[v.mood]:'',typeof v.spend==='number'&&v.spend?AR(v.spend)+' ر.س':''].filter(Boolean).join(' · ')+'</span></figcaption></figure>').join('')+'</div>'});});
  if(t.spend){const by={};t.visits.forEach(v=>{if(v.spend){const c=X[v.id].cat;by[c]=(by[c]||0)+v.spend;}});
    const L={cafe:['قهوة وحلا','#C9912F'],restaurant:['مطاعم','#1D1F42'],event:['فعاليات','#7C7A9E'],tourism:['معالم','#8C9A8A']},parts=Object.entries(by).sort((a,b)=>b[1]-a[1]),rec=t.visits.filter(v=>typeof v.spend==='number').length;
    s.push({k:'spend',h:'<div class="rc-txt mid"><p class="rc-kick">اللي سجلته في الأماكن</p><p class="rc-num sw">'+AR(t.spend)+'<small> ر.س</small></p><div class="rc-bar" aria-hidden="true">'+parts.map(([c,v])=>'<i style="flex:'+v+';background:'+L[c][1]+'"></i>').join('')+'</div><ul class="rc-leg">'+parts.map(([c,v])=>'<li><i style="background:'+L[c][1]+'"></i>'+L[c][0]+'<b>'+AR(v)+' ر.س</b></li>').join('')+'</ul><p class="rc-sub">من '+K.nVisits(rec)+' سجلت مبلغها. ما نحسب الطيران ولا السكن.</p></div>'});}
  const lk=liked(t);
  if(lk.length)s.push({k:'liked',h:'<div class="rc-txt top"><p class="rc-kick">من رأيك أنت</p><h2 class="rc-title sw">أعجبتك</h2></div><div class="rc-fan n'+Math.min(lk.length,4)+'">'+lk.slice(0,4).map((p,i)=>'<figure style="--d:'+(i*110)+'ms"><img src="'+K.img(p.id)+'" alt=""><figcaption><b class="sw">'+esc(nm(p.id))+'</b>'+(p.again?'<span>تزوره من جديد</span>':'')+'</figcaption></figure>').join('')+'</div>'+(lk.length>4?'<p class="rc-more">'+(lk.length===5?'ومكان ثاني':'و'+K.nPlaces(lk.length-4)+' غيرها')+'</p>':'')});
  s.push({k:'end',h:'<div class="rc-txt low"><h2 class="rc-title sw">'+(res?'طلعاتك محفوظة في خطاك.':'انتهت الرحلة، وبقيت خطاك.')+'</h2><p class="rc-sub">'+K.CN[t.city]+' · '+K.nVisits(t.visits.length)+' · '+t.period+'</p><div class="rc-acts"><button type="button" class="kh-b main" data-rc="guide">دلّ غيرك</button><button type="button" class="kh-b" data-rc="again">أعد المشاهدة</button></div></div>'});
  return s;}

/* ---------- where every star sits in a scene: x,y = fraction of the stage, s = size, z = depth ---------- */
const spiral=(i,n,cx,cy,rx,ry)=>{const a=i*2.39996+.6,r=Math.sqrt((i+.6)/n);return{x:cx+Math.cos(a)*r*rx+(hash(i)-.5)*.05,y:cy+Math.sin(a)*r*ry+(hash(i+7)-.5)*.04};};
function layout(sc,i,n){const v=T.visits[i];
  if(sc.k==='open')return i===0?{x:.5,y:.53,s:104,z:60,o:1}:Object.assign(spiral(i,n,.5,.53,.52,.17),{s:14+hash(i)*14,z:-160,o:.55});
  if(sc.k==='count')return Object.assign(spiral(i,n,.5,.33,.38,.2),{s:i%3===0?72:i%3===1?54:42,z:(hash(i+3)-.5)*190,o:1});
  if(sc.k==='day'){const mine=T.days[sc.day].visits.indexOf(v),m=T.days[sc.day].visits.length;
    return mine>=0?{x:.12+mine*.1,y:.235,s:30,z:30,o:1}:{x:.04+hash(i)*.2,y:.09+hash(i+2)*.05,s:11,z:-120,o:.3};}
  if(sc.k==='spend')return{x:.08+(i/Math.max(1,n-1))*.84,y:.14+Math.sin(i*1.3)*.035,s:typeof v.spend==='number'&&v.spend?34:18,z:0,o:typeof v.spend==='number'&&v.spend?1:.35};
  if(sc.k==='liked')return v.mood==='liked'||v.again?{x:.1+hash(i)*.3,y:.1+hash(i+5)*.12,s:30,z:20,o:1}:{x:.05+hash(i)*.2,y:.12,s:10,z:-150,o:.25};
  return Object.assign(shape(i,n),{s:i===n-1?62:i%2?34:46,z:(hash(i)-.5)*90,o:1});}
/* the closing constellation: an open, rising path (never a ring) */
function shape(i,n){const f=n===1?.5:i/(n-1);return{x:.84-f*.68+(hash(i+11)-.5)*.05,y:.52-f*.34+(i%2?-.045:.045)};}

/* ---------- render ---------- */
function lines(){const n=T.visits.length,p=el.querySelector('.rc-lines path');if(p)p.setAttribute('d',T.visits.map((v,i)=>{const s=shape(i,n);return(i?'L':'M')+(s.x*W).toFixed(1)+' '+(s.y*H).toFixed(1);}).join(''));}
function build(){const n=T.visits.length;
  el.innerHTML='<div class="rc-bg" aria-hidden="true"><i></i><i></i><i></i></div>'+
    '<svg class="rc-lines" aria-hidden="true"><path pathLength="1"/></svg>'+
    '<div class="rc-stage">'+SC.map(s=>'<section class="rc-scene" data-k="'+s.k+'" aria-hidden="true">'+s.h+'</section>').join('')+'</div>'+
    '<div class="rc-stars">'+T.visits.map((v,i)=>'<button type="button" class="rc-star" data-star="'+i+'" style="--d:'+(i*45)+'ms" aria-label="زيارة '+esc(nm(v.id))+'، '+K.date(v.at)+'"><span><img src="img/suhail-star-clean.webp" alt="" draggable="false"></span></button>').join('')+'<div class="rc-pick" aria-live="polite"></div></div>'+
    '<header class="rc-top"><div class="rc-prog" aria-hidden="true">'+SC.map(()=>'<i></i>').join('')+'</div><button type="button" class="rc-g" data-rc="close" aria-label="إغلاق الملخص">'+icon('close','s16')+'</button></header>'+
    '<nav class="rc-nav" aria-label="التنقل في الملخص"><button type="button" class="rc-g" data-rc="prev" aria-label="المشهد السابق">'+icon('back','s20')+'</button><span class="rc-count" aria-live="polite"></span><button type="button" class="rc-g next" data-rc="next" aria-label="المشهد التالي">'+icon('back','s20')+'</button></nav>';}
function place(){const sc=SC[I],n=T.visits.length;
  el.querySelectorAll('.rc-star').forEach((b,i)=>{const p=layout(sc,i,n);b.style.transform='translate3d('+(p.x*W-36)+'px,'+(p.y*H-36)+'px,'+p.z+'px) scale('+(p.s/72)+')';b.style.opacity=p.o;
    const live=(sc.k==='count'||sc.k==='end');b.disabled=!live;b.tabIndex=live?0:-1;b.setAttribute('aria-hidden',String(!live));b.classList.toggle('on',PICK===i&&live);});}
function go(i){I=Math.max(0,Math.min(SC.length-1,i));PICK=-1;
  el.dataset.k=SC[I].k;el.dataset.last=I===SC.length-1?'1':'0';
  el.querySelectorAll('.rc-scene').forEach((s,j)=>{s.classList.toggle('on',j===I);s.classList.toggle('past',j<I);s.setAttribute('aria-hidden',String(j!==I));j===I?s.removeAttribute('inert'):s.setAttribute('inert','');});
  el.querySelectorAll('.rc-prog i').forEach((d,j)=>d.classList.toggle('on',j<=I));
  el.querySelector('[data-rc=prev]').disabled=I===0;el.querySelector('[data-rc=next]').disabled=I===SC.length-1;
  el.querySelector('.rc-count').textContent=AR(I+1)+' من '+AR(SC.length);el.querySelector('.rc-pick').innerHTML='';place();}
function pick(i){PICK=PICK===i?-1:i;const box=el.querySelector('.rc-pick'),v=T.visits[i];place();
  box.innerHTML=PICK<0?'':'<div class="rc-chip"><img src="'+K.img(v.id)+'" alt=""><span><b class="sw">'+esc(nm(v.id))+'</b><small>'+K.date(v.at,{weekday:'long',day:'numeric',month:'long'})+'</small></span></div>';}
function open(t,from){if(!t)return;T=t;SC=scenes(t);FROM=from;build();el.hidden=false;
  const r=el.getBoundingClientRect();W=r.width;H=r.height;lines();
  I=0;PICK=-1;el.classList.add('pre');
  /* stars start from the centre, then take their places */
  el.querySelectorAll('.rc-star').forEach(b=>{b.style.transform='translate3d('+(W/2-36)+'px,'+(H*.5-36)+'px,-300px) scale(.1)';b.style.opacity=0;});
  void el.offsetWidth;el.classList.remove('pre');el.classList.add('on');go(0);
  [...$('#screen').children].forEach(c=>{if(c!==el&&!c.hasAttribute('inert')){c.setAttribute('inert','');c.dataset.rcInert='1';}});
  el.querySelector('[data-rc=next]').focus({preventScroll:true});}
function close(){if(!el.classList.contains('on'))return;el.classList.remove('on');el.hidden=true;el.innerHTML='';
  $$('[data-rc-inert]').forEach(c=>{c.removeAttribute('inert');delete c.dataset.rcInert;});
  const f=FROM&&FROM.isConnected&&FROM;f&&f.focus({preventScroll:true});}
el.addEventListener('click',e=>{const s=e.target.closest('[data-star]');if(s)return pick(+s.dataset.star);
  const b=e.target.closest('[data-rc]');if(!b)return;e.stopPropagation();const a=b.dataset.rc;
  if(a==='next')go(I+1);else if(a==='prev')go(I-1);else if(a==='close')close();else if(a==='again')go(0);else if(a==='guide'){const t=T;close();window.__guide.open(t,FROM);}});
/* swipe (the buttons stay the primary way); RTL: dragging towards the right moves forward */
let sx=null,sy=0;
el.addEventListener('pointerdown',e=>{if(e.target.closest('button,.rc-shots'))return;sx=e.clientX;sy=e.clientY;});
el.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4)go(I+(dx>0?1:-1));});
el.addEventListener('pointercancel',()=>{sx=null;});
/* a little depth on the constellation under the finger */
let raf=0;el.addEventListener('pointermove',e=>{if(raf||matchMedia('(prefers-reduced-motion: reduce)').matches)return;raf=requestAnimationFrame(()=>{raf=0;const st=el.querySelector('.rc-stars');if(st)st.style.perspectiveOrigin=(50-(e.clientX/innerWidth-.5)*40)+'% '+(36-(e.clientY/innerHeight-.5)*30)+'%';});});
document.addEventListener('keydown',e=>{if(!el.classList.contains('on'))return;if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();close();}else if(e.key==='ArrowLeft')go(I+1);else if(e.key==='ArrowRight')go(I-1);},true);
window.addEventListener('resize',()=>{if(el.classList.contains('on')){const r=el.getBoundingClientRect();W=r.width;H=r.height;lines();place();}});
window.__recap={open,close,go};
}
