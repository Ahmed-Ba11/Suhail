import { webkit } from 'playwright';
const b=await webkit.launch();const c=await b.newContext({viewport:{width:393,height:852}});const p=await c.newPage();
await p.goto('http://127.0.0.1:8797/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('suhail.city','riyadh');localStorage.setItem('suhail.onb','d1fix-1');});
await p.goto('about:blank');await p.goto('http://127.0.0.1:8797/index.html');await p.waitForTimeout(2600);
// close the visitor popup if any
await p.evaluate(()=>window.__whoPopClose&&__whoPopClose());
const res=await p.evaluate(async()=>{const HS=document.querySelector('[data-view=home]>.scroll'),bar=document.getElementById('hsBar'),hero=document.querySelector('.hs-hero');
 const d=[];let run=true;(function f(){if(!run)return;d.push(Math.round((bar.getBoundingClientRect().top-hero.getBoundingClientRect().top)*10)/10);requestAnimationFrame(f)})();
 for(let i=0;i<3;i++){for(let y=0;y<=300;y+=7){HS.scrollTop=y;await new Promise(r=>requestAnimationFrame(r));}for(let y=300;y>=0;y-=11){HS.scrollTop=y;await new Promise(r=>requestAnimationFrame(r));}}
 run=false;const u=[...new Set(d)];return{frames:d.length,distinctOffsets:u.slice(0,6),docked:bar.parentNode.id};});
console.log('scroll:',JSON.stringify(res));
// open search, check bar at top and focused, then cancel and re-dock
await p.evaluate(()=>{document.querySelector('[data-view=home]>.scroll').scrollTop=120});await p.waitForTimeout(100);
await p.tap?.('#hsTa').catch(()=>{});await p.click('#hsTa');await p.waitForTimeout(500);
const open=await p.evaluate(()=>({view:[...document.querySelector('[data-view=home]').classList].find(c=>c.startsWith('hs-')),top:Math.round(document.getElementById('hsBar').getBoundingClientRect().top),focused:document.activeElement.id,parent:document.getElementById('hsBar').parentNode.id||'home-view'}));
console.log('open:',JSON.stringify(open));
await p.click('#hsCancel');await p.waitForTimeout(700);
const back=await p.evaluate(()=>{const bar=document.getElementById('hsBar'),hero=document.querySelector('.hs-hero');return{parent:bar.parentNode.id,offset:Math.round(bar.getBoundingClientRect().top-hero.getBoundingClientRect().top),focused:document.activeElement.id||document.activeElement.tagName}});
console.log('back:',JSON.stringify(back));
await b.close();
