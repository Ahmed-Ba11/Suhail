import { webkit } from 'playwright';
const b=await webkit.launch();const c=await b.newContext({viewport:{width:393,height:852}});const p=await c.newPage();const U='http://127.0.0.1:8797/index.html';
await p.goto(U);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('suhail.city','riyadh');localStorage.setItem('suhail.who','visitor');localStorage.setItem('suhail.onb','d1fix-1');});
await p.goto('about:blank');await p.goto(U);await p.waitForTimeout(4600);
const dim=()=>p.evaluate(()=>{const o=[];const v=document.querySelector('.view.on');v.querySelectorAll('img').forEach(img=>{const R=img.getBoundingClientRect();if(R.width<40||R.height<40)return;let el=img,op=1,f=new Set;while(el&&el!==document.body){const s=getComputedStyle(el);op*=+s.opacity;if(s.filter!=='none')f.add(s.filter);if((s.webkitMaskImage||'none')!=='none')f.add('mask');el=el.parentElement;}if(op<.98||f.size)o.push((img.getAttribute('src')||'').slice(-24)+' op'+op.toFixed(2)+' '+[...f].join('|')+' <'+(img.closest('[class]')?.className.toString().slice(0,24))+'>');});return v.dataset.view+': '+JSON.stringify([...new Set(o)].slice(0,8));});
for(const scr of ['map','plan','journey','place']){await p.evaluate(s=>{location.hash=s},scr);await p.waitForTimeout(1300);console.log(await dim());if(scr==='map')await p.screenshot({path:'demo/_map-before.png'});}
await b.close();
