import { webkit } from 'playwright';
const [,, city='riyadh', out='docs/shots/n03-before-riyadh.png', w='393'] = process.argv;
const b=await webkit.launch();const c=await b.newContext({viewport:{width:+w,height:852},deviceScaleFactor:2});const p=await c.newPage();
await p.goto('http://127.0.0.1:8797/index.html');
await p.evaluate((city)=>{localStorage.clear();localStorage.setItem('suhail.city',city);localStorage.setItem('suhail.who','visitor');localStorage.setItem('suhail.onb','d1fix-1');},city);
await p.goto('about:blank');await p.goto('http://127.0.0.1:8797/index.html'); await p.waitForFunction(()=>document.querySelector('.view.on')?.dataset.view==='home',null,{timeout:15000}); await p.waitForTimeout(300);
await p.evaluate(()=>{window.__whoPopClose&&__whoPopClose();document.querySelector('[data-go=map]')&&0;});
await p.evaluate(()=>{location.hash='map'});await p.waitForTimeout(800);
await p.screenshot({path:out});await b.close();
