/* The closing shot of the recap. The figure is made from the trip itself: top to bottom = the order of visits,
   right to left = the hour of the visit, depth = the day, size = what you liked. The camera walks it memory by memory,
   then draws back to show the whole shape, and the last thread runs into the closing sentence. One 2D canvas, own projection. */
{
const F=640;
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return((h>>>0)%1000)/1000;};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const io=t=>(t=clamp(t,0,1))<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* do segments ab and cd cross? */
const side=(a,b,c)=>Math.sign((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)),cross=(a,b,c,d)=>side(a,b,c)!==side(a,b,d)&&side(c,d,a)!==side(c,d,b);
/* items: {id,hour,day,liked,again}  box: where stars may sit.
   Each visit picks its own spot (seeded by the place, so a trip always draws the same sky): roughly downwards in time,
   some pairs close and some far apart, and the thread never crosses itself. */
function figure(items,box){const n=items.length,bw=box.x1-box.x0,bh=box.y1-box.y0,fit=clamp(Math.min(bh/430,Math.sqrt(8/n)),.55,1.1),days=items[n-1].day,pts=[];
  items.forEach((v,i)=>{const step=(i+v.day*.8)/Math.max(1,n-1+days*.8),want=(55+hash('l'+v.id+i)*190)*fit,hn=clamp((v.hour-8)/16,0,1);
    const s=(v.again?68:v.liked?54:22+hash('s'+v.id+i)*14)*fit;let best=null,top=-1e9;
    for(let k=0;k<90;k++){const c={x:box.x0+bw*hash(v.id+'x'+i+':'+k),y:box.y0+bh*clamp(step+(hash(v.id+'y'+i+':'+k)-.5)*(i&&i<n-1?.34:.08),0,1)},prev=pts[i-1];
      let room=130;for(const q of pts)room=Math.min(room,Math.hypot(c.x-q.x,c.y-q.y)-(q.s+s)*.5);
      let score=Math.min(room,70*fit)*3-Math.abs(c.x-(box.x1-bw*hn))*.12;
      if(prev){score-=Math.abs(Math.hypot(c.x-prev.x,c.y-prev.y)-want)*.5;for(let j=1;j<i-1;j++)if(cross(prev,c,pts[j-1],pts[j]))score-=900;}
      if(score>top){top=score;best=c;}}
    pts.push({x:best.x,y:best.y,s,z:(days/2-v.day)*85+(hash('z'+v.id+i)-.5)*170});});
  /* sit the whole figure in the middle of the stage */
  const xs=pts.map(p=>p.x),shift=(box.x0+box.x1-Math.min(...xs)-Math.max(...xs))/2;pts.forEach(p=>p.x+=shift);
  return pts;}

function spline(P,steps){const out=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;
  for(let j=0;j<steps;j++){const t=j/steps,t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3);out.push({x:f('x'),y:f('y'),z:f('z')});}}
  out.push(P[P.length-1]);return out;}
const dot=(size,stops)=>{const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),r=g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);stops.forEach(([o,col])=>r.addColorStop(o,col));g.fillStyle=r;g.fillRect(0,0,size,size);return c;};

let raf=0,S=null;
function stop(){cancelAnimationFrame(raf);raf=0;if(S){S.mem.classList.remove('on');S.tags.innerHTML='';}S=null;}

/* o: canvas,w,h,pts,items(+name,img,day label),mem,tags,sprite,box,textTop,end{x,y},still */
function run(o){stop();const{canvas,w,h,pts,items}=o,n=pts.length,d=Math.min(1.5,devicePixelRatio||1);
  canvas.width=w*d;canvas.height=h*d;const g=canvas.getContext('2d');g.setTransform(d,0,0,d,0,0);g.imageSmoothingQuality='high';
  const cx=w/2,cy=(o.box.y0+o.box.y1)/2,k0=z=>F/(F+z);
  const W3=pts.map(p=>({x:cx+(p.x-cx)/k0(p.z),y:cy+(p.y-cy)/k0(p.z),z:p.z,s:p.s/k0(p.z)}));
  const STEPS=16,line=n>1?spline(W3,STEPS):[W3[0]];
  /* the same place visited twice: a quiet thread ties the two memories */
  const back=[];items.forEach((v,i)=>{const j=items.findIndex(u=>u.id===v.id);if(j<i)back.push([j,i]);});
  const dust=Array.from({length:44},(_,i)=>({x:hash('x'+i)*w*1.7-w*.35,y:hash('y'+i)*h*1.3-h*.15,z:hash('d'+i)*620-180,r:i<4?12+hash('r'+i)*14:1.2+hash('r'+i)*2.4,a:i<4?.34:.5+hash('a'+i)*.5}));
  /* out-of-focus copy of the same star: a true box blur built once (25 offset passes), never a per-frame filter */
  const soft=document.createElement('canvas');soft.width=soft.height=128;{const c=soft.getContext('2d');c.globalCompositeOperation='lighter';c.globalAlpha=1/25;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)c.drawImage(o.sprite,6+a*2.6,6+b*2.6,116,116);}
  const halo=dot(128,[[0,'rgba(255,255,255,.95)'],[.28,'rgba(255,229,168,.55)'],[1,'rgba(255,229,168,0)']]),mote=dot(48,[[0,'rgba(255,255,255,1)'],[.45,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,0)']]),spark=dot(48,[[0,'rgba(255,255,255,1)'],[.25,'rgba(246,200,104,.95)'],[1,'rgba(235,168,56,0)']]);
  /* the last thread: from the final memory, down the open margin, into the end of the sentence */
  const P=pts[n-1],E=o.end,mx=30,at=(x,y)=>({x,y,z:0});
  const trail=spline([at(P.x,P.y),at(mx+(P.x-mx)*.42,Math.max(P.y+20,o.textTop-30)),at(mx,o.textTop+34),at(mx+(E.x-mx)*.3,E.y-6),at(E.x,E.y)],12).map(p=>[p.x,p.y]);
  const per=clamp(2700/n,190,430),T0=350,flight=T0+per*Math.max(1,n-1)+250,pull=1500,sway=3600,total=flight+pull+sway;
  const ay=h*.38,head=u=>line[clamp(Math.round(u*STEPS),0,line.length-1)];
  let cam=null,shown=-1,tagged=false,t0=0;
  const proj=(p,c)=>{const dx=p.x-c.fx,rx=dx*c.cos+p.z*c.sin,rz=-dx*c.sin+p.z*c.cos,k=c.zoom*F/Math.max(220,F+rz);return{x:c.ax+rx*k,y:c.ay+(p.y-c.fy)*k,k,z:rz};};
  const camera=t=>{let fx,fy,zoom,yaw,y=ay;const u=clamp((t-T0)/per,0,n-1),i=Math.floor(u),q=head(i+io(u-i));
    if(t<flight){fx=q.x;fy=q.y;zoom=lerp(2.5,2.05,t/flight);yaw=lerp(-.62,-.38,t/flight);}
    else{const m=io((t-flight)/pull),last=W3[n-1];fx=lerp(last.x,cx,m);fy=lerp(last.y,cy,m);zoom=lerp(2.05,1,m);yaw=lerp(-.38,0,m);y=lerp(ay,cy,m);
      const r=t-flight-pull;if(r>0&&r<sway)yaw=.085*Math.sin(r/sway*Math.PI*2)*(1-r/sway);}
    return{fx,fy,zoom,yaw,ax:cx,ay:y,cos:Math.cos(yaw),sin:Math.sin(yaw),u};};
  const stroke=(q,width,style)=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.lineWidth=width;g.strokeStyle=style;g.stroke();};

  function draw(t){cam=camera(t);const u=cam.u;g.clearRect(0,0,w,h);g.lineCap='round';g.lineJoin='round';
    const seen=t<T0?0:u;
    for(const p of dust){const q=proj(p,cam),r=p.r*q.k;g.globalAlpha=p.a*clamp(t/700,0,1)*(r>40?.5:1);g.drawImage(mote,q.x-r,q.y-r,r*2,r*2);}
    g.globalAlpha=1;
    if(seen>0&&n>1){const q=line.slice(0,Math.round(seen*STEPS)+1).map(p=>proj(p,cam));
      if(q.length>1){stroke(q,5,'rgba(255,255,255,.55)');const a=q[0],z=q[q.length-1],ink=g.createLinearGradient(a.x,a.y,z.x,z.y+1);ink.addColorStop(0,'rgba(43,46,92,.3)');ink.addColorStop(.5,'rgba(176,126,44,.78)');ink.addColorStop(1,'rgba(43,46,92,.55)');stroke(q,1.1,ink);}}
    const tie=clamp((t-flight-500)/700,0,1);
    if(tie>0)for(const[a,b]of back){const p=proj(W3[a],cam),q=proj(W3[b],cam);g.beginPath();g.moveTo(p.x,p.y);g.quadraticCurveTo((p.x+q.x)/2+(q.y-p.y)*.28,(p.y+q.y)/2-(q.x-p.x)*.28,q.x,q.y);g.setLineDash([1,5]);g.lineWidth=1.4;g.strokeStyle='rgba(43,46,92,'+.42*tie+')';g.stroke();g.setLineDash([]);}
    const tr=io((t-flight-700)/1200);
    if(tr>0){const q=trail.slice(0,Math.max(2,Math.round(tr*trail.length))).map(([x,y])=>({x,y}));stroke(q,5,'rgba(255,255,255,.6)');stroke(q,1.2,'rgba(176,126,44,.8)');}
    /* far to near, so the near memories sit in front */
    W3.map((p,i)=>({i,q:proj(p,cam),p})).sort((a,b)=>b.q.z-a.q.z).forEach(({i,q,p})=>{
      const lit=clamp((seen-i+.35)/.5,0,1),far=p.z>45&&!items[i].liked&&!items[i].again,pop=1+.35*Math.sin(clamp((seen-i)/.9,0,1)*Math.PI),s=p.s*q.k*(lit?pop:1);
      if(lit&&(items[i].liked||items[i].again||Math.abs(seen-i)<1)){g.globalAlpha=lit*.9;const hr=Math.min(s*1.25,110);g.drawImage(halo,q.x-hr,q.y-hr,hr*2,hr*2);}
      g.globalAlpha=(.2+.8*lit)*(far?.82:1)*(t<250?t/250:1);g.drawImage(lit&&!far?o.sprite:soft,q.x-s/2,q.y-s/2,s,s);});
    g.globalAlpha=1;
    if(t>T0&&t<flight){const q=proj(head(u),cam);g.drawImage(spark,q.x-15,q.y-15,30,30);}
    if(tr>0&&tr<1){const[x,y]=trail[Math.round(tr*(trail.length-1))];g.drawImage(spark,x-14,y-14,28,28);}}

  const memory=i=>{if(i===shown)return;shown=i;if(i<0){o.mem.classList.remove('on');return;}const v=items[i];o.mem.innerHTML='<img src="'+v.img+'" alt=""><span><b class="sw">'+v.name+'</b><small>'+v.when+'</small></span>';o.mem.style.top=(ay+78)+'px';o.mem.classList.add('on');};
  /* name the memories that matter, only where there is room */
  function tags(){if(tagged)return;tagged=true;o.tags.innerHTML='';
    const order=items.map((v,i)=>i).sort((a,b)=>pts[b].s-pts[a].s),used=new Set(),boxes=pts.map(p=>[p.x-p.s/2,p.y-p.s/2,p.x+p.s/2,p.y+p.s/2]);let count=0;
    const free=b=>b[0]>=8&&b[2]<=w-8&&b[1]>=o.box.y0-26&&b[3]<=o.textTop-6&&!boxes.some(c=>b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1]);
    for(const i of order){if(count>=3)break;const v=items[i],p=pts[i];if(used.has(v.id))continue;
      const e=document.createElement('div');e.className='rc-tag';e.innerHTML='<img src="'+v.img+'" alt=""><b class="sw">'+v.name+'</b>';o.tags.appendChild(e);
      const tw=e.offsetWidth,th=e.offsetHeight,r=p.s/2+3,L=[p.x-r-tw,p.y-th/2],R=[p.x+r,p.y-th/2],spots=[p.x>cx?L:R,p.x>cx?R:L,[p.x-tw/2,p.y+r],[p.x-tw/2,p.y-r-th],[p.x-tw+r,p.y+r],[p.x-r,p.y+r],[p.x-tw+r,p.y-r-th],[p.x-r,p.y-r-th]];
      const at=spots.find(([x,y])=>free([x,y,x+tw,y+th]));
      if(!at){e.remove();continue;}used.add(v.id);e.style.left=at[0]+'px';e.style.top=at[1]+'px';e.style.setProperty('--n',count++);boxes.push([at[0],at[1],at[0]+tw,at[1]+th]);}}

  S={mem:o.mem,tags:o.tags,until:flight+pull,t:0,skip(){if(this.t<this.until)t0-=this.until-this.t;}};
  const me=S;
  if(o.still){draw(total);tags();me.t=total;return;}
  const tick=now=>{t0=t0||now;const t=me.t=Math.min(total,now-t0);draw(t);
    memory(t>T0&&t<flight?Math.round(camera(t).u):-1);if(t>flight+pull-250)tags();
    if(t<total)raf=requestAnimationFrame(tick);};
  draw(0);raf=requestAnimationFrame(tick);
  return flight;}

window.__finale={figure,run,stop,forming:()=>!!S&&S.t<S.until,skip:()=>S&&S.skip()};
}
