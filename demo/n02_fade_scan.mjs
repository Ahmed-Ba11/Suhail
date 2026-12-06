import { webkit } from 'playwright';
const U='http://127.0.0.1:8797/index.html';
const b=await webkit.launch();const out=[];
for(const city of ['riyadh','jeddah','makkah']){
const c=await b.newContext({viewport:{width:393,height:852}});const p=await c.newPage();
await p.goto(U);await p.evaluate(ci=>{localStorage.clear();localStorage.setItem('suhail.city',ci);localStorage.setItem('suhail.who','visitor');localStorage.setItem('suhail.onb','d1fix-1');},city);
await p.goto('about:blank');await p.goto(U);await p.waitForTimeout(2800);
const scan=async(where)=>{await p.waitForTimeout(900);const r=await p.evaluate(()=>{const res=[];const vis=document.querySelector('.view.on');
 vis.querySelectorAll('img').forEach(img=>{const R=img.getBoundingClientRect();if(R.width<60||R.height<50||R.bottom<0||R.top>innerHeight)return;
  let el=img,op=1,f=[];while(el&&el!==document.body){const s=getComputedStyle(el);op*=parseFloat(s.opacity);if(s.filter!=='none')f.push(s.filter);if((s.webkitMaskImage||s.maskImage||'none')!=='none')f.push('mask');el=el.parentElement;}
  // white overlay siblings over the image center
  const cx=R.left+R.width/2,cy=R.top+R.height*0.35;const top=document.elementsFromPoint(cx,cy).slice(0,4).filter(e=>e!==img&&!img.contains(e)&&!e.contains(img)).map(e=>{const s=getComputedStyle(e);return (s.backgroundImage!=='none'?'bgimg ':'')+s.backgroundColor+' op'+s.opacity+' '+e.className.toString().slice(0,30)}).filter(x=>!x.startsWith('rgba(0, 0, 0, 0) op1')||x.includes('bgimg'));
  if(op<0.98||f.length||top.length)res.push({src:img.getAttribute('src').slice(-28),cls:img.closest('[class]')?.className.toString().slice(0,40),op:+op.toFixed(2),f:[...new Set(f)].slice(0,3),over:top.slice(0,2)});});return res;});
 out.push(`${city} ${where}: ${r.length} — `+JSON.stringify(r.slice(0,6)));};
await p.evaluate(()=>window.__whoPopClose&&__whoPopClose());
await scan('home');
await p.evaluate(()=>{document.querySelector('[data-view=home]>.scroll').scrollTop=500});await scan('home-scrolled');
await p.evaluate(()=>{const r=document.querySelector('.view.on [data-place], .view.on .hc, .view.on [data-cat]');});
await c.close();}
console.log(out.join('\n'));await b.close();
