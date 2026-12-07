/* D2 Agent: Suhail's brain. Camp guide pp.10-12,14: Brain (claude.use("sample")) + Instructions (verbatim, names swapped, see d1/brain-prompts.md) + Knowledge (the selected city's places only) + Tools that really change the UI.
   Outside Claude (no sample / not granted) every surface degrades to the same local constraint filter, labelled as a demo; it never claims a search or a read that did not happen. */
{
const R=window.__r,AR=R.AR;
const CN={riyadh:'الرياض',jeddah:'جدة',makkah:'مكة'};
const cityId=()=>CITIES[WL.ci].id,cityN=()=>CITIES[WL.ci].n;
const nz=s=>String(s==null?'':s).replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const dg=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const CATK={cafe:'كافيه',restaurant:'مطعم',event:'فعالية',tourism:'معلم'};
const CATA={cafe:/قهو|كافي|كوفي|حلا|حلوي/,restaurant:/مطعم|مطاعم|عشا|غدا|فطور|اكل|اكلات/,event:/فعالي|حفل|معرض|ماراثون|مباراه|عرض/,tourism:/معلم|معالم|متحف|سياح|تراث|تاريخ|زياره|مشي|ممشي/};

/* ---------- instructions: camp guide p.14 «تعليمات جارك», names swapped only (see brain-prompts.md) ---------- */
const INSTR=`أنت "سهيل"، مرشد مرح داخل تطبيق "سهيل". تساعد السياح الداخليين يلقون كافيهات ومطاعم وفعاليات ومعالم قريبة تناسب ذوقهم.
استخدم المعلومات اللي في المعرفة بس.
رد بلغة المستخدم، وبعربي سعودي بسيط إذا كتب بالعربي.
خل الجواب 4 جمل بالكثير، وبعدين اسأل سؤال متابعة واحد.
تكلم عن كافيهات ومطاعم وفعاليات ومعالم المدينة بس.
إذا ما تعرف شي، قل "ما أدري" ولا تخمّن.
إذا طلب المستخدم يضيف مكان لمشواره بوضوح، أضفه له بأداة add_to_mishwar وأكّد له.
إذا طلب المستخدم يحفظ مكان بوضوح، احفظه له بأداة save_place وأكّد له.
إذا طلب المستخدم يفتح مكان بوضوح، افتحه له بأداة open_place وأكّد له.
إذا طلب المستخدم يكمّل مشواره بوضوح، كمّله له بأداة continue_journey وأكّد له.`;
/* data-format notes: they describe the knowledge fields, they are not behaviour rules */
const LEGEND=`شرح حقول المعرفة:
- «متوسط_صرف_الشخص»: تقدير صرف الشخص الواحد في المكان كله، وهو ليس سعر صنف ولا سعر منيو. «سعر_الدخول»: للفعاليات والمعالم. «حالة_السعر» تقول مدى تأكده. غير موجود = السعر غير متوفر.
- المعرفة ما فيها أسعار أصناف، ولا مسافات، ولا موقف المستخدم، ولا مواقف سيارات، ولا مراجعات مباشرة. إذا سُئلت عنها قل إنها غير متوفرة عندك.
- «يمدحون» و«ينتقدون» ملخص مراجعات مخزّن مع المكان، وليس بحثاً حياً.
- أداة search_places هي البحث الوحيد: ما تقول إنك بحثت إلا إذا استدعيتها فعلاً.
- المعرفة أماكن هذه المدينة فقط. ما تذكر مكاناً من خارجها.`;

/* ---------- knowledge: only the selected city's places ---------- */
const STAT={estimated:'تقدير',unverified:'غير مؤكد',published_ticket:'سعر تذكرة منشور',archived_check_before_display:'من مصدر قديم ويحتاج تأكيد'};
const keysOf=c=>R.keys(c||cityId());
function spendOf(k){const E=X[k];if(E.low==null||E.spendStatus==='unknown'||E.spendStatus==null&&!E.real)return null;
  const lab=(E.cat==='event'||E.cat==='tourism')?'سعر_الدخول':'متوسط_صرف_الشخص';
  const v=E.high&&E.high!==E.low?Math.round(E.low)+'–'+Math.round(E.high)+' ر.س':(E.low===0?'مجاني':'حوالي '+Math.round(E.low)+' ر.س');
  return{lab,v,st:STAT[E.spendStatus]||'غير مؤكد',low:E.low,high:E.high};}
function rec(k,full){const E=X[k],P=AGP[k],sp=spendOf(k),o={id:k,الاسم:P.n,النوع:CATK[E.cat]||E.cat};
  if(E.sub&&E.sub.length)o.المطبخ_أو_الطابع=E.sub.join('، ');
  if(E.d)o.الحي=E.d;if(sp){o[sp.lab]=sp.v;o.حالة_السعر=sp.st;}
  if(E.hours)o.الدوام=E.hours;if(E.feats&&E.feats.length)o.يناسب=E.feats.join('، ');
  if(E.items&&E.items.length)o.أبرز_ما_فيه=E.items.join('، ');
  if(typeof E.r==='number')o.التقييم=E.r;
  if(full){if(E.about)o.عن_المكان=E.about;if(E.pos&&E.pos.length)o.يمدحون=E.pos.join('، ');if(E.neg&&E.neg.length)o.ينتقدون=E.neg.join('، ');
    o.فيه_منيو=!!E.menuUrl;o.فيه_حجز_رسمي=!!E.reserveUrl;o.فيه_هاتف=!!E.tel;if(E.checked)o.آخر_تحقق=E.checked;}
  else if(E.about)o.عن_المكان=String(E.about).slice(0,110);
  return o;}
const knowledge=()=>keysOf().map(k=>rec(k,false));

/* ---------- constraint search (shared by Claude's search_places tool and the local fallback) ---------- */
const CUIS=[[/ايطالي|بيتزا|باستا/,'إيطالي'],[/ياباني|سوشي|روباتا/,'ياباني'],[/برجر|برغر|برقر|بركر/,'برجر'],[/بحري|سمك|شرمب|ربيان|سي فود/,'بحري'],[/نجدي/,'نجدي'],[/حجازي/,'حجازي'],[/سعودي|كبسه|مندي/,'سعودي'],[/لبناني/,'لبناني'],[/تركي/,'تركي'],[/ستيك/,'ستيك'],[/مشاوي|كباب|شوي/,'مشاوي'],[/فرنسي/,'فرنسي'],[/متوسطي/,'متوسطي'],[/امريكي/,'أمريكي'],[/بيروفي/,'بيروفي'],[/شرق اوسطي|مصري/,'شرق أوسطي']];
const cuisineKey=t=>{const n=nz(t);const h=CUIS.find(([re])=>re.test(n));return h?h:null;};
const subText=k=>nz(((X[k].sub||[]).join(' '))+' '+AGP[k].n+' '+(X[k].en||''));
function cuisineOk(k,cu){const h=cuisineKey(cu);return h?h[0].test(subText(k)):subText(k).includes(nz(cu));}
function search(a){a=a||{};const c=cityId();let pool=keysOf(c),notes=[],excl=0;
  const cat=a.category?Object.keys(CATA).find(x=>x===a.category||CATA[x].test(nz(a.category))):null;
  if(cat)pool=pool.filter(k=>X[k].cat===cat);
  if(a.cuisine)pool=pool.filter(k=>cuisineOk(k,a.cuisine));
  if(a.fits){const f=nz(a.fits).replace(/^ال/,'');pool=pool.filter(k=>nz((X[k].feats||[]).join(' ')).includes(f.replace(/ات$|ين$/,'').slice(0,5)));}
  if(a.open_late){const n=pool.length;pool=pool.filter(k=>X[k].hours&&R.LATE.test(X[k].hours));if(n&&pool.length<n)notes.push('الدوام المتأخر مأخوذ من المعلن، ويحتاج تأكيد');}
  if(a.max_spend!=null&&a.max_spend!==''){const m=Number(dg(a.max_spend));
    pool=pool.filter(k=>{const s=spendOf(k);if(!s){excl++;return false;}return s.low<=m;});
    if(excl)notes.push(excl+' مكان بدون سعر معروف استُبعد من حدّ الصرف');}
  if(a.text){const toks=nz(a.text).split(/\s+/).filter(w=>w.length>2);
    if(toks.length){const sc=k=>{const h=nz(JSON.stringify(rec(k,true)));return toks.filter(w=>h.includes(w)).length;};const withS=pool.map(k=>[k,sc(k)]).filter(x=>x[1]>0);if(withS.length)pool=withS.sort((x,y)=>y[1]-x[1]).map(x=>x[0]);else if(!a.cuisine&&!cat)pool=[];}}
  if(a.max_spend!=null&&a.max_spend!=='')pool.sort((x,y)=>spendOf(x).low-spendOf(y).low);
  const avail=a.cuisine?[...new Set(keysOf(c).filter(k=>X[k].cat==='restaurant').flatMap(k=>X[k].sub||[]))]:undefined;
  return{ids:pool,notes,excluded:excl,available:avail};}
/* why a place matches this search, from real fields only */
function whyOf(k,a){a=a||{};const E=X[k],p=[],s=spendOf(k);
  if(a.cuisine&&E.sub&&E.sub.length)p.push('مطبخ '+E.sub.slice(0,2).join(' و'));
  if(a.max_spend!=null&&a.max_spend!==''&&s)p.push((s.lab==='سعر_الدخول'?'الدخول ':'صرف الشخص ')+s.v+(s.st==='تقدير'?' (تقدير)':' ('+s.st+')'));
  if(a.fits&&E.feats&&E.feats.length)p.push('يناسب '+E.feats.filter(f=>nz(f).includes(nz(a.fits).replace(/^ال/,'').slice(0,4))).slice(0,1).join('')||E.feats[0]);
  if(a.open_late&&E.hours)p.push('دوامه المعلن يمتد متأخر');
  if(!p.length){if(E.pos&&E.pos.length)p.push('يمدحون فيه '+E.pos.slice(0,2).join(' و'));else if(E.feats&&E.feats.length)p.push('يناسب '+E.feats.slice(0,2).join(' و'));else if(E.sub&&E.sub.length)p.push(E.sub.slice(0,2).join(' · '));}
  return p.join(' · ');}

/* ---------- mishwar state (one list for map/chat/place; saved per city) ---------- */
const MK=()=>'suhail.mish.'+cityId();
const MISH={ids:[],visited:[]};
function mishLoad(){try{MISH.ids=JSON.parse(store.get(MK())||'[]').filter(k=>X[k]&&X[k].real&&X[k].city===cityId());}catch(e){MISH.ids=[];}MISH.visited=[];}
function mishSave(){try{store.set(MK(),JSON.stringify(MISH.ids));}catch(e){}}
function renderMish(){try{jRender();}catch(e){}const pv=$('[data-view=plan]');if(!pv)return;let box=$('#brMish');
  if(!box){const tl=pv.querySelector('.tl');if(!tl)return;box=document.createElement('section');box.id='brMish';box.className='br-mish';tl.insertAdjacentElement('afterend',box);}
  box.hidden=!MISH.ids.length;if(!MISH.ids.length){box.innerHTML='';return;}
  box.innerHTML='<h2 class="t-sub sw">أضفتها لمشوارك</h2><p class="t-cap muted">بطلبك أنت. الإضافة مو زيارة ولا صرف.</p>'+MISH.ids.map(k=>'<div class="br-mi"><button class="li press" data-place="'+k+'"><img src="img/'+AGP[k].img+'.jpg" alt=""><span class="txt"><b class="t-sub sw">'+esc(AGP[k].n)+'</b><span class="t-cap muted">'+esc((X[k].sub&&X[k].sub[0])||CATK[X[k].cat])+(X[k].d?' · '+esc(X[k].d):'')+'</span></span></button><button class="chip" data-brrm="'+k+'" aria-label="أزل '+esc(AGP[k].n)+' من مشواري">إزالة</button></div>').join('');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-brrm]');if(!b)return;MISH.ids=MISH.ids.filter(k=>k!==b.dataset.brrm);mishSave();renderMish();toast('أزلناه من مشوارك');});

/* ---------- state of the brain ---------- */
const BR={sample:null,tools:false,tier:'default',hist:{},ctl:{},ready:false,last:{}};
const live=()=>!!(BR.sample&&BR.tools);
function boot(){if(BR.ready)return;BR.ready=true;
  if(!(window.claude&&claude.use))return;
  Promise.resolve(claude.use('sample')).then(async s=>{if(!s)return;BR.sample=s;try{const l=await s.limits();BR.tools=!!(l&&l.tools);}catch(e){BR.tools=false;}}).catch(()=>{});}
boot();
const reset=surf=>{delete BR.hist[surf+':'+cityId()];};

/* ---------- tools (really change the UI) ---------- */
const inCity=k=>X[k]&&X[k].real&&X[k].city===cityId();
function mkTools(ctx){const T=ctx.trace,L=ctx.later;
  const need=id=>{id=String(id||'');if(!inCity(id))throw new Error('معرّف مكان غير صحيح أو من مدينة ثانية: '+id);return id;};
  return[
  {name:'search_places',description:'يبحث في أماكن المدينة المختارة بالشروط ويرجع المطابق فقط مع أسبابه. استدعِه دائماً قبل ترشيح مكان عند أي طلب فيه نوع مكان أو مطبخ أو ميزانية أو مناسبة أو دوام. إذا رجع count=0 فمعناه ما فيه مطابق مؤكد: قل ذلك وعرض بدائل من available_cuisines ولا تخفف الشرط بنفسك.',
   inputSchema:{type:'object',properties:{category:{type:'string',description:'cafe أو restaurant أو event أو tourism (اختياري)'},cuisine:{type:'string',description:'نوع المطبخ كما قاله المستخدم مثل إيطالي أو بحري'},max_spend:{type:'number',description:'أقصى متوسط صرف للشخص بالريال'},fits:{type:'string',description:'لمن يناسب: العائلات، الأصدقاء، المذاكرة...'},open_late:{type:'boolean'},text:{type:'string',description:'كلمات حرة للمطابقة عند الحاجة'}}},
   execute:a=>{const r=search(a),res=r.ids.slice(0,6).map(k=>Object.assign(rec(k,false),{سبب_المطابقة:whyOf(k,a)}));
     ctx.search={a,ids:r.ids};T.push({tool:'search_places',label:'بحثت في أماكن '+cityN()+': '+AR(r.ids.length)+(r.ids.length===1?' نتيجة':' نتائج')});
     const o={count:r.ids.length,results:res};if(r.notes.length)o.ملاحظات=r.notes;if(a&&a.cuisine&&!r.ids.length){o.available_cuisines=r.available;o.ملاحظة='ما فيه مطابق مؤكد لهذا الشرط في '+cityN()+'.';}return o;}},
  {name:'ask_about_place',description:'يرجع كل ما نعرفه عن مكان واحد (عن المكان، يمدحون/ينتقدون، الدوام، الصرف للشخص، المنيو والحجز). استدعِه عند أي سؤال عن مكان بعينه. ما فيه أسعار أصناف ولا مواقف ولا مسافات.',
   inputSchema:{type:'object',properties:{place_id:{type:'string'}},required:['place_id']},
   execute:a=>{const k=need(a.place_id);ctx.about=k;T.push({tool:'ask_about_place',label:'قرأت معلومات '+AGP[k].n});return rec(k,true);}},
  {name:'add_to_mishwar',description:'يضيف مكاناً من المعرفة إلى مشوار المستخدم. يُستدعى فقط عند طلب صريح للإضافة.',
   inputSchema:{type:'object',properties:{place_id:{type:'string'}},required:['place_id']},
   execute:a=>{const k=need(a.place_id);if(MISH.ids.includes(k))return{ok:false,reason:'موجود في المشوار من قبل',name:AGP[k].n};
     MISH.ids.push(k);mishSave();renderMish();T.push({tool:'add_to_mishwar',label:'أضفت '+AGP[k].n+' لمشوارك',id:k});toast('أضفنا '+AGP[k].n+' لمشوارك');return{ok:true,name:AGP[k].n,mishwar_count:MISH.ids.length};}},
  {name:'save_place',description:'يحفظ مكاناً في محفوظات المستخدم. يُستدعى فقط عند طلب صريح للحفظ.',
   inputSchema:{type:'object',properties:{place_id:{type:'string'}},required:['place_id']},
   execute:a=>{const k=need(a.place_id);R.save(k,true);T.push({tool:'save_place',label:'حفظت '+AGP[k].n,id:k});return{ok:true,name:AGP[k].n};}},
  {name:'open_place',description:'يفتح صفحة المكان للمستخدم. يُستدعى فقط عند طلب صريح للفتح.',
   inputSchema:{type:'object',properties:{place_id:{type:'string'}},required:['place_id']},
   execute:a=>{const k=need(a.place_id);L.push(()=>openPlace(k));T.push({tool:'open_place',label:'فتحت صفحة '+AGP[k].n,id:k});return{ok:true,name:AGP[k].n,note:'تُفتح الصفحة بعد ردك'};}},
  {name:'continue_journey',description:'يرجع حالة مشوار المستخدم (المحطات المضافة، ما تأكدت زيارته) ويقترح المحطة التالية من أماكن المدينة. الإضافة للمشوار ليست زيارة.',
   execute:()=>{const planned=MISH.ids.map(k=>({id:k,name:AGP[k].n,زيارة_مؤكدة:MISH.visited.includes(k)}));const left=MISH.ids.filter(k=>!MISH.visited.includes(k));
     let next=left[0]||null,why='محطة أضفتها قبل';
     if(!next){const hasFood=MISH.ids.some(k=>X[k].cat==='restaurant'),hasCafe=MISH.ids.some(k=>X[k].cat==='cafe');const want=hasCafe&&!hasFood?'restaurant':'cafe';const pool=keysOf().filter(k=>X[k].cat===want&&!MISH.ids.includes(k));next=pool[0]||null;why='ما فيه محطات مضافة بعد، فهذا اقتراح مكمّل';}
     ctx.journey=next;ctx.jcalled=true;T.push({tool:'continue_journey',label:next?'جهّزت محطتك الجاية: '+AGP[next].n:'ما فيه محطة جاية بعد',id:next});L.push(()=>{if(current!=='journey')show('journey');});
     return{محطات_المشوار:planned,المحطة_المقترحة:next?Object.assign(rec(next,false),{سبب:why}):null,ملاحظة:'ما فيه تتبع لموقع المستخدم: الزيارة ما تتأكد إلا بإقراره.'};}}
  ];}

/* ---------- ask ---------- */
function stateBlock(surf,place,lastIds){const lines=[];
  lines.push('المشوار الحالي: '+(MISH.ids.map(k=>AGP[k].n+' ('+k+')').join('، ')||'فاضي'));
  const sv=(()=>{try{return JSON.parse(store.get('suhail.saved')||'[]').filter(inCity);}catch(e){return[];}})();
  lines.push('المحفوظات: '+(sv.map(k=>AGP[k].n+' ('+k+')').join('، ')||'لا شيء'));
  if(place)lines.push('المستخدم يتصفح الآن صفحة المكان: '+AGP[place].n+' ('+place+')، فأي «هو/هذا/المكان» يقصد به هذا المكان.');
  if(lastIds&&lastIds.length)lines.push('آخر ما عرضته عليه بالترتيب: '+lastIds.map((k,i)=>AR(i+1)+'. '+AGP[k].n+' ('+k+')').join('، '));
  lines.push('نقطة انطلاق المستخدم: غير محددة. السطح الحالي: '+({home:'شريط البحث في الرئيسية',chat:'محادثة سهيل',place:'سؤال عن المكان',journey:'كمّل المشوار'}[surf]||surf));
  return lines.join('\n');}
const clean=t=>String(t).replace(/\*\*|__|`/g,'').replace(/^[ \t]*[-*][ \t]+/gm,'• ').replace(/^#+[ \t]*/gm,'').trim();
const mentioned=(text,pool)=>{const t=nz(text),hits=[];pool.forEach(k=>{const n=nz(AGP[k].n);if(n.length<2)return;const i=t.indexOf(n);if(i>=0)hits.push([i,k]);});return hits.sort((a,b)=>a[0]-b[0]).map(h=>h[1]);};
const ERR={rate_limited:'كثرت الطلبات علينا. جرّب بعد شوي.',session_expired:'انتهت جلستك في Claude. سجّل دخولك مرة ثانية.',upstream_error:'انقطع الاتصال أثناء الرد. جرّب مرة ثانية.',empty_completion:'ما وصلني رد. جرّب تصيغ السؤال بشكل ثاني.',refused:'ما أقدر أجاوب على هذا.',prompt_too_large:'الطلب طويل. اختصره.'};

async function brainAsk(o){const surf=o.surface,hk=surf+':'+cityId()+(o.place?':'+o.place:''),ctx={trace:[],later:[],search:null};
  if(BR.ctl[surf])BR.ctl[surf].abort();const ctl=BR.ctl[surf]=new AbortController();
  const h=BR.hist[hk]||(BR.hist[hk]={turns:[],lastIds:[]});
  const lead=INSTR+'\n\nالمدينة: '+cityN()+'\nالمعرفة (أماكن '+cityN()+' فقط):\n'+JSON.stringify(knowledge())+'\n\n'+LEGEND+'\n\nحالة التطبيق:\n'+stateBlock(surf,o.place,h.lastIds);
  const turns=[{role:'user',content:lead}].concat(h.turns.slice(-8),[{role:'user',content:o.text}]);
  /* the leading turn and the first history turn are both «user»: the platform reads consecutive user turns as one */
  BR.last={surf,text:o.text,at:Date.now()};
  try{
    const r=await BR.sample(turns,{signal:ctl.signal,cache:false,modelTier:BR.tier,tools:mkTools(ctx),onText:u=>{if(u.text&&u.text!=='Thinking...'&&o.onText)o.onText(clean(u.text));}});
    if(BR.ctl[surf]!==ctl)return{cancelled:true};
    const text=clean(r.text);h.turns.push({role:'user',content:o.text},{role:'assistant',content:text});
    const pool=ctx.search?ctx.search.ids:keysOf();let ids=mentioned(text,keysOf());
    if(!ids.length&&ctx.about)ids=[ctx.about];
    ids=ids.slice(0,3);h.lastIds=ids.length?ids:h.lastIds;
    const why={};ids.forEach(k=>{why[k]=whyOf(k,ctx.search&&ctx.search.a);});
    ctx.later.forEach(f=>{try{f();}catch(e){}});
    if(ctx.jcalled)jOut(text,ctx.journey,ctx.trace);
    return{text,ids,why,trace:ctx.trace,truncated:r.truncated,journey:ctx.journey,jcalled:ctx.jcalled,search:ctx.search&&ctx.search.a};
  }catch(e){
    if(e&&e.code==='cancelled')return{cancelled:true};
    if(e&&(e.code==='not_granted'||e.code==='sampling_disabled'||e.code==='not_declared'||e.code==='capability_disabled'||e.code==='tools_unavailable')){BR.sample=null;return{unavailable:true,text:e.text||''};}
    return{error:true,text:(e&&e.text)||'',msg:ERR[e&&e.code]||'تعذّر الرد الحين. جرّب مرة ثانية.',trace:ctx.trace};}
}

/* ---------- local fallback: the same constraint filter, labelled as a demo, never claims a read or a live search ---------- */
function parse(t){const n=dg(nz(t)),a={};const cu=cuisineKey(n);if(cu)a.cuisine=cu[1];
  const cat=Object.keys(CATA).find(x=>CATA[x].test(n));if(cat&&cat!=='restaurant'||(cat==='restaurant'&&!a.cuisine))a.category=cat;
  const m=n.match(/(?:اقل من|اقل|تحت|حدود|ما يزيد عن|لا يزيد عن|بحدود|max)\s*(\d{2,4})/)||n.match(/(\d{2,4})\s*(?:ريال|ر\.?س|sar)?\s*(?:او اقل|فاقل|للشخص)/);if(m)a.max_spend=+m[1];
  if(/عايل|عائل|اطفال|اولاد/.test(n))a.fits='العائلات';else if(/اصدقاء|شله|ربع/.test(n))a.fits='الأصدقاء';else if(/مذاكر|دراس|شغل|عمل/.test(n))a.fits='المذاكرة';
  if(/متاخر|يقفل متاخر|بعد 12|بعد ١٢|اخر الليل/.test(n))a.open_late=true;
  return a;}
function local(text,city){const a=parse(text);const keyn=Object.keys(a).filter(x=>x!=='category'||a.category);const constrained=!!(a.cuisine||a.max_spend!=null||a.fits||a.open_late);
  if(!constrained)return{constrained:false,a};
  const r=search(a);const cn=CN[city||cityId()]||cityN();
  let say;if(!r.ids.length){
    const what=a.cuisine?'خيار '+a.cuisine+' مؤكد':'مكان بهالشروط';
    say='ما عندي '+what+' في '+cn+' حالياً. يناسبك نوع ثاني؟';
    if(a.cuisine&&r.available&&r.available.length)say+=' المتوفر في '+cn+': '+r.available.slice(0,5).join('، ')+'.';
  }else say='لقيت '+(r.ids.length===1?'خياراً واحداً':AR(Math.min(r.ids.length,3))+' خيارات')+' تطابق طلبك في '+cn+(r.notes.length?'. '+r.notes.join('، ')+'.':'.');
  const ids=r.ids.slice(0,3),why={};ids.forEach(k=>why[k]=whyOf(k,a));
  return{constrained:true,a,ids,why,text:say,note:'وضع تجريبي: بدون عقل Claude، فالفرز بسيط من بيانات المدينة.'};}

/* ---------- shared UI helpers ---------- */
const traceHTML=t=>t&&t.length?'<div class="br-tr" aria-label="ما نفّذه سهيل">'+t.map(x=>'<span><svg class="ic s16" aria-hidden="true"><use href="#i-check"/></svg>'+esc(x.label)+'</span>').join('')+'</div>':'';
const NOTE_LIVE_OFF='بدون عقل Claude في هذا العرض: الرد من فرز محلي بسيط.';
function hasSample(){return BR.sample!==null;}

/* chat view (agAsk): replaces the canned INT replies */
{const log=$('#chatLog'),cs=$('#chatScroll'),form=$('#agForm');
 const bubble=t=>'<div class="ag-say ag-in"><img src="img/suhail-star.png" alt=""><span>'+esc(t).replace(/\n/g,'<br>')+'</span></div>';
 agAsk=async function(text){text=(text||'').trim();if(!text)return;
  if(AG.busy){AG.busy=false;}
  const intro=$('#chatIntro');if(!intro.hidden){intro.classList.add('leaving');setTimeout(()=>{intro.hidden=true;intro.classList.remove('leaving');},280);}
  log.insertAdjacentHTML('beforeend','<div class="msg me">'+esc(text)+'</div>');
  AG.busy=true;form.classList.add('busy');
  log.insertAdjacentHTML('beforeend','<div class="ag-work" id="agWorking"><img src="img/suhail-star.png" alt=""><span class="shimmer" id="agWT">'+(live()?'سهيل يفكّر…':'أرتّب لك الرد…')+'</span></div>');reveal($('#agWorking'));setState('think','سهيل يفكّر…');
  const done=(say,ids,why,trace,note)=>{const w=$('#agWorking');if(w)w.remove();AG.busy=false;form.classList.remove('busy');
   let h='<div class="stack g3" data-force="1">'+bubble(say)+traceHTML(trace);
   if(ids&&ids.length){h+=heroCard(ids[0],why[ids[0]]||'','الأنسب لك');if(ids.length>1)h+='<div class="ag-alts">'+ids.slice(1).map((k,i)=>altCard(k,why[k]||'بديل',i)).join('')+'</div>';
    h+='<div class="ag-follow ag-in"><button class="chip" data-bf="cheaper">أبغى أوفر</button><button class="chip" data-bf="add" data-k="'+ids[0]+'">أضفه لمشواري</button></div>';}
   if(note)h+='<p class="br-note t-cap muted">'+esc(note)+'</p>';
   log.insertAdjacentHTML('beforeend',h+'</div>');AG.lastBest=ids&&ids[0];setState('done','جاهز');setTimeout(()=>{if(!AG.busy)setState('','جاهز يساعدك');},1500);reveal(log.lastElementChild);};
  if(live()){const r=await brainAsk({surface:'chat',text,onText:t=>{const w=$('#agWT');if(w)w.textContent=t.length>60?'سهيل يكتب…':t;}});
   if(r.cancelled)return;
   if(r.error){done(r.text||r.msg,[],{},r.trace,null);return;}
   if(!r.unavailable)return done(r.text,r.ids,r.why,r.trace,null);}
  const l=local(text);
  if(l.constrained)return setTimeout(()=>done(l.text,l.ids,l.why,[],l.note),350);
  setTimeout(()=>done('أقدر أساعدك في كافيهات ومطاعم وفعاليات ومعالم '+cityN()+'. وش ودك فيه؟ مثلاً: «مطعم إيطالي بأقل من ١٠٠ للشخص».',[],{},[],NOTE_LIVE_OFF),350);};
 log.addEventListener('click',e=>{const b=e.target.closest('[data-bf]');if(!b)return;
  if(b.dataset.bf==='cheaper')agAsk('أبغى أوفر');
  else if(b.dataset.bf==='add'){const k=b.dataset.k;if(!MISH.ids.includes(k)){MISH.ids.push(k);mishSave();renderMish();}toast('أضفنا '+AGP[k].n+' لمشوارك');b.disabled=true;b.textContent='أُضيف';}},true);
 /* the baseline starter chips and follow chips send their text through the brain, never to canned replies */
 bindChat=function(b){b.addEventListener('click',()=>agAsk(b.textContent.trim()));};
 document.querySelectorAll('[data-chat]').forEach(b=>{if(!b.dataset.brb){b.dataset.brb=1;b.addEventListener('click',e=>{e.stopImmediatePropagation();agAsk(b.textContent.trim());},true);}});
 form.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();const q=$('#agQ').value.trim();if(!q)return;$('#agQ').value='';agAsk(q);},true);
}

/* place page (ask about the place): the real brain, answers stay with the place */
{const PA=answer;
 /* honest local answer: only from the place's own data; per-person spend is never a dish price (M18); no claim of reading reviews or searching (M14) */
 answer=function(k,q){const P=AGP[k],E=X[k],n=nz(q),s=spendOf(k);
  if(/سعر|بكم|كم (?:يكلف|تكلف|ياخذ)|تكلف|الاكل|برجر|بيتزا|صنف|طبق|وجبه|منيو|قايمه/.test(n)){
   if(s)return{t:'سعر الصنف نفسه ما هو متوفر عندي. اللي عندي '+(s.lab==='سعر_الدخول'?'سعر الدخول':'متوسط الصرف للشخص')+': '+s.v+' ('+s.st+').',s:['بيانات المكان'],c:s.st==='تقدير'?'تقديري':'غير مؤكد',a:E.menuUrl?['افتح المنيو','data-menu','menu']:null};
   return{t:'ما عندي سعر لهذا المكان. لا سعر صنف ولا متوسط صرف.',s:['بيانات المكان'],c:'غير متوفر',a:E.menuUrl?['افتح المنيو','data-menu','menu']:null};}
  if(/مواقف|موقف|سيار|باركنق|باركن/.test(n))return{t:'معلومة المواقف غير متوفرة عندي، فما أقدر أأكدها لك.',s:['بيانات المكان'],c:'غير متوفر'};
  if(/متى|يقفل|يفتح|دوام|ساعات|مفتوح/.test(n))return E.hours?{t:'الدوام المسجل عندي: '+E.hours+'.',s:['بيانات المكان'],c:'حسب المعلن',a:['دلّني','data-dir="'+k+'"','go']}:{t:'ما عندي دوام مسجل لهذا المكان.',s:['بيانات المكان'],c:'غير متوفر'};
  if(/عايل|عائل|اطفال|اولاد/.test(n)){const f=(E.feats||[]).some(x=>/عائل|اطفال/.test(nz(x)));return f?{t:'إيه، مسجل إنه يناسب العائلات.',s:['بيانات المكان'],c:'حسب المسجل'}:{t:'ما عندي ما يؤكد إنه يناسب العائلات.',s:['بيانات المكان'],c:'غير مؤكد'};}
  if(/حجز|احجز/.test(n))return E.reserveUrl?{t:'فيه رابط حجز رسمي.',s:['بيانات المكان'],c:'حسب المسجل',a:['افتح صفحة الحجز','data-toast="يفتح الصفحة الرسمية خارج سهيل"','ticket']}:{t:'ما عندي رابط حجز لهذا المكان.',s:['بيانات المكان'],c:'غير متوفر'};
  return{t:'ما أدري. هذا خارج اللي عندي عن المكان.',s:['بيانات المكان'],c:'غير متوفر'};};
 questions=function(k){const E=X[k],c=E.cat;const sp=spendOf(k);
  if(c==='cafe')return[sp?'كم الصرف تقريباً؟':'كم الصرف؟','يناسب المذاكرة؟','متى يقفل؟','وش أبرز ما فيه؟'];
  if(c==='restaurant')return[sp?'كم الصرف تقريباً؟':'كم الصرف؟',E.reserveUrl?'أقدر أحجز؟':'يقبل حجز؟','يناسب العائلة؟','متى يقفل؟'];
  return['كم سعر الدخول؟','متى يفتح؟','يناسب الأطفال؟','فيه تذكرة؟'];};
const aqNote='أجاوبك من معلومات المكان اللي عندي، وأقول لك لو شي غير متوفر.';
 const _r=renderPlace;renderPlace=function(k){_r(k);const p=document.querySelector('#aq .aq-head p');if(p)p.textContent=aqNote;
  const w=document.querySelector('#aq');if(w&&!live()&&!w.querySelector('.br-note'))w.querySelector('.aq-chips').insertAdjacentHTML('beforebegin','<p class="br-note t-cap muted">'+NOTE_LIVE_OFF+'</p>');};
 ask=function(q){q=(q||'').trim();if(!q)return;const k=PL.k,card=$('#aq'),log=$('#aqLog');
  log.querySelectorAll('.aq-work').forEach(x=>x.remove());PL.ts.forEach(clearTimeout);PL.ts=[];
  while(log.querySelectorAll('.aq-q').length>2){log.firstElementChild.remove();while(log.firstElementChild&&!log.firstElementChild.classList.contains('aq-q'))log.firstElementChild.remove();}
  log.insertAdjacentHTML('beforeend','<p class="aq-q">'+esc(q)+'</p>');
  const w=document.createElement('p');w.className='aq-work';w.textContent=live()?'سهيل يفكّر…':'أراجع معلومات المكان…';log.appendChild(w);card.classList.add('busy');
  const sc=views.place.querySelector('.scroll');const into=el=>{const d=el.getBoundingClientRect().bottom-($('#screen').getBoundingClientRect().bottom-110);if(d>0)sc.scrollBy({top:d,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};into(w);
  const fin=(html)=>{w.remove();card.classList.remove('busy');log.insertAdjacentHTML('beforeend',html);into(log.lastElementChild);};
  const loc=()=>{const r=answer(k,q);fin('<div class="aq-a"><p>'+esc(r.t)+'</p><div class="aq-src"><span class="tag soon">'+esc(r.c)+'</span>'+r.s.map(x=>'<span class="tag tint">'+esc(x)+'</span>').join('')+'</div>'+(r.a?'<button class="bp press" '+r.a[1]+'>'+icon(r.a[2],'s20'+(r.a[2]==='go'?' f':''))+r.a[0]+'</button>':'')+'</div>');};
  if(!live()){PL.ts.push(setTimeout(loc,500));return;}
  ask_brain(k,q,w,fin,loc);};
 async function ask_brain(k,q,w,fin,loc){const r=await brainAsk({surface:'place',place:k,text:q,onText:t=>{if(PL.k===k)w.textContent=t.length>50?'سهيل يكتب…':t;}});
  if(r.cancelled)return;
  if(r.unavailable)return loc();
  if(r.error)return fin('<div class="aq-a"><p>'+esc(r.text||r.msg)+'</p><button class="bp" data-retry="'+esc(q)+'">حاول مرة ثانية</button></div>');
  fin('<div class="aq-a"><p>'+esc(r.text).replace(/\n/g,'<br>')+'</p>'+traceHTML(r.trace)+'</div>');}
}

/* journey: one state (MISH) drives plan, chat and the journey screen. The journey screen lists only the user's own stops; nothing is «visited» until the user says so (no canned «done» stop). */
const KIND=k=>(X[k].sub&&X[k].sub[0])||CATK[X[k].cat];
const defNext=()=>MISH.ids.find(k=>!MISH.visited.includes(k))||null;
function jRender(next){const J=$('[data-view=journey]');if(!J)return;if(next===undefined)next=defNext();
  const sh=J.querySelector('.sheet'),sub=sh&&sh.querySelector('.t-body'),tl=sh&&sh.querySelector('.tl'),imgs=J.querySelectorAll('.map img');
  if(sub)sub.textContent=next?'المحطة الجاية: '+AGP[next].n+'.':(MISH.ids.length?'كل محطاتك مؤكدة الزيارة.':'ما عندك محطات بعد. اطلب من سهيل يضيف لك أو يقترح.');
  if(imgs[0])imgs[0].style.display='none';
  if(imgs[1]){imgs[1].style.display=next?'':'none';if(next)imgs[1].src='img/'+AGP[next].img+'.jpg';}
  const lab=[...J.querySelectorAll('.map span')].find(s=>/·/.test(s.textContent)&&/د$/.test(s.textContent.trim()));if(lab)lab.style.display='none';
  const pill=[...J.querySelectorAll('span,div,b')].find(s=>s.children.length===0&&/^المحطة\s/.test(s.textContent.trim())&&/من/.test(s.textContent));if(pill)pill.textContent=MISH.ids.length?'مشوارك: '+AR(MISH.ids.length)+(MISH.ids.length===1?' محطة':' محطات'):'مشوارك فاضي';
  if(tl)tl.innerHTML=MISH.ids.map(k=>{const on=k===next;return '<div class="stop"><span class="dot" style="'+(on?'background:#fff;border:2px solid var(--navy)':'')+'"></span><button class="li press" data-place="'+k+'"><img src="img/'+AGP[k].img+'.jpg" alt=""><span class="txt">'+(on?'<span class="t-cap muted">المحطة الجاية</span>':'')+'<b class="t-sub sw">'+esc(AGP[k].n)+'</b><span class="t-cap muted">'+esc(KIND(k))+(X[k].d?' · '+esc(X[k].d):'')+'</span></span></button></div>';}).join('')+
   '<div class="stop row between" style="min-height:24px"><span class="dot" style="background:transparent;border:2px dashed rgba(29,31,66,.35)"></span><span class="faint t-body" style="font-size:14px">'+(MISH.ids.length?'بعده؟':'ابدأ مشوارك')+'</span><button class="navy" data-go="plan" style="border:none;background:none;font-weight:700;cursor:pointer;font-size:13px;min-height:44px">رتّب باقي المشوار</button></div>';
  const jb=sh&&sh.querySelector(':scope > div:last-child');if(jb&&window.__dp)jb.innerHTML=next?'<a class="bp" style="display:flex;justify-content:center;width:100%" href="'+esc(__dp.nav(next))+'" target="_blank" rel="noopener">دلّني على '+esc(AGP[next].n)+'</a>':'';}
function jOut(say,next,trace,note){const out=$('#brJ .br-jo');if(!out)return;
  out.innerHTML='<div class="ag-say"><img src="img/suhail-star.png" alt=""><span>'+esc(say).replace(/\n/g,'<br>')+'</span></div>'+traceHTML(trace)+(note?'<p class="br-note t-cap muted">'+esc(note)+'</p>':'');jRender(next);}
function mountJourney(){const J=$('[data-view=journey]');if(!J||$('#brJ'))return;const sh=J.querySelector('.sheet');if(!sh)return;
  const box=document.createElement('section');box.id='brJ';box.className='br-j';box.innerHTML='<button class="bp br-jgo" type="button"><img src="img/suhail-star.png" alt="">كمّل مشواري مع سهيل</button><div class="br-jo" aria-live="polite"></div>';
  const tl=sh.querySelector('.tl');tl?tl.insertAdjacentElement('beforebegin',box):sh.appendChild(box);
  box.querySelector('.br-jgo').addEventListener('click',async()=>{const out=box.querySelector('.br-jo');
   out.innerHTML='<p class="br-wait shimmer">سهيل يفكّر…</p>';
   if(live()){const r=await brainAsk({surface:'journey',text:'كمّل مشواري',onText:t=>{const wt=out.querySelector('.br-wait');if(wt)wt.textContent=t.length>50?'سهيل يكتب…':t;}});
    if(r.cancelled)return;if(r.error)return jOut(r.text||r.msg,undefined,r.trace);if(!r.unavailable){if(!r.jcalled)jOut(r.text,undefined,r.trace);return;}}
   const nx=defNext()||keysOf().find(k=>X[k].cat==='cafe'&&!MISH.ids.includes(k))||null;
   jOut(nx?(MISH.ids.length?'محطتك الجاية من مشوارك: '+AGP[nx].n+'.':'ما عندك محطات مضافة بعد. اقتراح مكمّل: '+AGP[nx].n+'.'):'ما عندي محطة أقترحها الحين.',nx,[],NOTE_LIVE_OFF);});}

const _ac=applyCity;applyCity=function(){_ac();mishLoad();renderMish();BR.hist={};const ip=document.querySelector('#chatIntro p');if(ip)ip.textContent='أدلّك على الأنسب لك في '+cityN()+'، وأرتّب معك مشوارك.';};
mountJourney();mishLoad();renderMish();{const ip=document.querySelector('#chatIntro p');if(ip)ip.textContent='أدلّك على الأنسب لك في '+cityN()+'، وأرتّب معك مشوارك.';}
window.__brain={open:k=>openPlace(k),go:v=>show(v),live,ask:brainAsk,local,search,parse,reset,MISH,knowledge,INSTR,LEGEND,rec,mkTools,whyOf,renderMish,get BR(){return BR;},setSample(s,t){BR.sample=s;BR.tools=t!==false;BR.ready=true;},hasSample,traceHTML,NOTE_LIVE_OFF};
}
