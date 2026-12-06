import { webkit } from 'playwright';
const U='http://127.0.0.1:8797/index.html';
const b=await webkit.launch();const out=[];
async function run(name,prep,url=U){const c=await b.newContext({viewport:{width:393,height:852}});const p=await c.newPage();
 await p.goto(U);await p.evaluate(prep);await p.goto('about:blank');await p.goto(url);await p.waitForTimeout(400);
 const seq=[];for(let i=0;i<14;i++){const v=await p.evaluate(()=>document.querySelector('.view.on')?.dataset.view||'-');if(seq.at(-1)!==v)seq.push(v);await p.waitForTimeout(400);}
 out.push(name+': '+seq.join(' → '));await c.close();}
await run('new user',()=>localStorage.clear());
await run('old tester (city saved, old version)',()=>{localStorage.clear();localStorage.setItem('suhail.city','riyadh');});
await run('old link #home',()=>{localStorage.clear();localStorage.setItem('suhail.city','riyadh');},U+'#home');
await run('finished this version',()=>{localStorage.clear();localStorage.setItem('suhail.city','riyadh');localStorage.setItem('suhail.onb','d1fix-1');});
console.log(out.join('\n'));await b.close();
