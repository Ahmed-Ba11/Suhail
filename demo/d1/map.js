/* N03: interactive map. One transformed world layer (streets) + a pin overlay positioned per frame, so markers keep a constant, readable size at every zoom.
   Pointer events only (drag, pinch, wheel, double-tap), rAF-batched. No GPS, no external tiles. Honest label «خريطة تجريبية» stays in the markup. */
{
const W=1600,H=2000,MINS=.5,MAXS=2.4,TAP=8;
const POS=[[0,0],[170,-120],[-170,-110],[-150,130],[160,150],[10,-250]];
const root=document.querySelector('[data-view=map] .map'),mr=document.getElementById('mapRail');
const AR2=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const rm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const st={s:1,tx:0,ty:0,vw:0,vh:0};
let route=false,samples=[],items=[],sel=-1,anim=0,raf=0,suppress=false,pendingFit=true,railLock=0,railRaf=0,lastTap={t:0,x:0,y:0};
const P=new Map();let g=null;

/* seeded street grid, one per city (stable between visits) */
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const rr=(x,y,w,h,r)=>'M'+(x+r)+' '+y+'H'+(x+w-r)+'A'+r+' '+r+' 0 0 1 '+(x+w)+' '+(y+r)+'V'+(y+h-r)+'A'+r+' '+r+' 0 0 1 '+(x+w-r)+' '+(y+h)+'H'+(x+r)+'A'+r+' '+r+' 0 0 1 '+x+' '+(y+h-r)+'V'+(y+r)+'A'+r+' '+r+' 0 0 1 '+(x+r)+' '+y+'Z';
function worldOps(city){const r=rng([...city].reduce((a,c)=>a*31+c.charCodeAt(0),7)),R=(a,b)=>a+(b-a)*r(),o=[];
  const F=(d,fill)=>o.push({p:new Path2D(d),fill}),S=(d,stroke,w)=>o.push({p:new Path2D(d),stroke,w});
  if(city==='jeddah'){F('M0 0H300C380 420 230 760 330 1120C420 1500 270 1800 340 2000H0Z','#D9E5E8');S('M300 0C380 420 230 760 330 1120C420 1500 270 1800 340 2000','#E9E4DA',14);}
  for(let i=0;i<9;i++){const w=R(150,300),h=R(110,240),x=R(380,1300),y=R(80,1800);F(rr(x,y,w,h,40),i%3?'#E9E4DA':'#DDE7D4');}
  let minor='';
  for(let y=70;y<H;y+=R(150,190)){const k=R(-24,24);minor+='M-20 '+y+' L'+(W+20)+' '+(y+k);}
  for(let x=60;x<W;x+=R(170,215)){const k=R(-30,30);minor+='M'+x+' -20 L'+(x+k)+' '+(H+20);}
  S(minor,'#fff',8);
  const mj=[];for(let i=1;i<=3;i++){mj.push('M-20 '+(i*H/4-40+R(-30,30))+' L'+(W+20)+' '+(i*H/4+R(-60,60)));}
  for(let i=1;i<=3;i++){mj.push('M'+(i*W/4+R(-30,30))+' -20 L'+(i*W/4+R(-60,60))+' '+(H+20));}
  mj.push('M'+R(100,300)+' '+R(1500,1800)+' C 600 1300 700 1100 '+R(900,1100)+' 900 C 1200 700 1300 400 '+R(1450,1600)+' 120');
  S(mj.join(' '),'#E1DACC',24);S(mj.join(' '),'#fff',19);S(mj[mj.length-1],'rgba(242,181,68,.55)',5);
  return o;}

const world=document.createElement('canvas');world.className='mp-world';world.setAttribute('aria-hidden','true');const ctx=world.getContext('2d',{alpha:false});let wops=[],dpr=1;
const pins=document.createElement('div');pins.className='mp-pins';
const ctl=document.createElement('div');ctl.className='mp-ctl';
ctl.innerHTML='<button type="button" class="mp-b glass rim press" data-mz="1.5" aria-label="كبّر الخريطة"><span aria-hidden="true">+</span></button><button type="button" class="mp-b glass rim press" data-mz="0.667" aria-label="صغّر الخريطة"><span aria-hidden="true">−</span></button><button type="button" class="mp-re glass rim press" data-mre aria-label="وسّط الخريطة على كل الأماكن"><svg class="ic s16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/></svg>وسّط الخريطة</button>';
root.querySelectorAll(':scope>svg,:scope>.pin').forEach(e=>e.remove());
root.prepend(world);root.append(pins,ctl);

const minS=()=>Math.max(MINS,st.vw/W,st.vh/H);
function clampS(o){o.s=Math.min(MAXS,Math.max(minS(),o.s));o.tx=Math.min(0,Math.max(st.vw-W*o.s,o.tx));o.ty=Math.min(0,Math.max(st.vh-H*o.s,o.ty));return o;}
function paint(){if(!st.vw||!ctx)return;const c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#F3EFE7';c.fillRect(0,0,st.vw,st.vh);
  c.setTransform(dpr*st.s,0,0,dpr*st.s,dpr*st.tx,dpr*st.ty);c.lineCap='round';c.lineJoin='round';
  for(const o of wops){if(o.fill){c.fillStyle=o.fill;c.fill(o.p);}else{c.strokeStyle=o.stroke;c.lineWidth=o.w;c.stroke(o.p);}}
  if(route&&items.length>1){const line=(a,b,col,w,dash)=>{c.beginPath();c.moveTo(items[a].x,items[a].y);for(let i=a+1;i<=b;i++)c.lineTo(items[i].x,items[i].y);c.strokeStyle=col;c.lineWidth=w/st.s;c.setLineDash(dash?[2/st.s,9/st.s]:[]);c.stroke();};
    let d=0;while(d<items.length-1&&items[d].state==='done')d++;
    line(0,items.length-1,'#fff',9,false);if(d)line(0,d,'rgba(29,31,66,.35)',4,false);line(d,items.length-1,'#1D1F42',4,false);c.setLineDash([]);}}
function draw(){raf=0;paint();
  for(const it of items)it.el.style.transform='translate3d('+(st.tx+it.x*st.s)+'px,'+(st.ty+it.y*st.s)+'px,0)';}
const sched=()=>{if(!raf)raf=requestAnimationFrame(draw);};
function go(t,ms){cancelAnimationFrame(anim);clampS(t);if(rm()||!ms||!st.vw){Object.assign(st,t);draw();return;}
  const a={s:st.s,tx:st.tx,ty:st.ty},t0=performance.now();
  (function f(now){const k=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-k,3);st.s=a.s+(t.s-a.s)*e;st.tx=a.tx+(t.tx-a.tx)*e;st.ty=a.ty+(t.ty-a.ty)*e;draw();if(k<1)anim=requestAnimationFrame(f);})(t0);}
function zoomAt(px,py,f,ms){const s2=Math.min(MAXS,Math.max(minS(),st.s*f)),wx=(px-st.tx)/st.s,wy=(py-st.ty)/st.s;go({s:s2,tx:px-wx*s2,ty:py-wy*s2},ms);}

function safe(){const m=root.getBoundingClientRect(),q=s=>{const e=document.querySelector(s);return e?e.getBoundingClientRect():null;};
  let top=0;for(const s of ['#mapChips','#tip']){const b=q(s);if(b&&b.height)top=Math.max(top,b.bottom-m.top);}
  const nl=q('#nearLbl'),cb=ctl.getBoundingClientRect();const bot=Math.min(nl&&nl.height?nl.top-m.top:m.height,cb.height?cb.top-m.top:1e9)+0;return{t:top+14,b:bot-12,l:16,r:m.width-16};}
function fitState(){const sf=safe(),sw=sf.r-sf.l,sh=sf.b-sf.t;if(!items.length)return clampS({s:.8,tx:(st.vw-W*.8)/2,ty:(st.vh-H*.8)/2});
  const xs=items.map(i=>i.x),ys=items.map(i=>i.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const s=Math.max(.6,Math.min(1.25,(sw-150)/Math.max(x1-x0,1),(sh-110)/Math.max(y1-y0,1)));
  return clampS({s,tx:(sf.l+sf.r)/2-(x0+x1)/2*s,ty:(sf.t+sf.b)/2-14-(y0+y1)/2*s});}
function fit(ms){if(!st.vw){pendingFit=true;return;}pendingFit=false;go(fitState(),ms);}

function panIn(i){const it=items[i];if(!it||!st.vw)return;const sf=safe(),x=st.tx+it.x*st.s,y=st.ty+it.y*st.s;
  const nx=Math.min(sf.r-70,Math.max(sf.l+70,x)),ny=Math.min(sf.b-56,Math.max(sf.t+24,y));
  if(Math.abs(nx-x)>1||Math.abs(ny-y)>1)go({s:st.s,tx:st.tx+nx-x,ty:st.ty+ny-y},320);}
function select(i,o){o=o||{};if(i<0||i>=items.length)return;sel=i;
  items.forEach((it,j)=>{it.el.classList.toggle('on',j===i);it.el.style.zIndex=j===i?5:1;it.el.setAttribute('aria-pressed',j===i?'true':'false');});
  if(mr)mr.querySelectorAll('.rcard').forEach((c,j)=>c.classList.toggle('focus',j===i));
  if(o.scroll&&mr){const c=mr.querySelector('[data-i="'+i+'"]');if(c){railLock=performance.now()+900;c.scrollIntoView({behavior:rm()?'auto':'smooth',inline:'center',block:'nearest'});}}
  if(o.pan)panIn(i);}
const posOf=i=>POS[i]||[Math.round(Math.cos(i*2.4)*(230+i*6)),Math.round(Math.sin(i*2.4)*(260+i*6))];
function set(list,o){const c=window.__r?__r.cityId():'x';wops=worldOps(c);pins.innerHTML='';route=!!(o&&o.route);
  items=list.map((p,i)=>{const b=document.createElement('button');b.type='button';b.className='mk'+(p.state==='done'?' done':p.state==='next'?' nx':p.state==='skip'?' skip':'');b.dataset.mpin=i;b.setAttribute('aria-label',p.n+(p.p?'، ≈ '+AR2(p.p)+' ر.س':'')+(p.state==='done'?'، زرتها':p.state==='next'?'، المحطة الجاية':p.state==='skip'?'، تخطّيتها':''));
    b.innerHTML=(p.p?'<span class="mk-n mk-p num">≈'+AR2(p.p)+'<small>ر.س</small></span>':'<span class="mk-n mk-i"><svg class="ic s20" aria-hidden="true"><use href="#i-'+({cafe:'cup',restaurant:'dish',event:'ticket',tourism:'pin'}[p.cat]||'pin')+'"/></svg></span>')+'<span class="mk-l">'+p.n.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>'+(p.state==='done'?'<span class="mk-t">✓ زرتها</span>':p.state==='next'?'<span class="mk-t">الجاية</span>':'');pins.append(b);
    const pz=posOf(p.slot!=null?p.slot:i);return{el:b,x:W/2+pz[0],y:H/2+pz[1],state:p.state};});
  const s0=o&&o.sel||0;sel=-1;if(items.length)select(s0,{});fit(0);railTo(s0);if(s0)panIn(s0);}

/* gestures */
const mid=()=>{const a=[...P.values()];return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};};
const rel=e=>{const m=root.getBoundingClientRect();return{x:e.clientX-m.left,y:e.clientY-m.top};};
root.addEventListener('pointerdown',e=>{if(e.target.closest('.mp-ctl'))return;if(e.pointerType==='mouse'&&e.button!==0)return;
  cancelAnimationFrame(anim);const p=rel(e);P.set(e.pointerId,p);
  if(P.size===1){suppress=false;g={mode:'tap',x0:p.x,y0:p.y,tx0:st.tx,ty0:st.ty,t:performance.now(),target:e.target};}
  else if(P.size===2){const m=mid();g={mode:'pinch',d0:m.d||1,s0:st.s,mx:m.x,my:m.y,wx:(m.x-st.tx)/st.s,wy:(m.y-st.ty)/st.s};suppress=true;}});
root.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!g)return;const p=rel(e);P.set(e.pointerId,p);
  if(g.mode==='pinch'&&P.size>=2){const m=mid(),s2=Math.min(MAXS,Math.max(minS(),g.s0*m.d/g.d0));st.s=s2;st.tx=m.x-g.wx*s2;st.ty=m.y-g.wy*s2;clampS(st);sched();return;}
  if(P.size!==1)return;const dx=p.x-g.x0,dy=p.y-g.y0;
  if(g.mode==='tap'&&Math.hypot(dx,dy)>TAP){g.mode='drag';suppress=true;root.classList.add('dragging');try{root.setPointerCapture(e.pointerId);}catch(_){}}
  if(g.mode==='drag'){st.tx=g.tx0+dx;st.ty=g.ty0+dy;clampS(st);sched();const n=performance.now();samples.push({t:n,x:st.tx,y:st.ty});while(samples.length>2&&n-samples[0].t>100)samples.shift();}});
function glide(){const n=performance.now(),a=samples[0],z=samples[samples.length-1];samples=[];if(rm()||!a||!z||n-z.t>100||z.t-a.t<16)return;let vx=(z.x-a.x)/(z.t-a.t),vy=(z.y-a.y)/(z.t-a.t);if(Math.hypot(vx,vy)<.2)return;const k=Math.hypot(vx,vy),cap=3.2;if(k>cap){vx*=cap/k;vy*=cap/k;}
  let last=n-16;cancelAnimationFrame(anim);(function f(now){const dt=Math.max(1,Math.min(40,now-last));last=now;const o=st.tx,q=st.ty;st.tx+=vx*dt;st.ty+=vy*dt;clampS(st);if(st.tx===o)vx=0;if(st.ty===q)vy=0;const d=Math.exp(-dt/325);vx*=d;vy*=d;draw();if(Math.hypot(vx,vy)>.02)anim=requestAnimationFrame(f);})(n);}
function end(e){if(!P.has(e.pointerId))return;const was=g;const p=P.get(e.pointerId);P.delete(e.pointerId);
  if(e.type==='pointercancel'){g=null;root.classList.remove('dragging');return;}
  if(was&&was.mode==='tap'&&!suppress){const now=performance.now(),onPin=was.target.closest&&was.target.closest('.mk');
    if(!onPin){if(now-lastTap.t<320&&Math.hypot(p.x-lastTap.x,p.y-lastTap.y)<30){zoomAt(p.x,p.y,1.8,260);lastTap.t=0;}else lastTap={t:now,x:p.x,y:p.y};}}
  if(!P.size&&was&&was.mode==='drag'&&e.type==='pointerup')glide();else samples=[];
  if(P.size===1){const q=[...P.values()][0];g={mode:'drag',x0:q.x,y0:q.y,tx0:st.tx,ty0:st.ty};}else if(!P.size){g=null;root.classList.remove('dragging');}}
/* on window: a mouse released outside the map before the drag threshold must still end the press, or it stays «held» */
window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
root.addEventListener('wheel',e=>{e.preventDefault();const p=rel(e);cancelAnimationFrame(anim);const f=Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018));
  const s2=Math.min(MAXS,Math.max(minS(),st.s*f)),wx=(p.x-st.tx)/st.s,wy=(p.y-st.ty)/st.s;st.s=s2;st.tx=p.x-wx*s2;st.ty=p.y-wy*s2;clampS(st);sched();},{passive:false});
for(const ev of ['gesturestart','gesturechange'])root.addEventListener(ev,e=>e.preventDefault());
root.addEventListener('click',e=>{const b=e.target.closest('.mk');if(!b||suppress){return;}select(+b.dataset.mpin,{scroll:true,pan:true});});
ctl.addEventListener('click',e=>{const z=e.target.closest('[data-mz]');if(z){zoomAt(st.vw/2,st.vh/2,+z.dataset.mz,240);return;}if(e.target.closest('[data-mre]'))fit(380);});

/* rail → marker */
/* a real user gesture on the rail always wins over our own programmatic scroll */
if(mr)for(const ev of ['pointerdown','touchstart','wheel','keydown'])mr.addEventListener(ev,()=>{railLock=0;},{passive:true});
if(mr)mr.addEventListener('scroll',()=>{cancelAnimationFrame(railRaf);railRaf=requestAnimationFrame(()=>{const c=mr.getBoundingClientRect();let best=-1,bd=1e9;
  mr.querySelectorAll('.rcard').forEach((el,i)=>{const r=el.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-(c.left+c.width/2));if(d<bd){bd=d;best=i;}});
  if(performance.now()<railLock){if(best===sel)railLock=0;else return;}
  if(best>=0&&best!==sel)select(best,{pan:true});});},{passive:true});

/* size */
function railTo(i){const c=mr&&mr.querySelector('[data-i="'+Math.max(i,0)+'"]');if(!c)return;railLock=performance.now()+900;c.scrollIntoView({behavior:'auto',inline:'center',block:'nearest'});}
function measure(){const m=root.getBoundingClientRect();if(!m.width)return;const first=!st.vw;st.vw=m.width;st.vh=m.height;dpr=Math.min(2,window.devicePixelRatio||1);const cw=Math.round(m.width*dpr),ch=Math.round(m.height*dpr);if(world.width!==cw||world.height!==ch){world.width=cw;world.height=ch;}
  const nl=document.getElementById('nearLbl');if(nl){const b=nl.getBoundingClientRect();ctl.style.bottom=Math.max(0,m.bottom-b.top+10)+'px';}
  if(pendingFit||first)fit(0);else{clampS(st);draw();}
  railTo(sel);}
new ResizeObserver(measure).observe(root);
window.__map={set,select,fit,state:()=>({...st,sel,n:items.length,route:route?items.length:0,minS:minS(),MAXS}),pinPos:i=>{const it=items[i];if(!it)return null;const b=it.el.querySelector('.mk-n').getBoundingClientRect(),m=root.getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2};}};
}
