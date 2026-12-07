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

/* whole words only: letters are never split, so joining and kashida stay intact */
const words=t=>t.split(' ').map((w,i)=>'<span class="rc-w" style="--w:'+i+'">'+w+'</span>').join(' ');
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- scenes: only those the data can fill ---------- */
function scenes(t){const s=[],city=K.CK[t.city],res=state.who==='local';
  s.push({k:'open',h:'<div class="rc-photo"><img src="img/hero-'+t.city+'.jpg" alt=""></div><div class="rc-txt"><p class="rc-kick">'+(res?'ملخص طلعاتك':'ملخص رحلتك')+'</p><h2 class="rc-city sw">'+city+'</h2><p class="rc-sub">'+t.period+'</p></div>'});
  s.push({k:'count',h:'<div class="rc-txt low"><p class="rc-kick">'+(res?'أيام طلعاتك وزياراتك':'أيامك وزياراتك')+'</p><p class="rc-num sw">'+AR(t.visits.length)+'</p><h2 class="rc-title sw">'+(t.visits.length===1?'زيارة وحدة':t.visits.length===2?'زيارتين':t.visits.length<11?'زيارات':'زيارة')+'</h2><p class="rc-sub">'+K.nPlaces(t.places)+' في '+K.nDays(t.days.length)+'. المس أي نجمة تشوف مكانها.</p></div>'});
  t.days.forEach((d,i)=>{const shown=d.visits.slice(0,4);
    s.push({k:'day',day:i,h:'<div class="rc-txt top"><p class="rc-kick">يوم بيوم · '+K.date(d.at,{weekday:'long',day:'numeric',month:'long'})+'</p><h2 class="rc-title sw">'+(t.days.length===1?'يومك':'اليوم '+(ORD[i]||AR(i+1)))+'</h2></div>'+
      '<div class="rc-shots n'+shown.length+'">'+d.visits.map((v,j)=>'<figure style="--d:'+(j*90)+'ms"><img src="'+K.img(v.id)+'" alt=""><figcaption><b class="sw">'+esc(nm(v.id))+'</b><span>'+[v.mood?K.MOOD[v.mood]:'',typeof v.spend==='number'&&v.spend?AR(v.spend)+' ر.س':''].filter(Boolean).join(' · ')+'</span></figcaption></figure>').join('')+'</div>'});});
  if(t.spend){const by={};t.visits.forEach(v=>{if(v.spend){const c=X[v.id].cat;by[c]=(by[c]||0)+v.spend;}});
    const L={cafe:['قهوة وحلا','#C9912F'],restaurant:['مطاعم','#1D1F42'],event:['فعاليات','#7C7A9E'],tourism:['معالم','#8C9A8A']},parts=Object.entries(by).sort((a,b)=>b[1]-a[1]),rec=t.visits.filter(v=>typeof v.spend==='number').length;
    s.push({k:'spend',h:'<div class="rc-txt mid"><p class="rc-kick">مصروفك · اللي سجلته في الأماكن</p><p class="rc-num sw">'+AR(t.spend)+'<small> ر.س</small></p><div class="rc-bar" aria-hidden="true">'+parts.map(([c,v])=>'<i style="flex:'+v+';background:'+L[c][1]+'"></i>').join('')+'</div><ul class="rc-leg">'+parts.map(([c,v])=>'<li><i style="background:'+L[c][1]+'"></i>'+L[c][0]+'<b>'+AR(v)+' ر.س</b></li>').join('')+'</ul><p class="rc-sub">من '+K.nVisits(rec)+' سجلت مبلغها. ما نحسب الطيران ولا السكن.</p></div>'});}
  const lk=liked(t);
  if(lk.length)s.push({k:'liked',h:'<div class="rc-txt top"><p class="rc-kick">المفضلة · من رأيك أنت</p><h2 class="rc-title sw">أعجبتك</h2></div><div class="rc-fan n'+Math.min(lk.length,4)+'">'+lk.slice(0,4).map((p,i)=>'<figure style="--d:'+(i*110)+'ms"><img src="'+K.img(p.id)+'" alt=""><figcaption><b class="sw">'+esc(nm(p.id))+'</b>'+(p.again?'<span>تزوره من جديد</span>':'')+'</figcaption></figure>').join('')+'</div>'+(lk.length>4?'<p class="rc-more">'+(lk.length===5?'ومكان ثاني':'و'+K.nPlaces(lk.length-4)+' غيرها')+'</p>':'')});
  s.push({k:'end',h:'<div class="rc-txt low"><p class="rc-kick">'+(res?'كوكبة طلعاتك':'كوكبة رحلتك')+' · نجمة لكل زيارة</p><h2 class="rc-title sw">'+words(res?'طلعاتك محفوظة في خطاك.':'انتهت الرحلة، وبقيت خطاك.')+'</h2><p class="rc-sub">'+K.CN[t.city]+' · '+K.nVisits(t.visits.length)+' · '+t.period+'</p><div class="rc-acts"><button type="button" class="kh-b main" data-rc="guide">دلّ غيرك</button><button type="button" class="kh-b" data-rc="again">أعد المشاهدة</button></div><p class="rc-hint">«دلّ غيرك»: دليل من تجربتك ترسله لأصحابك.</p></div>'});
  return s;}

/* ---------- where every star sits in a scene: x,y = fraction of the stage, s = size, z = depth ---------- */
const spiral=(i,n,cx,cy,rx,ry)=>{const a=i*2.39996+.6,r=Math.sqrt((i+.6)/n);return{x:cx+Math.cos(a)*r*rx+(hash(i)-.5)*.05,y:cy+Math.sin(a)*r*ry+(hash(i+7)-.5)*.04};};
function layout(sc,i,n){const v=T.visits[i];
  if(sc.k==='open'){if(i===0)return{x:.5,y:G.open.cy/H,s:G.open.hero,z:0,o:1};const m=n-1,half=Math.ceil(m/2),f=i<=half?(i-.5)/half*.36:.64+(i-half-.5)/Math.max(1,m-half)*.36,q=wave(f);return{x:q.x/W,y:q.y/H,s:16+hash(i)*10,z:0,o:.95};}
  if(sc.k==='count')return Object.assign(spiral(i,n,.5,.33,.38,.2),{s:i%3===0?72:i%3===1?54:42,z:(hash(i+3)-.5)*190,o:1});
  if(sc.k==='day'){const mine=T.days[sc.day].visits.indexOf(v),m=T.days[sc.day].visits.length;
    return mine>=0?{x:.12+mine*.1,y:.235,s:30,z:30,o:1}:{x:.04+hash(i)*.2,y:.09+hash(i+2)*.05,s:11,z:-120,o:.3};}
  if(sc.k==='spend')return{x:.08+(i/Math.max(1,n-1))*.84,y:.14+Math.sin(i*1.3)*.035,s:typeof v.spend==='number'&&v.spend?34:18,z:0,o:typeof v.spend==='number'&&v.spend?1:.35};
  if(sc.k==='liked')return v.mood==='liked'||v.again?{x:.1+hash(i)*.3,y:.1+hash(i+5)*.12,s:30,z:20,o:1}:{x:.05+hash(i)*.2,y:.12,s:10,z:-150,o:.25};
  const q=arm(n===1?.5:i/(n-1));return{x:q.x/W,y:q.y/H,s:G.end.s*(i===n-1?1.35:i%2?.8:1),z:0,o:1};}

/* ---------- the two light paths ---------- */
let G={open:{cy:350,amp:30,hero:96},end:{cx:195,cy:260,rx:150,ry:150,s:32,heart:104}};
/* measured from the real text, so no star or line ever lands on words or on the photo */
function measure(){const q=s=>el.querySelector(s),ot=q('[data-k=open] .rc-txt'),ph=q('.rc-photo'),et=q('[data-k=end] .rc-txt');
  const a=ot.offsetTop+ot.offsetHeight,b=ph.offsetTop,gap=b-a;G.open={cy:a+gap/2,amp:Math.max(8,Math.min(46,gap/2-30)),hero:Math.max(52,Math.min(104,gap*.62))};
  const top=70,bot=et.offsetTop-10,ry=Math.max(60,(bot-top)/2-22);G.end={cx:W/2,cy:(top+bot)/2,rx:W/2-40,ry,s:Math.max(20,Math.min(34,ry*.22))*(T.visits.length>12?.75:1),heart:Math.max(46,Math.min(108,ry*.68))};}
/* opening: one calm wave through the hero star, drawn right to left */
function wave(f){return{x:W*(.93-.86*f),y:G.open.cy+Math.sin(f*Math.PI*2)*G.open.amp};}
/* finale: an open arm that rises around the heart (never a closed ring) */
function arm(f){const a=Math.PI*(.12+1.6*f),r=.5+.5*f;return{x:G.end.cx+Math.cos(a)*G.end.rx*r,y:G.end.cy+Math.sin(a)*G.end.ry*r};}
/* a smooth curve through the stars themselves (Catmull-Rom) */
function spline(pts){const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
  for(let j=0;j<22;j++){const t=j/22,t2=t*t,t3=t2*t,c=k=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t3);out.push({x:c('x'),y:c('y')});}}
  out.push(pts[pts.length-1]);return out;}
let CV=null,CX=null,PATH=[],anim=0,done=0,INK=null;
/* only the new stretch of the path is stroked each frame, so the cost stays flat as it grows */
function paint(prog){const to=Math.round(prog*(PATH.length-1));if(to<=done)return;
  const piece=new Path2D();piece.moveTo(PATH[done].x,PATH[done].y);for(let i=done+1;i<=to;i++)piece.lineTo(PATH[i].x,PATH[i].y);done=to;
  CX.lineCap='butt';CX.lineJoin='round';for(const [w,c] of [[12,INK[0]],[5,INK[1]],[1.5,INK[2]]]){CX.lineWidth=w;CX.strokeStyle=c;CX.stroke(piece);}}
function reset(){done=0;CX.clearRect(0,0,W,H);if(PATH.length<2)return;const a=PATH[0],z=PATH[PATH.length-1],soft=SC[I].k==='open';
  /* the opening wave melts away at both ends; the finale arm ends under its stars */
  const g=cs=>{const x=CX.createLinearGradient(a.x,soft?0:a.y,z.x,soft?0:z.y);cs.forEach((c,i)=>x.addColorStop([0,.14,.5,.86,1][i],'rgba('+c+')'));return x;};
  const e=soft?0:1;INK=[g(['255,255,255,'+.34*e,'255,255,255,.34','255,255,255,.34','255,255,255,.34','255,255,255,'+.34*e]),g(['235,176,70,'+.2*e,'235,176,70,.22','235,176,70,.22','235,176,70,.22','235,176,70,'+.2*e]),g(['43,46,92,'+.34*e,'120,100,80,.55','190,137,48,.82','120,100,80,.55','43,46,92,'+.42*e])];}
/* the travelling light is its own small layer, moved by the compositor */
let PULSES=[];
function pulse(wait,dur){const keys=PATH.filter((q,i)=>i%4===0||i===PATH.length-1).map((q,i,a)=>({transform:'translate3d('+q.x.toFixed(1)+'px,'+q.y.toFixed(1)+'px,0)',opacity:i===0||i===a.length-1?0:1}));
  const dots=[...el.querySelectorAll('.rc-pulse')];
  PULSES=[dots[0].animate(keys,{duration:dur,delay:wait,easing:'ease-in-out'})];
  if(SC[I].k==='end')dots.forEach((e,i)=>PULSES.push(e.animate(keys,{duration:1500,delay:3000+i*70,iterations:2,easing:'ease-in-out'})));}
const ease=t=>t<0?0:t>1?1:t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
/* one run per visit to a scene, then it rests: draw, then (finale) two pulses of light */
function light(k){cancelAnimationFrame(anim);PULSES.forEach(a=>a.cancel());PULSES=[];if(!CX)return;
  const n=T.visits.length;
  PATH=k==='open'?Array.from({length:90},(_,i)=>wave(i/89)):k==='end'?spline(n>1?T.visits.map((v,i)=>arm(i/(n-1))):[arm(0),arm(.5),arm(1)]):[];
  if(k!=='open'&&k!=='end')return;
  reset();if(still())return paint(1);
  const [wait,dur]=k==='open'?[350,1300]:[450,2300];let t0=0;pulse(wait,dur);
  const tick=now=>{t0=t0||now;const p=ease((now-t0-wait)/dur);paint(p);if(p<1)anim=requestAnimationFrame(tick);};
  anim=requestAnimationFrame(tick);}

function size(){const d=Math.min(2,devicePixelRatio||1);CV.width=W*d;CV.height=H*d;CX=CV.getContext('2d');CX.setTransform(d,0,0,d,0,0);measure();
  const h=el.querySelector('.rc-heart');h.style.width=h.style.height=G.end.heart+'px';h.style.left=(G.end.cx-G.end.heart/2)+'px';h.style.top=(G.end.cy-G.end.heart/2)+'px';}
function build(){const n=T.visits.length;
  el.innerHTML='<div class="rc-bg" aria-hidden="true"><i></i><i></i><i></i></div>'+
    '<div class="rc-dust" aria-hidden="true">'+Array.from({length:16},(_,i)=>'<i style="left:'+(hash(i+21)*96+2).toFixed(1)+'%;top:'+(hash(i+41)*56+8).toFixed(1)+'%;--z:'+(.35+hash(i+61)*.65).toFixed(2)+'"></i>').join('')+'</div><canvas class="rc-lines" aria-hidden="true"></canvas>'+
    '<div class="rc-stage">'+SC.map(s=>'<section class="rc-scene" data-k="'+s.k+'" aria-hidden="true">'+s.h+'</section>').join('')+'</div>'+
    '<div class="rc-stars">'+'<i class="rc-pulse" aria-hidden="true"></i>'.repeat(3)+'<div class="rc-heart" aria-hidden="true"><img src="img/suhail-star-clean.webp" alt="" draggable="false"></div>'+T.visits.map((v,i)=>'<button type="button" class="rc-star" data-star="'+i+'" style="--d:'+(i*45)+'ms;--l:'+Math.round(450+(n>1?i/(n-1):.5)*2300)+'ms" aria-label="زيارة '+esc(nm(v.id))+'، '+K.date(v.at)+'"><span><img src="img/suhail-star-clean.webp" alt="" draggable="false"></span></button>').join('')+'<div class="rc-pick" aria-live="polite"></div></div>'+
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
  el.querySelector('.rc-count').textContent=AR(I+1)+' من '+AR(SC.length);el.querySelector('.rc-pick').innerHTML='';place();light(SC[I].k);}
function pick(i){PICK=PICK===i?-1:i;const box=el.querySelector('.rc-pick'),v=T.visits[i];place();
  box.innerHTML=PICK<0?'':'<div class="rc-chip"><img src="'+K.img(v.id)+'" alt=""><span><b class="sw">'+esc(nm(v.id))+'</b><small>'+K.date(v.at,{weekday:'long',day:'numeric',month:'long'})+'</small></span></div>';}
function open(t,from){if(!t)return;T=t;SC=scenes(t);FROM=from;build();el.hidden=false;
  const r=el.getBoundingClientRect();W=r.width;H=r.height;CV=el.querySelector('.rc-lines');size();
  I=0;PICK=-1;el.classList.add('pre');
  /* stars start from the centre, then take their places */
  el.querySelectorAll('.rc-star').forEach(b=>{b.style.transform='translate3d('+(W/2-36)+'px,'+(H*.5-36)+'px,-300px) scale(.1)';b.style.opacity=0;});
  void el.offsetWidth;el.classList.remove('pre');el.classList.add('on');go(0);
  [...$('#screen').children].forEach(c=>{if(c!==el&&!c.hasAttribute('inert')){c.setAttribute('inert','');c.dataset.rcInert='1';}});
  el.querySelector('[data-rc=next]').focus({preventScroll:true});}
function close(){if(!el.classList.contains('on'))return;cancelAnimationFrame(anim);CX=null;el.classList.remove('on');el.hidden=true;el.innerHTML='';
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
window.addEventListener('resize',()=>{if(el.classList.contains('on')){const r=el.getBoundingClientRect();W=r.width;H=r.height;size();place();light(SC[I].k);}});
window.__recap={open,close,go};
}
