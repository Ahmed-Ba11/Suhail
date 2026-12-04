import { webkit } from 'playwright';
const b=await webkit.launch();const p=await b.newPage();
await p.goto(process.argv[2]);await p.waitForTimeout(5000);
console.log(await p.evaluate(()=>{const li=document.querySelector('.cmp li');const h=document.querySelector('.pane h3');const cs=getComputedStyle(li);return JSON.stringify({li:li.textContent,color:cs.color,font:cs.fontFamily,vis:cs.visibility,op:cs.opacity,h3:h&&h.textContent,h3c:h&&getComputedStyle(h).color,fonts:[...document.fonts].map(f=>f.family+':'+f.weight+':'+f.status)})}));
await b.close();
