/* D2 Journey: one mishwar state for plan, journey, home, place page, map and the brain.
   A visit exists only after the user says «إيه، رحت». No coordinates in the data, so ordering uses stop kind, published hours and neighbourhood only. */
{
const R=window.__r,AR=R.AR;
const cityId=()=>CITIES[WL.ci].id,cityN=()=>CITIES[WL.ci].n;
const inCity=k=>!!(X[k]&&X[k].real&&X[k].city===cityId());
const nm=k=>AGP[k].n;
const CATK={cafe:'كافيه',restaurant:'مطعم',event:'فعالية',tourism:'معلم'};
const kind=k=>(X[k].sub&&X[k].sub[0])||CATK[X[k].cat];
const meta=k=>esc(kind(k))+(X[k].d?' · '+esc(X[k].d):'');
const MOOD={liked:'أعجبتني',ok:'عادية',no:'ما ناسبتني'};
const STARTS={now:'الحين',asr:'العصر',night:'بالليل'};
const read=(k,d)=>{try{const v=JSON.parse(store.get(k)||'null');return v==null?d:v;}catch(e){return d;}};

/* ---------- state ---------- */
let ids=[],J={start:null,manual:false,st:{},pend:null},PROP=null,WANT=null,ADD=null,SHEET=null,tried={};
const IK=()=>'suhail.mish.'+cityId(),JK=()=>'suhail.jour.'+cityId();
function load(){const a=read(IK(),[]);ids=Array.isArray(a)?[...new Set(a.filter(inCity))]:[];
  const j=read(JK(),null),o=j&&typeof j==='object'?j:{};
  J={start:STARTS[o.start]?o.start:null,manual:!!o.manual,st:{},pend:o.pend&&inCity(o.pend.id)?{id:o.pend.id,asked:!!o.pend.asked}:null};
  /* a visit deleted from خطاك is no longer a visit here either */
  const have=new Set(visits().map(v=>v.vid));
  for(const k of ids)if(o.st&&o.st[k]&&o.st[k].s&&!(o.st[k].s==='visited'&&!have.has(o.st[k].vid)))J.st[k]=o.st[k];
  PROP=null;WANT=null;ADD=null;SHEET=null;tried={};}
function save(){store.set(IK(),JSON.stringify(ids));store.set(JK(),JSON.stringify(J));}
const visits=()=>{const v=read('suhail.visits',[]);return Array.isArray(v)?v.filter(x=>x&&x.id):[];};
const putVisits=v=>store.set('suhail.visits',JSON.stringify(v));
const status=k=>(J.st[k]&&J.st[k].s)||'planned';
const done=k=>status(k)==='visited'||status(k)==='skipped';
const pending=()=>ids.filter(k=>!done(k));
const next=()=>pending()[0]||null;
const MISH={get ids(){return ids;},get visited(){return ids.filter(k=>status(k)==='visited');},get skipped(){return ids.filter(k=>status(k)==='skipped');}};

/* ---------- ordering ---------- */
function baseDate(start){const d=new Date();if(start==='asr')d.setHours(16,0,0,0);else if(start==='night')d.setHours(20,0,0,0);return d;}
function ranks(h){if(h>=19||h<4)return{restaurant:0,event:1,cafe:2,tourism:3};if(h>=15)return{tourism:0,cafe:1,event:2,restaurant:3};
  if(h>=11)return{restaurant:0,cafe:1,tourism:2,event:3};return{cafe:0,tourism:1,event:2,restaurant:3};}
const hoursAt=(k,d)=>window.__dp&&__dp.state?__dp.state(k,d):'unknown';
const slotTime=(start,i)=>new Date(baseDate(start).getTime()+i*75*6e4);
function order(list,start){if(!start)return list.slice();const rk=ranks(baseDate(start).getHours()),left=list.slice(),out=[];
  while(left.length){const t=slotTime(start,out.length),prev=out.length?X[out[out.length-1]].d:null;let best=0,bs=1e9;
    left.forEach((k,i)=>{const s=rk[X[k].cat]*10+(hoursAt(k,t)==='closed'?1000:0)-(prev&&X[k].d===prev?1:0)+i*.01;if(s<bs){bs=s;best=i;}});
    out.push(left.splice(best,1)[0]);}
  return out;}
function why(list,i,start){const k=list[i],p=[];
  if(start){const h=hoursAt(k,slotTime(start,i));p.push(h==='open'?'دوامه المعلن يغطي وقتك':h==='closed'?'ممكن يكون مقفل وقتها':'دوامه غير مؤكد');}
  if(i&&X[list[i-1]].d&&X[list[i-1]].d===X[k].d)p.push('بنفس حي اللي قبله');
  return p.join(' · ');}
function reorder(){const fixed=ids.filter(done);ids=fixed.concat(order(pending(),J.start));}
const auto=()=>{if(J.start&&!J.manual)reorder();};

/* ---------- edits ---------- */
function add(k){if(!inCity(k)||ids.includes(k))return false;ids.push(k);PROP=null;auto();changed();return true;}
function remove(k){ids=ids.filter(x=>x!==k);delete J.st[k];if(J.pend&&J.pend.id===k)J.pend=null;if(!ids.length){J.start=null;J.manual=false;WANT=null;}changed();}
function move(k,d){const p=pending(),i=p.indexOf(k),n=i+d;if(i<0||n<0||n>=p.length)return;[p[i],p[n]]=[p[n],p[i]];ids=ids.filter(done).concat(p);J.manual=true;changed();}
function setStart(s){if(!STARTS[s])return;J.start=s;J.manual=false;reorder();changed();}
function clearAll(){ids=[];J={start:null,manual:false,st:{},pend:null};WANT=null;PROP=null;changed();}

/* ---------- suggestions (city data only, never added without the user) ---------- */
const WANTS={food:['restaurant','cafe'],sights:['tourism','event','cafe']};
function pick(cat,used,start,district){const t=slotTime(start||'now',0);
  const pool=R.keys(cityId(),cat).filter(k=>!used.includes(k));
  const sc=(k,i)=>(hoursAt(k,t)==='closed'?100:0)-(district&&X[k].d===district?2:0)-(hoursAt(k,t)==='open'?1:0)+i*.01;
  return pool.map((k,i)=>[k,sc(k,i)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])[0]||null;}
function propose(want,start){const out=[];for(const c of WANTS[want]){const k=pick(c,out,start,out.length?X[out[0]].d:null);if(k)out.push(k);}return order(out,start);}
function suggest(){const last=ids[ids.length-1]||null,c=last?X[last].cat:null;
  const want=c==='restaurant'?'cafe':c==='cafe'?'restaurant':'cafe';
  return pick(want,ids.concat(visits().map(v=>v.id)),'now',last?X[last].d:null);}
function swap(k){const used=ids.concat(tried[k]||[]);let n=pick(X[k].cat,used,J.start,X[k].d);
  if(!n){tried[k]=[];n=pick(X[k].cat,ids,J.start,X[k].d);}
  if(!n){toast('ما عندي بديل من نفس النوع');return null;}
  tried[n]=(tried[k]||[]).concat(k);ids[ids.indexOf(k)]=n;delete J.st[k];if(J.pend&&J.pend.id===k)J.pend=null;changed();return n;}

/* ---------- visit: دلّني → return → confirm ---------- */
function going(k){if(!inCity(k))return;J.pend={id:k,asked:false};if(ids.includes(k)&&!done(k))J.st[k]={s:'going'};
  save();setTimeout(()=>render(),0);}
function confirm(k){if(!inCity(k))return null;const cur=J.st[k],again=J.pend&&J.pend.id===k;
  if(cur&&cur.s==='visited'&&!again)return cur.vid;
  if(!ids.includes(k))ids.push(k);
  const vid=Date.now().toString(36)+Math.random().toString(36).slice(2,6),v=visits();
  v.push({vid,id:k,city:cityId(),at:new Date().toISOString(),mood:null,spend:null});putVisits(v);
  const was=ids.filter(x=>x!==k&&done(x));J.st[k]={s:'visited',vid};
  ids=was.concat(k,ids.filter(x=>x!==k&&!was.includes(x)));
  if(again)J.pend=null;changed();return vid;}
function notYet(k){if(J.pend&&J.pend.id===k)J.pend=null;if(status(k)==='going')delete J.st[k];changed();}
function skip(k){if(J.pend&&J.pend.id===k)J.pend=null;if(ids.includes(k)&&status(k)!=='visited')J.st[k]={s:'skipped'};changed();}
function feedback(vid,f){const v=visits(),x=v.find(y=>y.vid===vid);if(!x)return;if('mood' in f)x.mood=MOOD[f.mood]?f.mood:null;if('spend' in f)x.spend=f.spend;putVisits(v);changed();}
function parseSpend(s){const t=String(s==null?'':s).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫','.');
  return /^\d{1,5}(\.\d{1,2})?$/.test(t)?Number(t):null;}
const visitOf=k=>{const s=J.st[k];return s&&s.vid?visits().find(v=>v.vid===s.vid)||null:null;};
const visitLine=v=>v?[v.mood?MOOD[v.mood]:'',v.spend!=null?'صرفت '+AR(v.spend)+' ر.س':''].filter(Boolean).join(' · '):'';

/* ---------- the visit sheet (one question at a time) ---------- */
const btn=(j,label,cls,extra)=>'<button type="button" class="'+(cls||'chip')+'" data-j="'+j+'"'+(extra||'')+'>'+label+'</button>';
const dirA=(k,label)=>'<a class="bp dp-cta j-dir" data-jdir="'+k+'" href="'+esc(__dp.nav(k))+'" target="_blank" rel="noopener">'+icon('go','s20 f')+label+'</a>';
function sheet(){const t=$('#visitTitle'),b=$('#visitBody');if(!t||!b)return;
  const s=SHEET||(J.pend?{step:0,k:J.pend.id}:null);
  if(!s||!inCity(s.k)){t.textContent='ما فيه زيارة تنتظر تأكيدك';b.innerHTML='<p class="t-body muted">لما تضغط «دلّني» وترجع، أسألك هنا.</p>';return;}
  const k=s.k;
  if(s.step===0&&status(k)==='visited'){t.textContent='رحت '+nm(k)+' مرة ثانية؟';
    b.innerHTML='<p class="t-cap muted">عندي لك زيارة مسجلة هنا. أسجّل وحدة جديدة بس إذا رحت مرة ثانية.</p>'+btn('vyes','إيه، زيارة جديدة','bp j-wide')+btn('vno','لا، نفس الزيارة','bs j-wide');return;}
  if(s.step===0){t.textContent='رحت '+nm(k)+'؟';
    b.innerHTML='<p class="t-cap muted">ما أتتبع موقعك، فأنت اللي تأكد لي.</p>'+btn('vyes','إيه، رحت','bp j-wide')+'<div class="j-row">'+btn('vno','لسه','bs')+btn('vskip','تخطّيت المكان','bs')+'</div>';return;}
  if(s.step===1){t.textContent='كيف كانت '+nm(k)+'؟';
    b.innerHTML='<p class="t-cap muted" role="status">سجّلت زيارتك.</p><div class="j-row">'+Object.keys(MOOD).map(m=>btn('mood',MOOD[m],'bs',' data-w="'+m+'"')).join('')+'</div>'+btn('fskip','تخطّي','j-link');return;}
  if(s.step===2){const v=visits().find(x=>x.vid===s.vid);t.textContent='كم صرفت تقريباً؟';
    b.innerHTML='<label class="j-spend"><span class="t-cap muted">بالريال، للي دفعته أنت. اختياري.</span><input id="jSpend" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" maxlength="8" value="'+(v&&v.spend!=null?v.spend:'')+'" aria-describedby="jSpendErr"></label><p id="jSpendErr" class="t-cap j-err" role="alert"></p>'+btn('spend','سجّل المبلغ','bp j-wide')+btn('sskip','ما أدري، تخطّي','j-link');return;}
  const n=next(),sg=n?null:suggest(),k2=n||sg;
  t.textContent=k2?'ودك نكمّل؟':'خلّصت مشوارك';
  b.innerHTML=(k2?'<button type="button" class="li press" data-j="open" data-k="'+k2+'"><img src="img/'+AGP[k2].img+'.jpg" alt=""><span class="txt"><span class="t-cap muted">'+(n?'المحطة الجاية':'اقتراح مني، مو مضاف')+'</span><b class="t-sub sw">'+esc(nm(k2))+'</b><span class="t-cap muted">'+meta(k2)+'</span></span></button>'+dirA(k2,'دلّني')+
     '<div class="j-row">'+(n?btn('swap','غيّر المحطة','bs',' data-k="'+n+'"'):btn('add','أضفها لمشواري','bs',' data-k="'+sg+'"'))+btn('brain','كمّل مع سهيل','bs')+'</div>':'<p class="t-body muted">تقدر تضيف محطة ثانية متى ما ودك.</p>')+btn('done','خلاص كذا','j-link');}
visitStep=function(){sheet();};
function ask(k){SHEET={step:0,k};if(J.pend&&J.pend.id===k){J.pend.asked=true;save();}openSheet('visit');}
const busy=()=>current==='splash'||current==='hello'||current==='welcome';
function askPend(){if(J.pend&&!J.pend.asked&&inCity(J.pend.id)&&!busy())ask(J.pend.id);}
let hid=false,blurAt=0;
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')hid=true;else if(hid){hid=false;blurAt=0;askPend();}});
window.addEventListener('blur',()=>{blurAt=Date.now();});
window.addEventListener('focus',()=>{if(blurAt&&Date.now()-blurAt>4000)askPend();blurAt=0;});
/* opened from an older entry point: never show a stale step */
document.addEventListener('click',e=>{if(e.target.closest('[data-sheet=visit]'))SHEET=null;},true);
/* every «دلّني» (place page, cards, journey) only remembers where you were heading */
document.addEventListener('click',e=>{const a=e.target.closest('[data-jdir],.dp-cta,[data-dir]');if(!a)return;
  const k=a.dataset.jdir||a.dataset.dir||(a.closest('#plBar')?a.closest('#plBar').dataset.k:PL.k);going(k);},true);
$$('[data-sheetname=maps] .rrow').forEach(b=>{b.removeAttribute('data-go');b.removeAttribute('data-toast');b.setAttribute('data-close','');});

/* ---------- plan screen ---------- */
const PV=views.plan,JV=views.journey;
const back='<button class="ib glass rim press" data-back aria-label="رجوع">'+icon('back','s20')+'</button>';
PV.innerHTML='<div class="scroll"><div class="page g4"><div class="row g3">'+back+'<h1 class="t-head sw">مشوارك اليوم</h1></div><div id="jPlan" class="stack g4"></div></div></div><div class="fade"></div><div class="bar" id="jBar"></div>';
const say=(h,cls)=>'<div class="ag-say '+(cls||'')+'"><img src="img/suhail-star.png" alt=""><span>'+h+'</span></div>';
const askTime=()=>'<div class="j-ask stack g2">'+say('متى ناوي تبدأ؟')+'<div class="j-row" role="group" aria-label="وقت البداية">'+Object.keys(STARTS).map(s=>btn('start',STARTS[s],'chip',' data-w="'+s+'"')).join('')+'</div></div>';
const stopCard=(k,label,extra)=>'<button type="button" class="li press" data-place="'+k+'"><img src="img/'+AGP[k].img+'.jpg" alt=""><span class="txt">'+(label?'<span class="t-cap muted">'+label+'</span>':'')+'<b class="t-sub sw">'+esc(nm(k))+'</b><span class="t-cap muted">'+meta(k)+'</span>'+(extra?'<span class="t-cap muted">'+extra+'</span>':'')+'</span></button>';
const act=(j,k,label,aria,off)=>'<button type="button" class="chip" data-j="'+j+'" data-k="'+k+'" aria-label="'+aria+' '+esc(nm(k))+'"'+(off?' disabled':'')+'>'+label+'</button>';
function addBox(){if(!ADD)return btn('addopen','أضف محطة','bs j-wide');
  const cats=['cafe','restaurant','tourism','event'].filter(c=>R.keys(cityId(),c).length),list=R.keys(cityId(),ADD).filter(k=>!ids.includes(k));
  return '<section id="jAdd" class="stack g2" aria-label="أضف محطة"><div class="j-row" role="group" aria-label="نوع المحطة">'+cats.map(c=>btn('addcat',CATK[c],'chip'+(c===ADD?' on':''),' data-w="'+c+'" aria-pressed="'+(c===ADD)+'"')).join('')+'</div>'+
    (list.length?list.slice(0,6).map(k=>'<div class="j-mi">'+stopCard(k)+act('add',k,'أضف','أضف')+'</div>').join(''):'<p class="t-cap muted">كلها في مشوارك.</p>')+btn('addclose','إغلاق','j-link')+'</section>';}
function renderPlan(){const box=$('#jPlan'),bar=$('#jBar');let h='';
  if(!ids.length){
    if(PROP){h=say('هذا اقتراحي في '+esc(cityN())+' ('+STARTS[PROP.start]+'). ما أضيفه إلا إذا اعتمدته.')+'<div id="jProp" class="stack g2">'+PROP.ids.map((k,i)=>'<div class="j-stop" data-prop="'+k+'">'+stopCard(k,'',why(PROP.ids,i,PROP.start))+'<div class="j-row">'+act('pswap',k,'بدّلها','بدّل')+act('prm',k,'احذفها','احذف')+'</div></div>').join('')+'</div>'+btn('reset','غيّر طلبي','j-link');}
    else if(WANT&&!J.start){h=askTime();}
    else h='<div class="j-ask stack g2">'+say('وش ودك يكون مشوارك؟')+'<div class="j-row">'+btn('want','قهوة وأكل','chip',' data-w="food"')+btn('want','معالم وفعاليات','chip',' data-w="sights"')+btn('want','أختار بنفسي','chip',' data-w="self"')+'</div></div>';
    if(!PROP&&(ADD||WANT==='self'))h+=addBox();
    bar.innerHTML=PROP?btn('approve','اعتمد المشوار','bp j-wide'):'';}
  else{const p=pending();
    if(p.length>1&&!J.start&&!J.manual)h+=askTime();
    else if(J.manual)h+=say('هذا ترتيبك أنت. أقدر أرتّبه لك حسب الوقت والدوام.')+(J.start?btn('auto','خلّ سهيل يرتّبها','chip j-self'):askTime());
    else if(J.start)h+=say('رتّبتها على إنك تبدأ '+STARTS[J.start]+'، حسب نوع المحطة والدوام المعلن والحي. ما أحسب مسافات الطريق.')+btn('retime','غيّر الوقت','chip j-self');
    h+='<div id="brMish" class="stack g3">'+ids.map((k,i)=>{const s=status(k),pi=p.indexOf(k);
      return '<div class="j-stop" data-stop="'+k+'">'+stopCard(k,s==='visited'?'زرتها':s==='skipped'?'تخطّيتها':'المحطة '+AR(i+1),s==='visited'?visitLine(visitOf(k)):s==='skipped'?'':why(ids,i,J.start))+
        '<div class="j-row">'+(pi>=0?act('up',k,'قدّمها','قدّم',pi===0)+act('down',k,'أخّرها','أخّر',pi===p.length-1):'')+act('rm',k,'إزالة','أزل')+'</div></div>';}).join('')+'</div>'+
      '<p class="t-cap muted">الإضافة مو زيارة ولا صرف.</p>'+addBox()+(p.length?'':btn('clear','ابدأ مشوار جديد','j-link'));
    bar.innerHTML=btn('begin',p.length&&ids.length>p.length?'كمّل المشوار':'ابدأ المشوار','bp j-wide');}
  box.innerHTML=h;}

/* ---------- journey screen ---------- */
JV.innerHTML='<div class="scroll"><div class="page g4"><div class="row g3">'+back+'<h1 class="t-head sw">كمّل مشوارك</h1></div><div class="sheet j-body"><p class="t-body muted" id="jSub"></p><div id="jNext" class="stack g2"></div>'+
  '<section id="brJ" class="br-j"><button class="bs br-jgo" type="button"><img src="img/suhail-star.png" alt="">كمّل مشواري مع سهيل</button><div class="br-jo" aria-live="polite"></div></section><div class="tl"></div><div id="jMore" class="j-row"></div></div></div></div>';
function renderJourney(want){const n=want&&inCity(want)?want:next(),inList=n&&ids.includes(n);
  $('#jSub').textContent=inList?'المحطة '+AR(ids.indexOf(n)+1)+' من '+AR(ids.length)+'.':ids.length?(next()?'':'خلّصت محطاتك.'):'ما عندك محطات بعد. اطلب من سهيل يقترح لك.';
  $('#jNext').innerHTML=n?stopCard(n,inList?'المحطة الجاية':'اقتراح مني، مو مضاف')+dirA(n,'دلّني على '+esc(nm(n)))+'<div class="j-row">'+(inList?btn('ask','رحت؟ أكّد','bs',' data-k="'+n+'"')+btn('swap','غيّر المحطة','bs',' data-k="'+n+'"')+btn('skipnow','تخطّها','bs',' data-k="'+n+'"'):btn('add','أضفها لمشواري','bs',' data-k="'+n+'"'))+'</div>':'';
  JV.querySelector('.tl').innerHTML=ids.map((k,i)=>{const s=status(k),on=k===n,v=s==='visited'?visitOf(k):null;
    return '<div class="stop"><span class="dot'+(on?' j-on':'')+(s==='skipped'?' j-off':'')+'">'+(s==='visited'?icon('check','s16'):AR(i+1))+'</span>'+stopCard(k,s==='visited'?'زرتها':s==='skipped'?'تخطّيتها':on?'المحطة الجاية':'',v?visitLine(v):'')+(v?'<div class="j-row">'+act('edit',k,'عدّل رأيك أو المبلغ','عدّل تقييم')+'</div>':'')+'</div>';}).join('');
  $('#jMore').innerHTML=(ids.length?btn('map','شوف مشوارك على الخريطة','bs j-wide'):'')+btn('plan',ids.length?'رتّب أو عدّل المشوار':'ابدأ مشوارك','bs j-wide');}

/* ---------- home entry + place page button ---------- */
const HE=document.createElement('section');HE.id='jHome';HE.hidden=true;$('#homeBody').insertAdjacentElement('beforebegin',HE);
function renderHomeCard(){const p=J.pend,n=next();HE.hidden=!p&&!n;
  HE.innerHTML=p?'<div class="j-home glass rim"><img src="img/suhail-star.png" alt=""><span><b>رحت '+esc(nm(p.id))+'؟</b><small>أكّد لي وأقترح اللي بعده.</small></span>'+btn('ask','جاوب','chip',' data-k="'+p.id+'"')+'</div>':
    n?'<div class="j-home glass rim"><img src="img/suhail-star.png" alt=""><span><b>كمّل مشوارك</b><small>الجاية: '+esc(nm(n))+'</small></span>'+btn('journey','كمّل','chip')+'</div>':'';}
function placeBtn(){const k=PL.k,top=views.place.querySelector('.dp-top');if(!top||!inCity(k))return;const has=ids.includes(k);
  let b=top.querySelector('.j-addp');if(!b){b=document.createElement('button');b.type='button';top.appendChild(b);}
  b.className='chip j-addp';b.dataset.j=has?'plan':'add';b.dataset.k=k;b.innerHTML=has?icon('check','s16')+'في مشوارك':icon('route','s16')+'أضف لمشواري';}
const _rp=renderPlace;renderPlace=function(k){_rp(k);placeBtn();};

/* ---------- render ---------- */
let mapDirty=false;
function render(n){renderPlan();renderJourney(n);renderHomeCard();placeBtn();
  if(window.__rmap){if(current==='map')__rmap.refresh();else mapDirty=true;}}
function changed(){save();render();}
const _sh=show;show=function(id,push){_sh(id,push);if(id==='map'&&mapDirty&&window.__rmap){mapDirty=false;__rmap.refresh();}};

document.addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(!b||b.disabled)return;const a=b.dataset.j,k=b.dataset.k,w=b.dataset.w,s=SHEET;
  const step=(n,more)=>{SHEET=Object.assign({},s,{step:n},more);sheet();};
  switch(a){
  case 'want':WANT=w;if(w==='self')ADD='cafe';else if(J.start)PROP={want:w,start:J.start,ids:propose(w,J.start)};renderPlan();break;
  case 'start':if(ids.length)setStart(w);else{J.start=w;if(WANT&&WANT!=='self')PROP={want:WANT,start:w,ids:propose(WANT,w)};save();renderPlan();}break;
  case 'retime':J.start=null;J.manual=false;save();if(pending().length>1)renderPlan();else{renderPlan();$('#jPlan').insertAdjacentHTML('afterbegin',askTime());}break;
  case 'auto':J.manual=false;reorder();changed();break;
  case 'reset':PROP=null;WANT=null;J.start=null;save();renderPlan();break;
  case 'approve':if(PROP){ids=PROP.ids.slice();J.start=PROP.start;J.manual=false;PROP=null;WANT=null;changed();toast('اعتمدنا مشوارك');}break;
  case 'pswap':{const n=pick(X[k].cat,PROP.ids,PROP.start,X[k].d);if(n){PROP.ids[PROP.ids.indexOf(k)]=n;renderPlan();}else toast('ما عندي بديل من نفس النوع');break;}
  case 'prm':PROP.ids=PROP.ids.filter(x=>x!==k);if(!PROP.ids.length){PROP=null;WANT=null;}renderPlan();break;
  case 'addopen':ADD='cafe';renderPlan();break;
  case 'addclose':ADD=null;renderPlan();break;
  case 'addcat':ADD=w;renderPlan();break;
  case 'add':if(add(k)){toast('أضفنا '+nm(k)+' لمشوارك');if($('[data-sheetname=visit].on'))sheet();}break;
  case 'up':move(k,-1);break;
  case 'down':move(k,1);break;
  case 'rm':remove(k);toast('أزلناه من مشوارك');break;
  case 'clear':clearAll();break;
  case 'begin':case 'journey':show('journey');break;
  case 'plan':show('plan');break;
  case 'open':closeSheets();openPlace(k);break;
  case 'map':window.__rmap&&__rmap.mish();break;
  case 'ask':ask(k);break;
  case 'swap':if(swap(k)&&$('[data-sheetname=visit].on'))sheet();break;
  case 'skipnow':skip(k);break;
  case 'edit':{const v=visitOf(k);if(v){SHEET={step:1,k,vid:v.vid};openSheet('visit');}break;}
  case 'vyes':if(s&&s.step===0){const vid=confirm(s.k);step(1,{vid});}break;
  case 'vno':if(s){const was=status(s.k)==='visited';notYet(s.k);closeSheets();toast(was?'تمام، زيارتك الأولى محفوظة':'تمام، تبقى في خطتك');}break;
  case 'vskip':if(s){const was=ids.includes(s.k);skip(s.k);if(was)step(3);else closeSheets();}break;
  case 'mood':feedback(s.vid,{mood:w});step(2);break;
  case 'fskip':step(2);break;
  case 'spend':{const v=parseSpend($('#jSpend').value);if(v===null){$('#jSpendErr').textContent='اكتب رقم بالريال، مثل ٨٥.';$('#jSpend').focus();return;}feedback(s.vid,{spend:v});step(3);break;}
  case 'sskip':step(3);break;
  case 'brain':closeSheets();show('journey');$('#brJ .br-jgo').click();break;
  case 'done':closeSheets();SHEET=null;break;
  }});

const _ac=applyCity;applyCity=function(){_ac();load();render();};
/* a reload after «دلّني» is a return too: ask once the home screen is up */
function boot(n){if(current==='home')return askPend();if(n<40)setTimeout(()=>boot(n+1),300);}
setTimeout(()=>boot(0),600);
load();render();
window.__j={name:nm,MISH,add,remove,move,setStart,order,next,suggest,going,confirm,notYet,skip,feedback,parseSpend,status,visits,visitOf,ask,render,reload:load,get start(){return J.start;}};
}
