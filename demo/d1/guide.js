/* D4-B «دلّ غيرك»: the preview IS the document. Each page is drawn once on a canvas; the same pixels are shown and packed into the PDF
   (written by hand, no library), so preview and file cannot differ. What the sender keeps private is never drawn. */
{
const K=window.__kh,AR=window.__r.AR;
const W=1080,H=1920,CKA={riyadh:'للريـاض',jeddah:'لجـدة',makkah:'لمكـة'};
const el=document.createElement('div');el.className='gd';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','gdT');
$('#screen').appendChild(el);
/* words and links live on their own page, so two overlapping draws never share anything */
let T=null,O=null,FROM=null,run=0;
const pagesNow=()=>[...el.querySelectorAll('.gd-pages canvas')];
const IMG={};
const load=src=>IMG[src]||(IMG[src]=new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src;}));
const SERIF='"Thmanyah Serif",serif';
const sans=()=>getComputedStyle(document.body).fontFamily;
const unique=()=>{const m=new Map();T.days.forEach((d,i)=>d.visits.forEach(v=>{const x=m.get(v.id);if(!x)m.set(v.id,{k:v.id,day:i,v:[v]});else x.v.push(v);}));return[...m.values()];};

/* ---------- drawing ---------- */
function canvas(){const c=document.createElement('canvas');c.words=[];c.links=[];c.width=W;c.height=H;const g=c.getContext('2d');g.direction='rtl';g.textAlign='right';g.textBaseline='alphabetic';g.fillStyle='#F6F2EA';g.fillRect(0,0,W,H);return[c,g];}
function say(g,s,x,y,size,o){o=o||{};g.font=(o.w||500)+' '+size+'px '+(o.serif?SERIF:sans());g.fillStyle=o.c||'#1F1D1A';g.textAlign=o.a||'right';g.fillText(s,x,y);g.canvas.words.push(s);return g.measureText(s).width;}
function wrap(g,s,x,y,max,size,lh,lines,o){o=o||{};g.font=(o.w||500)+' '+size+'px '+(o.serif?SERIF:sans());const words=String(s).split(/\s+/),out=[];let cur='';
  for(const w of words){const t=cur?cur+' '+w:w;if(g.measureText(t).width>max&&cur){out.push(cur);cur=w;}else cur=t;}if(cur)out.push(cur);
  const shown=out.slice(0,lines);if(out.length>lines)shown[lines-1]=shown[lines-1].replace(/[،.]?$/,'…');
  shown.forEach((l,i)=>say(g,l,x,y+i*lh,size,o));return shown.length*lh;}
function photo(g,im,x,y,w,h,r){g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();if(im){const s=Math.max(w/im.width,h/im.height),iw=im.width*s,ih=im.height*s;g.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);}else{g.fillStyle='#d9d2c6';g.fillRect(x,y,w,h);}g.restore();}
const fit=(g,s,max,size)=>{g.font='700 '+size+'px '+SERIF;while(g.measureText(s).width>max&&size>40){size-=4;g.font='700 '+size+'px '+SERIF;}return size;};
const month=()=>K.date(T.first,{month:'long',year:'numeric'});
async function cover(list){const[c,g]=canvas(),hero=await load('img/hero-'+T.city+'.jpg'),star=await load('img/suhail-star-clean.webp');
  photo(g,hero,0,0,W,H,0);const gr=g.createLinearGradient(0,H*.4,0,H);gr.addColorStop(0,'rgba(18,14,22,0)');gr.addColorStop(1,'rgba(18,14,22,.86)');g.fillStyle=gr;g.fillRect(0,H*.4,W,H*.6);
  const t1='دليلك '+CKA[T.city]+'،',t2='من تجربتي';
  say(g,t1,W-80,H-430,fit(g,t1,W-160,168),{serif:1,w:700,c:'#fff'});say(g,t2,W-80,H-240,150,{serif:1,w:700,c:'#fff'});
  say(g,K.nPlaces(list.length)+' · '+month(),W-84,H-140,42,{c:'rgba(255,255,255,.92)'});
  if(star)g.drawImage(star,80,80,92,92);say(g,'سهيل',190,142,44,{serif:1,w:700,c:'#fff',a:'left'});
  return c;}
async function page(items,n,total){const[c,g]=canvas();
  /* the photo gives up height to whatever the sender chose to show, so text never reaches the map button */
  const M=72,blockH=840,TOP=72;
  for(let i=0;i<items.length;i++){const it=items[i],k=it.k,E=X[k],y=TOP+i*(blockH+28),im=await load(K.img(k)),about=E.about||E.desc,spent=K.total(it.v),
      m=O.mood?it.v.map(v=>v.mood).filter(Boolean).pop():null,note=O.mood?it.v.map(v=>v.note).filter(Boolean).pop():null,
      ph=blockH-380-(m?60:0)-(note?56:0)-(O.spend&&spent?58:0);
    const head=O.by==='day'?(T.days.length>1?'اليوم '+AR(it.day+1):''):'';
    photo(g,im,M,y,W-2*M,ph,44);
    if(head){g.save();g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.roundRect(W-M-220,y+28,192,70,35);g.fill();g.restore();say(g,head,W-M-124,y+75,34,{w:700,c:'#1D1F42',a:'center'});}
    let ty=y+ph+92;say(g,AGP[k].n,W-M-6,ty,fit(g,AGP[k].n,W-2*M-12,72),{serif:1,w:700});
    ty+=58;say(g,[K.kind(k),E.d].filter(Boolean).join(' · '),W-M-6,ty,34,{c:'#6d675e'});
    if(about){ty+=58;ty+=wrap(g,about,W-M-6,ty,W-2*M-12,36,56,2,{})-56;}
    if(m){ty+=60;say(g,'رأيي: '+K.MOOD[m],W-M-6,ty,36,{w:700,c:'#8a5a10'});}if(note){ty+=56;wrap(g,'«'+note+'»',W-M-6,ty,W-2*M-12,34,50,1,{});}
    if(O.spend&&spent){ty+=58;say(g,'صرفت '+AR(spent)+' ر.س',W-M-6,ty,36,{w:700,c:'#1D1F42'});}
    const url=window.__dp&&__dp.nav(k);
    if(url&&/^https:\/\//.test(url)){const ly=y+blockH;g.save();g.fillStyle='#1D1F42';g.beginPath();g.roundRect(W-M-420,ly-62,420,80,40);g.fill();g.restore();say(g,'الموقع على الخريطة ←',W-M-210,ly-10,34,{w:700,c:'#fff',a:'center'});c.links.push({x:W-M-420,y:ly-62,w:420,h:80,url});}}
  say(g,'سهيل',M,H-40,34,{serif:1,w:700,c:'#1D1F42',a:'left'});say(g,AR(n)+' من '+AR(total),W-M,H-40,28,{c:'#8a847a'});
  if(O.spend&&items.some(it=>K.total(it.v)))say(g,'المبالغ هي اللي سجلتها وقت الزيارة، مو أسعار مضمونة.',W/2,H-92,26,{c:'#8a847a',a:'center'});
  return c;}
async function draw(){const id=++run,list=unique().filter(p=>O.pick.has(p.k)),box=el.querySelector('.gd-pages'),save=el.querySelectorAll('[data-gd=save],[data-gd=share]');
  save.forEach(b=>b.disabled=true);
  if(!list.length){box.innerHTML='<p class="gd-none">اختر مكان واحد على الأقل عشان يطلع الدليل.</p>';return;}
  try{await Promise.all([document.fonts.load('700 80px "Thmanyah Serif"'),document.fonts.load('500 40px '+sans())]);await document.fonts.ready;}catch(e){}
  if(id!==run)return;
  const pages=[await cover(list)],total=1+Math.ceil(list.length/2);
  for(let i=0;i<list.length;i+=2)pages.push(await page(list.slice(i,i+2),pages.length+1,total));
  if(id!==run)return;
  pages.forEach((c,i)=>{c.setAttribute('role','img');c.setAttribute('aria-label',i?'الصفحة '+AR(i+1)+': '+list.slice((i-1)*2,i*2).map(p=>AGP[p.k].n).join('، '):'غلاف الدليل');});
  box.replaceChildren(...pages);save.forEach(b=>b.disabled=false);}

/* ---------- PDF: one JPEG per page + link annotations ---------- */
async function pdf(){const cs=pagesNow();if(!cs.length)throw new Error('empty');
  const enc=s=>new TextEncoder().encode(s),parts=[],off=[];let len=0;
  const push=u=>{parts.push(u);len+=u.length;},obj=(n,body,stream)=>{off[n]=len;push(enc(n+' 0 obj\n'+body+(stream?'\nstream\n':'\nendobj\n')));if(stream){push(stream);push(enc('\nendstream\nendobj\n'));}};
  push(enc('%PDF-1.5\n'));
  const PW=540,PH=960,S=PW/W,kids=[];let n=3;
  cs.forEach((c,i)=>{const bin=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),jpg=new Uint8Array(bin.length);for(let j=0;j<bin.length;j++)jpg[j]=bin.charCodeAt(j);
    const pg=n++,ct=n++,im=n++,an=c.links.map(()=>n++);kids.push(pg+' 0 R');
    obj(pg,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+ct+' 0 R'+(an.length?' /Annots ['+an.map(a=>a+' 0 R').join(' ')+']':'')+' >>');
    const body=enc('q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q');obj(ct,'<< /Length '+body.length+' >>',body);
    obj(im,'<< /Type /XObject /Subtype /Image /Width '+c.width+' /Height '+c.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>',jpg);
    c.links.forEach((l,j)=>obj(an[j],'<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect ['+[l.x*S,PH-(l.y+l.h)*S,(l.x+l.w)*S,PH-l.y*S].map(v=>v.toFixed(1)).join(' ')+'] /A << /S /URI /URI ('+encodeURI(decodeURI(l.url)).replace(/[()\\]/g,m=>'\\'+m)+') >> >>'));});
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+'] >>');
  const xref=len;let x='xref\n0 '+n+'\n0000000000 65535 f \n';for(let i=1;i<n;i++)x+=String(off[i]).padStart(10,'0')+' 00000 n \n';
  push(enc(x+'trailer\n<< /Size '+n+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF'));
  return new Blob(parts,{type:'application/pdf'});}

/* ---------- save / share ---------- */
const fname=()=>'suhail-guide-'+T.city+'.pdf';
const DL=window.claude&&claude.use?Promise.resolve(claude.use('downloads')).catch(()=>null):Promise.resolve(null);
async function save(share){const status=el.querySelector('.gd-status');status.textContent='أجهّز الملف…';
  try{const blob=await pdf(),file=new File([blob],fname(),{type:'application/pdf'});
    if(share&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'دليلك '+CKA[T.city].replace('ـ','')+'، من تجربتي'});status.textContent='';return;}
    const dl=await DL;
    if(dl){await dl.save({filename:fname(),data:blob});status.textContent='حفظنا الملف.';return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname();document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);status.textContent='نزّلنا الملف. إذا ما ظهر، فالتنزيل مقفل في هذا العرض.';
  }catch(e){status.textContent=e&&e.name==='AbortError'?'':'ما قدرنا نحفظ الملف. جرّب مرة ثانية.';}}

/* ---------- screen ---------- */
function open(t,from){if(!t)return;T=t;FROM=from;const list=unique();O={pick:new Set(list.map(p=>p.k)),spend:false,mood:false,by:'day'};
  const hasSpend=t.visits.some(v=>v.spend),hasMood=t.visits.some(v=>v.mood||v.note),canShare=!!(navigator.canShare&&navigator.canShare({files:[new File([''],'a.pdf',{type:'application/pdf'})]}));
  el.innerHTML='<header class="gd-top"><button type="button" class="ib glass rim press" data-gd="close" aria-label="رجوع">'+icon('back','s20')+'</button><h2 class="sw" id="gdT">دلّ غيرك</h2></header>'+
    '<div class="gd-scroll"><section class="gd-opts" aria-label="خيارات الدليل"><p class="gd-lbl">الأماكن <span id="gdN"></span></p><div class="gd-places">'+list.map(p=>'<label><input type="checkbox" data-gp="'+p.k+'" checked><span>'+esc(AGP[p.k].n)+'</span></label>').join('')+'</div>'+
    (hasSpend?'<label class="gd-sw"><span>أظهر المبالغ اللي سجلتها</span><input type="checkbox" role="switch" name="spend"></label>':'<input type="checkbox" name="spend" hidden>')+
    (hasMood?'<label class="gd-sw"><span>أظهر رأيي وملاحظاتي</span><input type="checkbox" role="switch" name="mood"></label>':'<input type="checkbox" name="mood" hidden>')+'</section>'+
    '<p class="gd-lbl">المعاينة: هذا هو الملف نفسه</p><div class="gd-pages" aria-live="polite"><p class="gd-none">أرسم الصفحات…</p></div></div>'+
    '<footer class="gd-foot"><p class="gd-status" role="status"></p><div><button type="button" class="kh-b main" data-gd="save" disabled>احفظ PDF</button>'+(canShare?'<button type="button" class="kh-b" data-gd="share" disabled>شارك</button>':'')+'</div></footer>';
  el.hidden=false;count();[...$('#screen').children].forEach(c=>{if(c!==el&&!c.hasAttribute('inert')){c.setAttribute('inert','');c.dataset.gdInert='1';}});
  el.classList.add('on');el.querySelector('[data-gd=close]').focus({preventScroll:true});draw();}
const count=()=>{el.querySelector('#gdN').textContent='('+AR(O.pick.size)+')';};
function close(){if(!el.classList.contains('on'))return;run++;el.classList.remove('on');el.hidden=true;el.innerHTML='';$$('[data-gd-inert]').forEach(c=>{c.removeAttribute('inert');delete c.dataset.gdInert;});FROM&&FROM.isConnected&&FROM.focus({preventScroll:true});}
el.addEventListener('change',e=>{const i=e.target;if(i.dataset.gp){i.checked?O.pick.add(i.dataset.gp):O.pick.delete(i.dataset.gp);count();}else if(i.name==='spend'||i.name==='mood')O[i.name]=i.checked;else return;draw();});
el.addEventListener('click',e=>{const b=e.target.closest('[data-gd]');if(!b)return;e.stopPropagation();const a=b.dataset.gd;if(a==='close')close();else save(a==='share');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el.classList.contains('on')){e.stopImmediatePropagation();e.preventDefault();close();}},true);
window.__guide={open,close,pdf,words:()=>pagesNow().flatMap(c=>c.words)};
}
