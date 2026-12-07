/* D4-B خطاك: a personal memory of confirmed visits only (journey.js owns confirmation). Every number here is computed from what the user recorded. */
{
const R=window.__r,AR=R.AR,J=window.__j;
const CN={riyadh:'الرياض',jeddah:'جدة',makkah:'مكة'},CK={riyadh:'الريـاض',jeddah:'جـدة',makkah:'مكـة'};
const MOOD={liked:'أعجبتني',ok:'عادية',no:'ما ناسبتني'};
const CATK={cafe:'قهوة وحلا',restaurant:'مطاعم',event:'فعاليات',tourism:'معالم'};
const DAY=864e5;
const nm=k=>AGP[k].n,img=k=>'img/'+AGP[k].img+'.jpg';
const kind=k=>(X[k].sub&&X[k].sub[0])||({cafe:'كافيه',restaurant:'مطعم',event:'فعالية',tourism:'معلم'})[X[k].cat];
const visits=()=>J.visits().filter(v=>X[v.id]&&X[v.id].real&&CN[v.city]&&!isNaN(Date.parse(v.at))).sort((a,b)=>a.at<b.at?-1:1);
const put=v=>store.set('suhail.visits',JSON.stringify(v));
const read=(k,d)=>{try{const v=JSON.parse(store.get(k)||'null');return v==null?d:v;}catch(e){return d;}};
const plural=(n,one,two,few,many)=>n===1?one:n===2?two:AR(n)+' '+(n<11?few:many);
const nVisits=n=>plural(n,'زيارة وحدة','زيارتين','زيارات','زيارة'),nDays=n=>plural(n,'يوم واحد','يومين','أيام','يوم'),nPlaces=n=>plural(n,'مكان واحد','مكانين','أماكن','مكان');
const date=(d,o)=>new Date(d).toLocaleDateString('ar-EG',o||{day:'numeric',month:'long'});
const time=d=>new Date(d).toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'});
const total=vs=>{const r=vs.filter(v=>typeof v.spend==='number');return r.length?Math.round(r.reduce((a,v)=>a+v.spend,0)*100)/100:null;};
/* «انتهت» is remembered on the trip's last visit, so it survives edits and the next visit starts a new trip */
const endMarks=()=>{const v=read('suhail.khEnded',[]);return Array.isArray(v)?v:[];};
const monthOf=at=>{const d=new Date(at);return d.getFullYear()*12+d.getMonth();};
const local=()=>state.who==='local';

/* ---------- demo memory (labelled, removable), seeded on the first open only ---------- */
function seed(){if(store.get('suhail.khseed'))return;store.set('suhail.khseed','1');
  const now=Date.now(),at=(ago,h)=>{const d=new Date(now-ago*DAY);d.setHours(h,ago?20:0,0,0);return new Date(Math.min(d.getTime(),now-36e5)).toISOString();};
  const S=[['jeddah_visit_albalad',24,17,'liked',0,1],['jeddah_brew92_khalidiyah',24,20,'liked',32,1],['jeddah_niyyali_shati',24,22,'ok',210],
    ['jeddah_visit_waterfront',23,17,'liked',null],['jeddah_piatto_etoile',23,21,'liked',95,1,'البيتزا خفيفة، والمكان يناسب العيال'],['jeddah_medd_king',23,23,null,28],
    ['jeddah_visit_hayy',22,11,'liked',null],['jeddah_brew92_khalidiyah',22,16,'liked',27,1],
    ['riyadh_bateel_kafd',2,10,'liked',88],['riyadh_visit_turaif',1,17,'liked',0,1],['riyadh_roka_midtown',1,21,'ok',160]];
  put(J.visits().concat(S.filter(s=>X[s[0]]).map((s,i)=>({vid:'demo'+i,id:s[0],city:X[s[0]].city,at:at(s[1],s[2]),mood:s[3],spend:s[4],again:!!s[5],note:s[6]||'',demo:1}))));}

/* ---------- trips: one city, no gap longer than 4 days (a resident gets outings per month) ---------- */
function trips(){const out=[],by={};visits().forEach(v=>{const g=v.city+(v.demo?'|demo':'');(by[g]=by[g]||[]).push(v);});
  const ended=endMarks(),res=local();
  Object.keys(by).forEach(g=>{let cur=null;by[g].forEach(v=>{const prev=cur&&cur[cur.length-1];
    const cut=!prev||ended.includes(prev.vid)||(res?monthOf(v.at)!==monthOf(prev.at):Date.parse(v.at)-Date.parse(prev.at)>4*DAY);
    if(cut){cur=[];out.push(cur);}cur.push(v);});});
  return out.map(vs=>{const first=vs[0],last=vs[vs.length-1],days=[];vs.forEach(v=>{const d=new Date(v.at).toDateString();let g=days[days.length-1];if(!g||g.d!==d)days.push(g={d,at:v.at,visits:[]});g.visits.push(v);});
    const key=first.city+':'+first.vid,done=ended.includes(last.vid)||Date.now()-Date.parse(last.at)>5*DAY;
    const period=res?date(first.at,{month:'long',year:'numeric'}):days.length===1?date(first.at):date(first.at,monthOf(first.at)===monthOf(last.at)?{day:'numeric'}:undefined)+' – '+date(last.at);
    return{key,city:first.city,visits:vs,days,first:first.at,last:last.at,ended:done,period,spend:total(vs),places:new Set(vs.map(v=>v.id)).size,demo:vs.every(v=>v.demo)};}).sort((a,b)=>a.last<b.last?1:-1);}
const trip=key=>trips().find(t=>t.key===key);
const facts=()=>'خطاه (زياراته المؤكدة فقط، والمجاميع محسوبة في التطبيق فلا تعيد حسابها): '+(trips().map(t=>CN[t.city]+' ('+t.period+'): '+t.visits.map(v=>nm(v.id)+(v.demo?' [تجريبي للعرض]':'')+(v.mood?' ['+MOOD[v.mood]+']':'')+(typeof v.spend==='number'?' '+v.spend+' ر.س':'')+(v.again?' [يبغى يرجع له]':'')).join('، ')+'. المصروف المسجل: '+(t.spend==null?'غير مسجل':t.spend+' ر.س')).join(' | ')||'ما عنده زيارات مؤكدة.');

/* ---------- questions about the memory (numbers by code) ---------- */
const nz=s=>String(s).replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
function answer(q){const n=nz(q),city=/جده/.test(n)?'jeddah':/رياض/.test(n)?'riyadh':/مكه/.test(n)?'makkah':null;
  const all=visits(),own=all.filter(v=>!v.demo),vs=(own.length?own:all).filter(v=>!city||v.city===city),where=city?' في '+CN[city]:'';
  if(!vs.length)return{text:'ما عندي زيارات مؤكدة'+where+' بعد.',ids:[]};
  const uniq=a=>[...new Set(a.map(v=>v.id))];
  if(/صرف|دفعت|كلف|مصاري|فلوس/.test(n)){const t=total(vs),rec=vs.filter(v=>typeof v.spend==='number').length;
    return{text:t==null?'ما سجلت أي مبلغ'+where+'.':'سجلت صرف '+AR(t)+' ر.س'+where+'، من '+nVisits(rec)+(rec<vs.length?'. فيه '+nVisits(vs.length-rec)+' بدون مبلغ، فالمجموع أقل من الحقيقي.':'.'),ids:[]};}
  if(/تشبه|شبيه|زيها|مثل اللي|اقترح/.test(n)){const liked=uniq(vs.filter(v=>v.mood==='liked')),seen=new Set(visits().map(v=>v.id)),c=R.cityId();
    const base=liked.find(k=>X[k].cat==='cafe'||X[k].cat==='restaurant')||liked[0];
    const ids=base?R.keys(c,X[base].cat).filter(k=>!seen.has(k)).slice(0,3):[];
    return{text:ids.length?'لأن '+nm(base)+' أعجبك، جرّب في '+CN[c]+':':'ما عندي اقتراح مشابه ما زرته.',ids};}
  if(/رجع|مره ثانيه|اعيد|من جديد/.test(n)){const ids=uniq(vs.filter(v=>v.again));return{text:ids.length?'أماكن تزورها من جديد'+where+':':'ما علّمت على مكان ترجع له'+where+'.',ids};}
  if(/عجب|احلي|افضل|ممتاز/.test(n)){const ids=uniq(vs.filter(v=>v.mood==='liked'));return{text:ids.length?'أماكن أعجبتك'+where+':':'ما علّمت على مكان أعجبك'+where+'.',ids};}
  if(/كم/.test(n))return{text:'عندك'+where+' '+nVisits(vs.length)+' مؤكدة، في '+nPlaces(uniq(vs).length)+'.',ids:[]};
  if(/وين|رحت|زرت|اخر|متي/.test(n))return{text:'آخر زياراتك'+where+':',ids:uniq(vs.slice().reverse()).slice(0,3)};
  return{text:'أقدر أجاوبك عن مصاريفك المسجلة، والأماكن اللي أعجبتك، ووين رحت.',ids:[]};}

/* ---------- page ---------- */
const V=views.khutak;
const TV=document.createElement('section');TV.className='view';TV.dataset.view='trip';TV.dataset.tab='-1';V.insertAdjacentElement('afterend',TV);views.trip=TV;
V.innerHTML='<div class="scroll"><div class="page g6" id="khPage"></div></div><div class="fade"></div>';
TV.innerHTML='<div class="scroll"><div class="page g6" id="khTrip"></div></div><div class="fade"></div>';
let FILTER='all',ANS=null,CUR=null,ENDQ=null;
const star='<img class="kh-star" src="img/suhail-star.png" alt="">';
const factsLine=t=>[nVisits(t.visits.length),t.spend!=null?AR(t.spend)+' ر.س':''].filter(Boolean).join(' · ');
/* «ل» before «ال» drops the alef: للرياض */
const to=c=>c.startsWith('ال')?'لل'+c.slice(2):'ل'+c;
function cover(t,big){const res=local();
  return '<article class="kh-cover'+(big?'':' small')+'"><button type="button" class="kh-hit" data-ktrip="'+t.key+'" data-ended="'+(t.ended?1:0)+'" aria-label="'+(res?'طلعاتك في ':'رحلة ')+CN[t.city]+'، '+t.period+'، '+factsLine(t)+'"></button>'+
    '<img src="img/hero-'+t.city+'.jpg" alt="" decoding="async"><span class="kh-badge gp">'+t.period+'</span>'+(t.ended||res?'':'<span class="kh-badge gp live">مستمرة</span>')+
    '<span class="kh-city sw" aria-hidden="true">'+CK[t.city]+'</span><span class="kh-facts">'+factsLine(t)+'</span></article>';}
function actions(t){const res=local();let a='';
  if(t.ended||res)a='<button type="button" class="kh-b main" data-krecap="'+t.key+'">'+star+(res?'استرجع طلعاتك':'استرجع رحلتك')+'</button>';
  else if(ENDQ===t.key)return '<div class="kh-end" role="group" aria-label="خلصت زيارتك؟"><b>خلصت زيارتك '+to(CN[t.city])+'؟</b><button type="button" class="kh-b main" data-kend-yes="'+t.key+'">إيه، انتهت</button><button type="button" class="kh-b" data-kend-no>لسه مستمرة</button></div>';
  else a='<button type="button" class="kh-b" data-kend="'+t.key+'">خلصت الرحلة؟</button>';
  return '<div class="kh-acts">'+a+'<button type="button" class="kh-b" data-kguide="'+t.key+'">'+icon('go','s16')+'دلّ غيرك</button></div>';}
const moneyTag=v=>typeof v.spend==='number'?(v.spend===0?'بدون صرف':AR(v.spend)+' ر.س'):'';
function pc(k,sub,vid){return '<button type="button" class="kh-pc" data-kp="'+k+'"'+(vid?' data-kv="'+vid+'"':'')+' aria-haspopup="dialog"><img src="'+img(k)+'" alt="" loading="lazy" decoding="async"><span class="kh-pn sw">'+esc(nm(k))+'</span>'+(sub?'<span class="kh-ps">'+sub+'</span>':'')+'<span class="kh-more" aria-hidden="true">+</span></button>';}
function places(){const vs=visits(),by=new Map();vs.slice().reverse().forEach(v=>{if(!by.has(v.id))by.set(v.id,[]);by.get(v.id).push(v);});
  const liked=[...by].filter(([,a])=>a.some(v=>v.mood==='liked')),again=[...by].filter(([,a])=>a.some(v=>v.again));
  if(FILTER==='liked'&&!liked.length||FILTER==='again'&&!again.length)FILTER='all';
  const list=FILTER==='liked'?liked:FILTER==='again'?again:[...by];
  const chip=(f,l)=>'<button type="button" class="chip'+(FILTER===f?' on':'')+'" aria-pressed="'+(FILTER===f)+'" data-kf="'+f+'">'+l+'</button>';
  return '<section class="stack g3" aria-labelledby="khPl"><h2 class="kh-h sw" id="khPl">أماكنك</h2>'+(liked.length||again.length?'<div class="row g2 kh-filters" role="group" aria-label="عرض الأماكن">'+chip('all','الكل')+(liked.length?chip('liked','أعجبتك'):'')+(again.length?chip('again','تزورها من جديد'):'')+'</div>':'')+
    '<div class="kh-grid">'+list.map(([k,a])=>pc(k,[CN[a[0].city],a.length>1?nVisits(a.length):moneyTag(a[0])].filter(Boolean).join(' · '))).join('')+'</div></section>';}
function askBox(){let a='';
  if(ANS)a='<div class="kh-answer" aria-live="polite"><p>'+star+'<span>'+esc(ANS.text)+'</span></p>'+(ANS.ids.length?'<div class="kh-ids">'+ANS.ids.map(k=>'<button type="button" class="chip" data-kopen="'+k+'">'+esc(nm(k))+'</button>').join('')+'</div>':'')+(ANS.note?'<small>'+ANS.note+'</small>':'')+'</div>';
  return '<section class="stack g2" aria-labelledby="khAskT"><h2 class="kh-h sw" id="khAskT">اسأل سهيل عن خطاك</h2><form class="kh-ask">'+star+'<input name="q" autocomplete="off" enterkeyhint="send" aria-label="اسأل سهيل عن خطاك" placeholder="وش أعجبني في جدة؟"><button type="submit" aria-label="أرسل">'+icon('back','s20')+'</button></form>'+
    '<div class="row g2 kh-filters">'+['كم صرفت؟','وش أعجبني؟','اقترح لي شي يشبهها'].map(s=>'<button type="button" class="chip" data-kq="'+s+'">'+s+'</button>').join('')+'</div>'+a+'</section>';}
function render(){const box=$('#khPage');if(!box)return;const ts=trips(),res=local();
  const pend=read('suhail.jour.'+R.cityId(),{}).pend;
  let h='<header class="stack g1"><h1 class="t-title sw">خطاك</h1><p class="kh-tag">كل خطوة لها حكاية.</p></header>';
  if(pend&&X[pend.id])h+='<div class="kh-pend">'+star+'<span><b>رحت '+esc(nm(pend.id))+'؟</b><small>ما أحسبها زيارة إلا إذا أكدت.</small></span><button type="button" class="kh-b main" data-kconfirm="'+pend.id+'">جاوب</button></div>';
  if(!ts.length)h+='<div class="kh-empty">'+star+'<h2 class="sw">ما عندك زيارات بعد</h2><p>اضغط «دلّني» على مكان، ولما ترجع أكّد لي إنك رحت.</p><button type="button" class="kh-b main" data-go="home">شوف الأماكن</button></div>';
  else h+='<section class="stack g3" aria-labelledby="khT"><h2 class="kh-h sw" id="khT">'+(res?'طلعاتك':'رحلاتك')+'</h2>'+ts.map((t,i)=>'<div class="stack g2">'+cover(t,i<2)+actions(t)+'</div>').join('')+'</section>'+places()+askBox();
  if(ts.some(t=>t.visits.some(v=>v.demo)))h+='<div class="kh-demo"><span>فيه زيارات تجريبية للعرض.</span><button type="button" class="j-link" data-kclear>امسحها</button></div>';
  box.innerHTML=h;}
let CURV=[];
function renderTrip(){let t=trip(CUR);const box=$('#khTrip');
  if(!t){t=trips().find(x=>x.visits.some(v=>CURV.includes(v.vid)));if(t)CUR=t.key;}
  if(!t){box.innerHTML='';CUR=null;if(current==='trip')show('khutak',false);return;}
  CURV=t.visits.map(v=>v.vid);const res=local();
  const ord=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع'];
  box.innerHTML='<div class="row g3"><button class="ib glass rim press" data-back aria-label="رجوع">'+icon('back','s20')+'</button><h1 class="t-head sw">'+(res?'طلعاتك في ':'رحلتك في ')+CK[t.city]+'</h1></div>'+
    '<div class="stack g2">'+cover(t,true).replace(/<button type="button" class="kh-hit"[^>]*><\/button>/,'')+
    '<dl class="kh-stats"><div><dt>الأيام</dt><dd>'+AR(t.days.length)+'</dd></div><div><dt>الزيارات</dt><dd>'+AR(t.visits.length)+'</dd></div><div><dt>المسجل صرفه</dt><dd>'+(t.spend==null?'—':AR(t.spend)+' <small>ر.س</small>')+'</dd></div></dl>'+actions(t)+'</div>'+
    t.days.map((d,i)=>'<section class="stack g2"><h2 class="kh-day"><b class="sw">'+(res?date(d.at,{weekday:'long'}):'اليوم '+(ord[i]||AR(i+1)))+'</b><span>'+date(d.at,res?undefined:{weekday:'long',day:'numeric',month:'long'})+'</span></h2>'+
      d.visits.map(v=>pc(v.id,[kind(v.id),v.mood?MOOD[v.mood]:'',moneyTag(v)].filter(Boolean).join(' · '),v.vid).replace('class="kh-pc"','class="kh-pc row-c"')).join('')+'</section>').join('');}
function refresh(){render();if(CUR)renderTrip();}

/* ---------- focused memory card (grows from the tapped cover) ---------- */
const F=document.createElement('div');F.className='kh-focus';F.hidden=true;$('#screen').appendChild(F);
let FS=null; /* {k, only, edit, from, del} */
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function vBlock(v){
  if(FS.edit===v.vid)return '<form class="kh-edit" data-vid="'+v.vid+'"><fieldset><legend>كيف كانت؟</legend><div class="row g2">'+Object.keys(MOOD).map(m=>'<button type="button" class="chip'+(v.mood===m?' on':'')+'" aria-pressed="'+(v.mood===m)+'" data-ke="mood" data-w="'+m+'">'+MOOD[m]+'</button>').join('')+'</div></fieldset>'+
    '<label>كم صرفت تقريباً؟ (ر.س)<input name="spend" inputmode="decimal" maxlength="8" autocomplete="off" value="'+(typeof v.spend==='number'?v.spend:'')+'" placeholder="اتركه فاضي لو ما تدري"></label><p class="kh-err" id="khErr" role="alert"></p>'+
    '<label>ملاحظة لك<textarea name="note" rows="2" maxlength="140">'+esc(v.note||'')+'</textarea></label>'+
    '<label class="kh-check"><input type="checkbox" name="again"'+(v.again?' checked':'')+'> ودي أزوره من جديد</label>'+
    '<div class="row g2"><button type="button" class="kh-b main" data-ke="save">احفظ</button><button type="button" class="kh-b" data-ke="cancel">إلغاء</button><button type="button" class="kh-b danger" data-ke="del">'+(FS.del?'أكّد الحذف':'احذف الزيارة')+'</button></div></form>';
  return '<div class="kh-v"><p class="kh-when">'+date(v.at,{weekday:'long',day:'numeric',month:'long'})+' · '+time(v.at)+(v.demo?' <em>تجريبية</em>':'')+'</p><dl><div><dt>صرفت</dt><dd>'+(typeof v.spend==='number'?(v.spend===0?'ما صرفت شي':AR(v.spend)+' ر.س'):'<span>ما سجلت مبلغ</span>')+'</dd></div><div><dt>رأيك</dt><dd>'+(v.mood?MOOD[v.mood]:'<span>ما سجلت رأي</span>')+'</dd></div></dl>'+
    (v.again?'<p class="kh-again">ودك تزوره من جديد</p>':'')+(v.note?'<blockquote>'+esc(v.note)+'</blockquote>':'')+'<button type="button" class="kh-b" data-ke="edit" data-vid="'+v.vid+'">عدّل</button></div>';}
function drawFocus(){if(!FS)return;const k=FS.k,all=visits().filter(v=>v.id===k).reverse(),vs=FS.only?all.filter(v=>v.vid===FS.only):all;
  if(!vs.length){closeFocus();return;}
  F.innerHTML='<div class="kh-scrim" data-ke="close"></div><div class="kh-card" role="dialog" aria-modal="true" aria-labelledby="khFn"><div class="kh-fph"><img src="'+img(k)+'" alt=""><h2 class="sw" id="khFn">'+esc(nm(k))+'</h2><button type="button" class="kh-x gp" data-ke="close" aria-label="إغلاق">'+icon('close','s16')+'</button></div>'+
    '<div class="kh-fb"><p class="kh-kind">'+esc(kind(k))+(X[k].d?' · '+esc(X[k].d):'')+(all.length>1&&!FS.only?' · '+nVisits(all.length):'')+'</p>'+vs.map(vBlock).join('')+
    (FS.only&&all.length>1?'<button type="button" class="j-link" data-ke="all">كل زياراتك له ('+AR(all.length)+')</button>':'')+'<button type="button" class="kh-b wide" data-ke="place">صفحة المكان في سهيل</button></div></div>';}
function openFocus(el){FS={k:el.dataset.kp,only:el.dataset.kv||null,edit:null,from:el};drawFocus();F.hidden=false;
  const card=F.querySelector('.kh-card'),a=el.getBoundingClientRect(),b=card.getBoundingClientRect();F.classList.add('on');
  if(!RM())card.animate([{transform:'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+(a.width/b.width)+','+(a.height/b.height)+')',opacity:.6},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.32,.72,0,1)'});
  [V,TV].forEach(v=>v.setAttribute('inert',''));F.querySelector('.kh-x').focus({preventScroll:true});}
function closeFocus(){if(!FS)return;const from=FS.from;FS=null;F.classList.remove('on');[V,TV].forEach(v=>v.removeAttribute('inert'));
  setTimeout(()=>{if(!FS)F.hidden=true;},RM()?0:200);const sel=from&&'.view.on .kh-pc[data-kp="'+from.dataset.kp+'"]'+(from.dataset.kv?'[data-kv="'+from.dataset.kv+'"]':''),n=sel&&document.querySelector(sel);n&&n.focus({preventScroll:true});}
F.addEventListener('submit',e=>{e.preventDefault();F.querySelector('[data-ke=save]')?.click();});
F.addEventListener('click',e=>{const b=e.target.closest('[data-ke]');if(!b||!FS)return;const a=b.dataset.ke,form=b.closest('.kh-edit');
  if(a==='close')return closeFocus();
  if(a==='edit'){FS.edit=b.dataset.vid;FS.del=false;return drawFocus();}
  if(a==='cancel'){FS.edit=null;return drawFocus();}
  if(a==='all'){FS.only=null;return drawFocus();}
  if(a==='place'){const k=FS.k;closeFocus();return openPlace(k);}
  if(a==='mood'){const on=b.getAttribute('aria-pressed')!=='true';form.querySelectorAll('[data-ke=mood]').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});if(on){b.classList.add('on');b.setAttribute('aria-pressed','true');}return;}
  const vid=form.dataset.vid,all=J.visits(),v=all.find(x=>x.vid===vid);if(!v)return;
  if(a==='del'){if(!FS.del){FS.del=true;b.textContent='أكّد الحذف';return;}
    const marks=endMarks();if(marks.includes(vid)){const t=trips().find(x=>x.visits.some(y=>y.vid===vid)),i=t?t.visits.findIndex(y=>y.vid===vid):-1;if(i>0)store.set('suhail.khEnded',JSON.stringify(marks.concat(t.visits[i-1].vid)));}
    ANS=null;put(all.filter(x=>x.vid!==vid));toast('حذفنا الزيارة');FS.edit=null;J.reload();J.render();refresh();return drawFocus();}
  if(a==='save'){const raw=form.elements.spend.value.trim(),s=raw===''?null:J.parseSpend(raw);
    if(raw!==''&&s===null){form.querySelector('.kh-err').textContent='اكتب رقم بالريال، مثل ٨٥.';form.elements.spend.setAttribute('aria-invalid','true');form.elements.spend.setAttribute('aria-describedby','khErr');form.elements.spend.focus();return;}
    ANS=null;const m=form.querySelector('[data-ke=mood][aria-pressed=true]');v.spend=s;v.mood=m?m.dataset.w:null;v.note=form.elements.note.value.trim().slice(0,140);v.again=form.elements.again.checked;
    put(all);FS.edit=null;J.render();refresh();drawFocus();toast('حفظنا تعديلك');F.querySelector('.kh-x').focus({preventScroll:true});}});
document.addEventListener('keydown',e=>{if(!FS)return;if(e.key==='Escape'){e.stopImmediatePropagation();closeFocus();return;}
  if(e.key==='Tab'){const f=[...F.querySelectorAll('button,input,textarea')];if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}},true);

/* ---------- ask ---------- */
async function ask(q){q=q.trim();if(!q)return;
  const show1=a=>{ANS=a;render();const el=document.querySelector('.kh-answer');el&&el.scrollIntoView({block:'nearest',behavior:RM()?'auto':'smooth'});};
  if(window.__brain&&__brain.live()){show1({text:'سهيل يفكّر…',ids:[]});const r=await __brain.ask({surface:'khotak',text:q});if(r.cancelled)return;if(!r.unavailable)return show1({text:r.error?(r.text||r.msg):r.text,ids:r.ids||[]});}
  show1(answer(q));}

/* ---------- wiring ---------- */
V.addEventListener('submit',e=>{e.preventDefault();const i=e.target.elements.q;ask(i.value);});
document.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;
  if(!t('[data-view=khutak],[data-view=trip]'))return;
  const stop=()=>{e.preventDefault();e.stopPropagation();};
  if(b=t('[data-kp]')){stop();openFocus(b);}
  else if(b=t('[data-krecap]')){stop();window.__recap.open(trip(b.dataset.krecap),b);}
  else if(b=t('[data-kguide]')){stop();window.__guide.open(trip(b.dataset.kguide),b);}
  else if(b=t('[data-ktrip]')){stop();CUR=b.dataset.ktrip;renderTrip();window.__show('trip');}
  else if(b=t('[data-kf]')){stop();FILTER=b.dataset.kf;render();document.querySelector('[data-kf="'+FILTER+'"]')?.focus({preventScroll:true});}
  else if(b=t('[data-kend]')){stop();ENDQ=b.dataset.kend;refresh();}
  else if(t('[data-kend-no]')){stop();ENDQ=null;refresh();}
  else if(b=t('[data-kend-yes]')){stop();ENDQ=null;const t=trip(b.dataset.kendYes);if(t)store.set('suhail.khEnded',JSON.stringify(endMarks().concat(t.visits[t.visits.length-1].vid)));refresh();toast('ملخص رحلتك جاهز');}
  else if(b=t('[data-kconfirm]')){stop();J.ask(b.dataset.kconfirm);}
  else if(b=t('[data-kq]')){stop();ask(b.dataset.kq);}
  else if(b=t('[data-kopen]')){stop();openPlace(b.dataset.kopen);}
  else if(t('[data-kclear]')){stop();const d=t('.kh-demo');d.innerHTML='<span>نمسح الزيارات التجريبية؟ زياراتك اللي أكدتها تبقى.</span><button type="button" class="kh-b danger" data-kclear-yes>امسحها</button>';}
  else if(t('[data-kclear-yes]')){stop();put(J.visits().filter(v=>!v.demo));ANS=null;J.reload();J.render();refresh();toast('مسحنا البيانات التجريبية');}
},true);
/* the visit sheet sits outside خطاك: redraw once it closes */
$$('[data-sheetname=visit]').forEach(s=>new MutationObserver(()=>{if(!s.classList.contains('on')&&(current==='khutak'||current==='trip'))refresh();}).observe(s,{attributes:true,attributeFilter:['class']}));
const _s=show;show=function(id,push){if(FS)closeFocus();if(id==='khutak'){seed();ENDQ=null;render();}_s(id,push);if(id==='trip')renderTrip();};
window.__show=id=>show(id);
window.__kh={trips,trip,render:refresh,answer,facts,seed,visits,total,CN,CK,MOOD,kind,date,nVisits,nDays,nPlaces,img};
}
