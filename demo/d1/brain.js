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
- «دقائق_بالسيارة_تقدير»: تقدير من نقطة الانطلاق في العرض وليس تتبعاً؛ «الأقرب» يعني الأقل دقائق.
- المعرفة ما فيها أسعار أصناف، ولا موقف المستخدم، ولا مواقف سيارات، ولا مراجعات مباشرة. إذا سُئلت عنها قل إنها غير متوفرة عندك.
- «يمدحون» و«ينتقدون» ملخص مراجعات مخزّن مع المكان، وليس بحثاً حياً.
- أداة search_places هي البحث الوحيد: ما تقول إنك بحثت إلا إذا استدعيتها فعلاً.
- المعرفة أماكن هذه المدينة فقط. ما تذكر مكاناً من خارجها.
- «طلبه الحالي» في حالة التطبيق يبقى سارياً في المتابعة («الأقرب»، «أرخص»): لا تغيّر النوع ولا المطبخ إلا إذا غيّرهم المستخدم.
- إذا عرضت بديلاً لا يطابق الطلب، قل صراحة إنه بديل ووش اختلافه.`;

/* ---------- knowledge: only the selected city's places ---------- */
const STAT={estimated:'تقدير',unverified:'غير مؤكد',published_ticket:'سعر تذكرة منشور',archived_check_before_display:'من مصدر قديم ويحتاج تأكيد'};
const keysOf=c=>R.keys(c||cityId());
function spendOf(k){const E=X[k];if(E.low==null||E.spendStatus==='unknown'||E.spendStatus==null&&!E.real)return null;
  const lab=(E.cat==='event'||E.cat==='tourism')?'سعر_الدخول':'متوسط_صرف_الشخص';
  const v=E.high&&E.high!==E.low?Math.round(E.low)+'–'+Math.round(E.high)+' ر.س':(E.low===0?'مجاني':'حوالي '+Math.round(E.low)+' ر.س');
  return{lab,v,st:STAT[E.spendStatus]||'غير مؤكد',low:E.low,high:E.high};}
function rec(k,full){const E=X[k],P=AGP[k],sp=spendOf(k),o={id:k,الاسم:P.n,النوع:CATK[E.cat]||E.cat,دقائق_بالسيارة_تقدير:P.t};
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
const CUIS=[[/ايطالي|ايتالي|italian|pizza|pasta|بيتزا|باستا/,'إيطالي'],[/ياباني|سوشي|روباتا|japanese|sushi/,'ياباني'],[/برجر|برغر|برقر|بركر|burger/,'برجر'],[/بحري|سمك|شرمب|ربيان|سي فود|seafood/,'بحري'],[/نجدي|najd/,'نجدي'],[/حجازي/,'حجازي'],[/سعودي|كبسه|مندي/,'سعودي'],[/لبناني|lebanese/,'لبناني'],[/تركي/,'تركي'],[/ستيك|steak/,'ستيك'],[/مشاوي|كباب|شوي/,'مشاوي'],[/فرنسي/,'فرنسي'],[/متوسطي/,'متوسطي'],[/امريكي/,'أمريكي'],[/بيروفي/,'بيروفي'],[/شرق اوسطي|مصري/,'شرق أوسطي']];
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
    if(excl)notes.push((excl===1?'مكان واحد':excl===2?'مكانين':AR(excl)+(excl<11?' أماكن':' مكان'))+' بدون سعر معروف خارج حدّ الصرف');}
  if(a.text){const toks=nz(a.text).split(/\s+/).filter(w=>w.length>2);
    if(toks.length){const sc=k=>{const h=nz(JSON.stringify(rec(k,true)));return toks.filter(w=>h.includes(w)).length;};const withS=pool.map(k=>[k,sc(k)]).filter(x=>x[1]>0);if(withS.length)pool=withS.sort((x,y)=>y[1]-x[1]).map(x=>x[0]);else if(!a.cuisine&&!cat)pool=[];}}
  if(a.max_spend!=null&&a.max_spend!=='')pool.sort((x,y)=>spendOf(x).low-spendOf(y).low);
  const avail=a.cuisine?[...new Set(keysOf(c).filter(k=>X[k].cat==='restaurant').flatMap(k=>X[k].sub||[]))]:undefined;
  return{ids:pool,notes,excluded:excl,available:avail};}
/* display form of a spend value: Arabic digits, and a range that reads right-to-left */
const arV=v=>AR(String(v).replace('–',' إلى '));
/* why a place matches this search, from real fields only */
function whyOf(k,a){a=a||{};const E=X[k],p=[],s=spendOf(k);
  if(a.cuisine&&E.sub&&E.sub.length)p.push('مطبخ '+E.sub.slice(0,2).join(' و'));
  if(a.max_spend!=null&&a.max_spend!==''&&s)p.push((s.lab==='سعر_الدخول'?'الدخول ':'صرف الشخص ')+arV(s.v)+' ('+s.st+')');
  if(a.fits&&E.feats&&E.feats.length)p.push('يناسب '+__fit(E.feats.find(f=>nz(f).includes(nz(a.fits).replace(/^ال/,'').slice(0,4)))||E.feats[0]));
  if(a.open_late&&E.hours)p.push('دوامه المعلن يمتد متأخر');
  if(!p.length){if(E.pos&&E.pos.length)p.push('يمدحون فيه '+E.pos.slice(0,2).join(' و'));else if(E.feats&&E.feats.length)p.push('يناسب '+E.feats.slice(0,2).map(__fit).join(' و'));else if(E.sub&&E.sub.length)p.push(E.sub.slice(0,2).join(' · '));}
  return p.join(' · ');}

/* ---------- mishwar state: one list owned by journey.js ---------- */
const J=window.__j,MISH=J.MISH;
const ST={planned:'مخطط',going:'طلب الاتجاهات، ما تأكدت الزيارة',visited:'تأكدت زيارته',skipped:'تخطّاه'};

/* ---------- state of the brain ---------- */
const BR={sample:null,tools:false,tier:'default',hist:{},ctl:{},state:'idle',why:null,p:Promise.resolve(),last:{}};
/* worth asking Claude: we have it, or the host has not answered yet */
const live=()=>!!BR.sample||BR.state==='connecting';
const off=why=>{BR.sample=null;BR.state='off';BR.why=why;console.info('[suhail] local brain: '+why);};
/* the consent prompt only appears on the first sample() call, so nothing here may rule Claude out early: limits() only decides about tools */
function boot(){if(!(window.claude&&claude.use))return off('no_runtime');
  BR.state='connecting';
  BR.p=Promise.resolve().then(()=>claude.use('sample')).then(async s=>{if(!s)return off('use=null');BR.sample=s;BR.state='on';
    try{const l=await s.limits();BR.tools=!(l&&l.tools===false);}catch(e){BR.tools=true;console.info('[suhail] limits() failed: '+((e&&e.code)||e));}}).catch(e=>off('use_rejected:'+((e&&e.code)||e)));}
boot();
const reset=surf=>{delete BR.hist[surf+':'+cityId()];delete MEM[memKey(surf)];};

/* ---------- tools (really change the UI) ---------- */
const inCity=k=>X[k]&&X[k].real&&X[k].city===cityId();
function mkTools(ctx){const T=ctx.trace,L=ctx.later;
  const need=id=>{id=String(id||'');if(!inCity(id))throw new Error('معرّف مكان غير صحيح أو من مدينة ثانية: '+id);return id;};
  return[
  {name:'search_places',description:'يبحث في أماكن المدينة المختارة بالشروط ويرجع المطابق فقط مع أسبابه. استدعِه دائماً قبل ترشيح مكان عند أي طلب فيه نوع مكان أو مطبخ أو ميزانية أو مناسبة أو دوام. إذا رجع count=0 فمعناه ما فيه مطابق مؤكد: قل ذلك وعرض بدائل من available_cuisines ولا تخفف الشرط بنفسك.',
   inputSchema:{type:'object',properties:{category:{type:'string',description:'cafe أو restaurant أو event أو tourism (اختياري)'},cuisine:{type:'string',description:'نوع المطبخ كما قاله المستخدم مثل إيطالي أو بحري'},max_spend:{type:'number',description:'أقصى متوسط صرف للشخص بالريال'},fits:{type:'string',description:'لمن يناسب: العائلات، الأصدقاء، المذاكرة...'},open_late:{type:'boolean'},sort:{type:'string',description:'near للأقرب أو cheap للأوفر'},text:{type:'string',description:'كلمات حرة للمطابقة عند الحاجة'}}},
   execute:a=>{a=Object.assign({},a);const it=ctx.intent;if(it){if(it.cuisine)a.cuisine=it.cuisine;if(it.category)a.category=it.category;if(it.sort)a.sort=it.sort;}
     let r=search(a),extra='';if(it){const rs=resolve(it,cityN());if((!r.ids.length||it.sort)&&rs.ids.length){r={ids:rs.ids,notes:rs.notes,available:r.available};extra=rs.lead;}}
     r.ids=sortBy(r.ids,a.sort);if(extra)r.notes=r.notes.concat(extra);const res=r.ids.slice(0,6).map(k=>Object.assign(rec(k,false),{سبب_المطابقة:whyOf(k,a)}));
     ctx.search={a,ids:r.ids};T.push({tool:'search_places',label:'بحثت في أماكن '+cityN()+': '+AR(r.ids.length)+(r.ids.length===1?' نتيجة':' نتائج')});
     const o={count:r.ids.length,results:res};if(r.notes.length)o.ملاحظات=r.notes;if(a&&a.cuisine&&!r.ids.length){o.available_cuisines=r.available;o.ملاحظة='ما فيه مطابق مؤكد لهذا الشرط في '+cityN()+'.';}return o;}},
  {name:'ask_about_place',description:'يرجع كل ما نعرفه عن مكان واحد (عن المكان، يمدحون/ينتقدون، الدوام، الصرف للشخص، المنيو والحجز). استدعِه عند أي سؤال عن مكان بعينه. ما فيه أسعار أصناف ولا مواقف ولا مسافات.',
   inputSchema:{type:'object',properties:{place_id:{type:'string'}},required:['place_id']},
   execute:a=>{const k=need(a.place_id);ctx.about=k;T.push({tool:'ask_about_place',label:'قرأت معلومات '+AGP[k].n});return rec(k,true);}},
  {name:'add_to_mishwar',description:'يضيف مكاناً من المعرفة إلى مشوار المستخدم. يُستدعى فقط عند طلب صريح للإضافة.',
   inputSchema:{type:'object',properties:{place_id:{type:'string'}},required:['place_id']},
   execute:a=>{const k=need(a.place_id);if(MISH.ids.includes(k))return{ok:false,reason:'موجود في المشوار من قبل',name:AGP[k].n};
     J.add(k);T.push({tool:'add_to_mishwar',label:'أضفت '+AGP[k].n+' لمشوارك',id:k});toast('أضفنا '+AGP[k].n+' لمشوارك');return{ok:true,name:AGP[k].n,mishwar_count:MISH.ids.length};}},
  {name:'save_place',description:'يحفظ مكاناً في محفوظات المستخدم. يُستدعى فقط عند طلب صريح للحفظ.',
   inputSchema:{type:'object',properties:{place_id:{type:'string'}},required:['place_id']},
   execute:a=>{const k=need(a.place_id);R.save(k,true);T.push({tool:'save_place',label:'حفظت '+AGP[k].n,id:k});return{ok:true,name:AGP[k].n};}},
  {name:'open_place',description:'يفتح صفحة المكان للمستخدم. يُستدعى فقط عند طلب صريح للفتح.',
   inputSchema:{type:'object',properties:{place_id:{type:'string'}},required:['place_id']},
   execute:a=>{const k=need(a.place_id);L.push(()=>openPlace(k));T.push({tool:'open_place',label:'فتحت صفحة '+AGP[k].n,id:k});return{ok:true,name:AGP[k].n,note:'تُفتح الصفحة بعد ردك'};}},
  {name:'continue_journey',description:'يرجع حالة مشوار المستخدم (المحطات المضافة، ما تأكدت زيارته) ويقترح المحطة التالية من أماكن المدينة. الإضافة للمشوار ليست زيارة.',
   execute:()=>{const planned=MISH.ids.map(k=>({id:k,name:AGP[k].n,الحالة:ST[J.status(k)],زيارة_مؤكدة:J.status(k)==='visited'}));
     let next=J.next(),why='المحطة التالية في ترتيب مشوارك';
     if(!next){next=J.suggest();why=MISH.ids.length?'خلصت محطاتك، فهذا اقتراح مكمّل غير مضاف':'ما فيه محطات مضافة بعد، فهذا اقتراح مكمّل';}
     ctx.journey=next;ctx.jcalled=true;T.push({tool:'continue_journey',label:next?'جهّزت محطتك الجاية: '+AGP[next].n:'ما فيه محطة جاية بعد',id:next});L.push(()=>{if(current!=='journey')show('journey');});
     return{محطات_المشوار:planned,المحطة_المقترحة:next?Object.assign(rec(next,false),{سبب:why}):null,ملاحظة:'ما فيه تتبع لموقع المستخدم: الزيارة ما تتأكد إلا بإقراره.'};}}
  ];}

/* ---------- ask ---------- */
function stateBlock(surf,place,lastIds,text){const lines=[];
  lines.push('المشوار الحالي بالترتيب: '+(MISH.ids.map(k=>AGP[k].n+' ('+k+'، '+ST[J.status(k)]+')').join('، ')||'فاضي'));
  const sv=(()=>{try{return JSON.parse(store.get('suhail.saved')||'[]').filter(inCity);}catch(e){return[];}})();
  lines.push('المحفوظات: '+(sv.map(k=>AGP[k].n+' ('+k+')').join('، ')||'لا شيء'));
  if(place)lines.push('المستخدم يتصفح الآن صفحة المكان: '+AGP[place].n+' ('+place+')، فأي «هو/هذا/المكان» يقصد به هذا المكان.');
  if(window.__kh&&(surf==='khotak'||surf==='chat'&&/صرفت|خطاي|خطاك|اعجبتني|وين رحت|زرتها|زيارات|رحلتي/.test(nz(text||''))))lines.push(__kh.facts());
  if(lastIds&&lastIds.length)lines.push('آخر ما عرضته عليه بالترتيب: '+lastIds.map((k,i)=>AR(i+1)+'. '+AGP[k].n+' ('+k+')').join('، '));
  lines.push('نقطة انطلاق المستخدم: غير محددة. السطح الحالي: '+({home:'شريط البحث في الرئيسية',chat:'محادثة سهيل',place:'سؤال عن المكان',journey:'كمّل المشوار',khotak:'سؤال عن خطاه (سجل زياراته)'}[surf]||surf));
  return lines.join('\n');}
const clean=t=>String(t).replace(/\*\*|__|`/g,'').replace(/^[ \t]*[-*][ \t]+/gm,'• ').replace(/^#+[ \t]*/gm,'').trim();
const mentioned=(text,pool)=>{const t=nz(text),hits=[];pool.forEach(k=>{const n=nz(AGP[k].n);if(n.length<2)return;const i=t.indexOf(n);if(i>=0)hits.push([i,k]);});return hits.sort((a,b)=>a[0]-b[0]).map(h=>h[1]);};
const ERR={rate_limited:'كثرت الطلبات علينا. جرّب بعد شوي.',session_expired:'انتهت جلستك في Claude. سجّل دخولك مرة ثانية.',upstream_error:'انقطع الاتصال أثناء الرد. جرّب مرة ثانية.',empty_completion:'ما وصلني رد. جرّب تصيغ السؤال بشكل ثاني.',refused:'ما أقدر أجاوب على هذا.',prompt_too_large:'الطلب طويل. اختصره.'};

async function brainAsk(o){if(BR.state==='connecting')await BR.p;if(!BR.sample)return{unavailable:true,text:''};const surf=o.surface,hk=surf+':'+cityId()+(o.place?':'+o.place:''),ctx={trace:[],later:[],search:null};
  if(BR.ctl[surf])BR.ctl[surf].abort();const ctl=BR.ctl[surf]=new AbortController();
  const h=BR.hist[hk]||(BR.hist[hk]={turns:[],lastIds:[]});
  const lead=INSTR+'\n\nالمدينة: '+cityN()+'\nالمعرفة (أماكن '+cityN()+' فقط):\n'+JSON.stringify(knowledge())+'\n\n'+LEGEND+'\n\nحالة التطبيق:\n'+stateBlock(surf,o.place,h.lastIds,o.text);
  let run='';
  if(surf==='home'||surf==='chat'){const now=parse(o.text),key=memKey(surf);
    if(hasAny(now)&&!/اضف|ضيف|احفظ|افتح|كمل/.test(nz(o.text))){const it=ctx.intent=MEM[key]=merge(MEM[key],now);const rs=ctx.want=resolve(it,cityN());
      run='\nطلبه الحالي (التزم به): '+whatOf(it)+(it.max_spend!=null?' تحت '+it.max_spend+' ر.س':'')+(it.open_now?'، فاتح الحين':'')+(it.sort==='near'?'، الأقرب أولاً':it.sort==='cheap'?'، الأوفر أولاً':'')+
        '\nالمطابق من البيانات بالترتيب: '+(rs.ids.slice(0,4).map(k=>AGP[k].n+' ('+k+'، ≈'+AGP[k].t+' د)').join('، ')||'لا شيء')+(rs.lead?'\nملاحظة: '+rs.lead:'');}}
  const turns=[{role:'user',content:lead+run}].concat(h.turns.slice(-8),[{role:'user',content:o.text}]);
  /* the leading turn and the first history turn are both «user»: the platform reads consecutive user turns as one */
  BR.last={surf,text:o.text,at:Date.now()};
  try{
    const r=await BR.sample(turns,{signal:ctl.signal,cache:false,modelTier:BR.tier,tools:BR.tools?mkTools(ctx):undefined,onText:u=>{if(u.text&&u.text!=='Thinking...'&&o.onText)o.onText(clean(u.text));}});
    if(BR.ctl[surf]!==ctl)return{cancelled:true};
    const text=clean(r.text);h.turns.push({role:'user',content:o.text},{role:'assistant',content:text});
    const pool=ctx.search?ctx.search.ids:keysOf();let ids=mentioned(text,keysOf());
    if(ctx.want&&ctx.want.ids.length){const it=ctx.intent,ok=ids.filter(k=>ctx.want.ids.includes(k));ids=it.sort||!ok.length?ctx.want.ids:ok;}
    if(!ids.length&&ctx.about)ids=[ctx.about];
    ids=ids.slice(0,3);h.lastIds=ids.length?ids:h.lastIds;
    const why={};ids.forEach(k=>{why[k]=ctx.want?whyFor(k,ctx.intent,ctx.want.alt):whyOf(k,ctx.search&&ctx.search.a);});
    ctx.later.forEach(f=>{try{f();}catch(e){}});
    if(ctx.jcalled)jOut(text,ctx.journey,ctx.trace);
    return{text,ids,why,trace:ctx.trace,truncated:r.truncated,journey:ctx.journey,jcalled:ctx.jcalled,search:ctx.search&&ctx.search.a};
  }catch(e){
    if(e&&e.code==='cancelled')return{cancelled:true};
    if(e&&e.code==='tools_unavailable'&&BR.tools){BR.tools=false;console.info('[suhail] sample without tools');return brainAsk(o);}
    console.info('[suhail] sample failed: '+((e&&e.code)||e));
    if(e&&(e.code==='not_granted'||e.code==='sampling_disabled'||e.code==='not_declared'||e.code==='capability_disabled'||e.code==='tools_unavailable')){off('sample:'+e.code);return{unavailable:true,text:e.text||''};}
    return{error:true,text:(e&&e.text)||'',msg:ERR[e&&e.code]||'ما قدرت أرد الحين. جرّب مرة ثانية.',trace:ctx.trace};}
}

/* ---------- local understanding: intent is parsed, remembered per surface, and resolved from the city data ---------- */
/* [asked for, evidence in the place data, how we say it] */
const MOODS={quiet:[/هادي|هاديه|هدوء|رايق|روقان|بدون ازعاج/,/هدو|هادي|استرخاء|مذاكر/,'هادي'],view:[/اطلاله|منظر|على البحر|ع البحر|قدام البحر/,/اطلال|بحر|بانورام/,'بإطلالة'],
  fancy:[/رومانسي|فخم|راقي|راقيه|مناسبه خاصه|ذكري|خطوبه/,/راق|اطلال|فخم/,'لمناسبة خاصة'],history:[/تاريخ|تراث|قديم|ثقافي|متحف/,/تاريخ|تراث|ثقاف|متحف|عماره/,'فيه تاريخ'],
  photo:[/تصوير|اصور|صور حلوه/,/تصوير|اطلال|عماره|ديكور|تصميم/,'للتصوير'],sweet:[/حلا|حلويات|حلى|حالي|كيك|ديزرت|تشيز/,/حلا|حلو|كيك|مخبوز|تشيز/,'للحلا']};
const hay=k=>{const E=X[k];return nz([].concat(E.feats||[],E.pos||[],E.sub||[],E.items||[],E.about||'').join(' '));};
const NOT=/(?:^| )(?:مو|مب|بدون|غير|ما ابي|ما ابغي|ما ابغا|ما ودي)(?: في| ب)? (\S+)/;
function parse(t){let n=dg(nz(t));const a={};const no=n.match(NOT);if(no){const c=cuisineKey(no[1]);if(c){a.not=c[1];n=n.replace(no[0],' ');}}
  const cu=cuisineKey(n);if(cu)a.cuisine=cu[1];
  const mood=Object.keys(MOODS).find(m=>MOODS[m][0].test(n));if(mood)a.mood=mood;
  const cafe=CATA.cafe.test(n),food=/مطعم|مطاعم|عشا|غدا|غدي|اكل|اتعشي|نتعشي|نتغدي/.test(n);
  if(/فطور|افطر|نفطر/.test(n)&&!a.cuisine)a.meal='فطور';
  else if(cafe&&!a.cuisine)a.category='cafe';
  else if(food||a.cuisine)a.category='restaurant';
  else{const cat=['event','tourism'].find(x=>CATA[x].test(n));if(cat)a.category=cat;}
  if(a.not&&!a.category&&!a.meal)a.category='restaurant';
  const m=n.match(/(?:اقل من|اقل|تحت|حدود|ما يزيد عن|لا يزيد عن|اكثر من|ميزانيتي|max)\s*(\d{2,4})/)||n.match(/(\d{2,4})\s*(?:ريال|ر\.?س|sar)?\s*(?:او اقل|فاقل|للشخص)/);if(m)a.max_spend=+m[1];
  if(/عايل|عائل|عوايل|عوائل|اطفال|اولاد|عيال|اهلي/.test(n))a.fits='العائلات';else if(/اصدقاء|اصحاب|صحابي|شله|ربع|اخوياي/.test(n))a.fits='الأصدقاء';else if(/مذاكر|اذاكر|دراس|شغل|اشتغل|عمل/.test(n))a.fits='المذاكرة';
  if(/متاخر|بعد 12|اخر الليل|سهر/.test(n))a.open_late=true;
  if(/فاتح|مفتوح|فاتحين/.test(n))a.open_now=true;
  if(/اقرب|قريب|جنبي|حولي/.test(n))a.sort='near';else if(/رخيص|ارخص|اوفر|معقول|اقتصادي/.test(n))a.sort='cheap';
  return a;}
const MEM={},memKey=surf=>(surf||'chat')+':'+cityId();
/* a message that names a kind of place starts a new request; a cuisine swaps the cuisine; anything else narrows the running one */
function merge(prev,a){if(!prev)return a;if(a.cuisine)return Object.assign({},prev,{meal:undefined,mood:undefined,not:undefined},a);if(a.category||a.meal||a.mood)return a;return Object.assign({},prev,a);}
const hasAny=a=>!!(a.mood||a.not||a.category||a.cuisine||a.meal||a.max_spend!=null||a.fits||a.open_late||a.open_now||a.sort);
const CATW={cafe:'قهوة',restaurant:'مطعم',event:'فعالية',tourism:'معلم'};
const whatOf=a=>(a.meal?'مكان '+a.meal:CATW[a.category]||'مكان')+(a.cuisine?' '+a.cuisine:'')+(a.fits==='العائلات'?' يناسب العائلة':a.fits==='الأصدقاء'?' يناسب الأصحاب':a.fits==='المذاكرة'?' للمذاكرة':'')+(a.mood?' '+MOODS[a.mood][2]:'')+(a.not?' غير '+a.not:'');
const NEARCU={'إيطالي':['متوسطي','فرنسي'],'فرنسي':['متوسطي','إيطالي'],'نجدي':['سعودي','حجازي'],'حجازي':['سعودي'],'لبناني':['شرق أوسطي','تركي'],'ستيك':['مشاوي'],'مشاوي':['ستيك','تركي']};
const priceOr=k=>{const s=spendOf(k);return s?s.low:1e6;};
function sortBy(ids,sort){if(sort==='near')return ids.slice().sort((x,y)=>AGP[x].t-AGP[y].t);if(sort==='cheap')return ids.slice().sort((x,y)=>priceOr(x)-priceOr(y)||AGP[x].t-AGP[y].t);return ids;}
const q1=a=>{const r=search({category:a.category,cuisine:a.cuisine,max_spend:a.max_spend,fits:a.fits,open_late:a.open_late});let ids=r.ids;
  if(a.meal)ids=ids.filter(k=>(X[k].cat==='cafe'||X[k].cat==='restaurant')&&/فطور/.test(nz((X[k].feats||[]).join(' ')+' '+(X[k].sub||[]).join(' '))));
  if(a.open_now)ids=ids.filter(k=>window.__dp&&__dp.open(k));
  if(a.not)ids=ids.filter(k=>!cuisineOk(k,a.not));
  if(a.mood){if(a.mood==='sweet'&&!a.category)ids=ids.filter(k=>X[k].cat==='cafe'||X[k].cat==='restaurant');ids=ids.filter(k=>MOODS[a.mood][1].test(hay(k)));}
  return{ids,notes:r.notes};};
/* exact matches, or the nearest honest alternative with the dropped condition named */
function resolve(a,cn){let r=q1(a),lead='',alt=null,used=Object.assign({},a);const what=whatOf(a);
  const tryWithout=(keys,msg)=>{if(r.ids.length||!keys.some(k=>used[k]!=null&&used[k]!==false))return;const b=Object.assign({},used);keys.forEach(k=>delete b[k]);const r2=q1(b);if(r2.ids.length){r=r2;used=b;lead=msg();}};
  tryWithout(['open_now','open_late'],()=>a.open_now?'ما أقدر أأكد إن فيه '+what+' فاتح الحين في '+cn+'. هذي المطابقة، وتأكد من دوامها.':'ما عندي دوام متأخر مؤكد في '+cn+'، فهذي أقرب الخيارات وتأكد من دوامها.');
  tryWithout(['max_spend'],()=>'ما عندي '+what+' بسعر مؤكد تحت '+AR(a.max_spend)+' ر.س في '+cn+'. هذا الموجود، وانتبه للسعر.');
  tryWithout(['mood'],()=>'ما عندي '+what+' مؤكد في '+cn+'. هذي أقرب الخيارات من نفس النوع، وما أقدر أأكد الأجواء.');
  tryWithout(['fits'],()=>'ما عندي '+whatOf(a)+' مؤكد في '+cn+'. هذي بدائل من نفس النوع.');
  if(!r.ids.length&&a.cuisine){alt=a.cuisine;const rest=keysOf().filter(k=>X[k].cat==='restaurant');const close=rest.filter(k=>(X[k].sub||[]).some(x=>(NEARCU[a.cuisine]||[]).includes(x)));
    r={ids:sortBy(close.length?close:rest,'near'),notes:[]};
    lead='ما عندي خيار '+a.cuisine+' مؤكد في '+cn+' حالياً. '+(close.length?'أقرب بديل له (مو '+a.cuisine+'):':'هذي بدائل من المطاعم (مو '+a.cuisine+'):');}
  return{ids:sortBy(r.ids,a.sort),notes:r.notes,lead,alt};}
const NOTE_SRC='أجاوبك من بيانات المدينة المحفوظة.';
let noted=false;const noteOnce=()=>{if(noted)return null;noted=true;return NOTE_SRC;};
{let t=0;const stop=()=>clearTimeout(t);
 document.addEventListener('pointerdown',e=>{if(!e.target.closest||!e.target.closest('.br-note'))return;t=setTimeout(()=>toast('Claude: '+(BR.why||(BR.sample?'on':BR.state))),600);},true);
 ['pointerup','pointercancel','pointermove'].forEach(n=>document.addEventListener(n,stop,true));}
function whyFor(k,a,alt){const t=a.sort==='near'?'≈'+AR(AGP[k].t)+' د بالسيارة':'',sub=(X[k].sub||[]).slice(0,2).join(' و');
  const m=a.mood&&MOODS[a.mood][1],proof=m?[].concat(X[k].pos||[],X[k].feats||[],X[k].sub||[]).find(x=>m.test(nz(x))):'';
  return(alt?['بديل، مو '+alt,sub?'مطبخ '+sub:'',t]:[proof?(X[k].pos&&X[k].pos.includes(proof)?'يمدحون فيه '+proof:proof):whyOf(k,a),t]).filter(Boolean).join(' · ');}
function local(text,city,surf){const now=parse(text),n=nz(text),fresh=/جديد|ما جربت/.test(n),key=memKey(surf),prev=MEM[key];
  if(!hasAny(now)&&!fresh)return{constrained:false,a:now};
  const a=merge(prev,now),follow=!!prev&&!(now.category||now.meal);MEM[key]=a;
  /* loose = a first request that only names a kind of place: the home search keeps its own three picks for those */
  const loose=!follow&&!fresh&&a.category!=="event"&&a.category!=="tourism"&&!(a.mood||a.not||a.cuisine||a.meal||a.max_spend!=null||a.fits||a.open_late||a.open_now||a.sort);
  const cn=CN[city||cityId()]||cityN();let r=resolve(a,cn);
  if(fresh){const seen=new Set(J.visits().map(v=>v.id).concat(MISH.ids));r.ids=r.ids.filter(k=>!seen.has(k)&&(a.category||X[k].cat==='cafe'||X[k].cat==='restaurant'));}
  const ids=r.ids.slice(0,3),why={};ids.forEach(k=>why[k]=whyFor(k,a,r.alt));
  const nm1=ids.length?AGP[ids[0]].n:'';
  let say=r.lead;
  if(!ids.length)say='ما عندي '+whatOf(a)+' مؤكد في '+cn+' حالياً. تبي أوسّع الطلب؟';
  else if(!say&&a.sort==='near')say=ids.length===1?'ما عندي إلا '+nm1+' يطابق ('+whatOf(a)+')، يبعد ≈'+AR(AGP[ids[0]].t)+' د.':'أقرب '+whatOf(a)+' لك: '+nm1+'، حوالي '+AR(AGP[ids[0]].t)+' د بالسيارة (تقدير).';
  else if(!say&&a.sort==='cheap')say='رتبت لك '+whatOf(a)+' من الأوفر، والأسعار تقديرية.';
  else if(!say)say='أبشر. أرشّح لك '+nm1+(why[ids[0]]?'، '+why[ids[0]]:'')+'.'+(ids.length>1?' وتحته '+(ids.length===2?'خيار ثاني':'خيارين')+' لو تبي تقارن.':' وهو الوحيد المطابق عندي في '+cn+'.')+(r.notes.length?' ('+r.notes.join('، ')+')':'');
  return{constrained:true,loose,a,ids,why,alt:r.alt,text:say};}
/* «أبغى أوفر»: same kind as the last top pick, lower known spend only */
function cheaperThan(k){const s=k&&spendOf(k),cu=(MEM[memKey('chat')]||{}).cuisine;if(!s)return{ids:[],why:{},text:k?'ما عندي سعر معروف أقارن عليه. قل لي حدّ صرفك.':'قل لي وش تدور، وبعدها أجيب لك الأوفر.'};
  const ids=keysOf().filter(x=>X[x].cat===X[k].cat&&(!cu||cuisineOk(x,cu))&&spendOf(x)&&spendOf(x).low<s.low).sort((a,b)=>spendOf(a).low-spendOf(b).low).slice(0,3),why={};
  ids.forEach(x=>why[x]=whyOf(x,{max_spend:s.low}));
  return{ids,why,text:ids.length?'هذي أوفر من '+AGP[k].n+':':'ما عندي أوفر من '+AGP[k].n+' بسعر معروف في '+cityN()+'.'};}

/* ---------- follow-ups: what makes sense to ask next, in order of relevance. A chip is offered only if the data answers it. ---------- */
function followUps(ids){const cn_=cityN(),mem=MEM[memKey('chat')]||{},out=[],ico={add:'route',near:'near',cheap:'asc',open:'moon',family:'user',like:'updown',events:'ticket',cafe:'cup',food:'dish',plan:'route'};
  const put=(i,label,q,k)=>out.push('<button type="button" class="chip" '+(k?'data-bf="add" data-k="'+k+'"':'data-bf="'+(i==='cheap'?'cheaper':'say')+'" data-send="'+q+'"')+'>'+icon(ico[i],'')+label+'</button>');
  const has=x=>{const r=resolve(x,cn_);return !r.lead&&r.ids.length>0;},events=keysOf().some(k=>X[k].cat==='event'),night=(()=>{const h=new Date().getHours();return h>=16||h<3;})();
  if(ids&&ids.length){const k=ids[0],cat=X[k].cat,eat=cat==='cafe'||cat==='restaurant',base=Object.assign({},mem.category||mem.meal?mem:{category:cat}),s=spendOf(k);
    if(!MISH.ids.includes(k))put('add','أضفه لمشواري','',k);
    if(base.sort!=='near'&&has(Object.assign({},base,{sort:'near'})))put('near','الأقرب','الأقرب');
    if(s&&keysOf().some(x=>x!==k&&X[x].cat===cat&&spendOf(x)&&spendOf(x).low<s.low&&(!base.cuisine||cuisineOk(x,base.cuisine))))put('cheap','أبغى أوفر','أبغى أوفر');
    if(!base.open_now&&has(Object.assign({},base,{open_now:true})))put('open','فاتح الحين','فاتح الحين');
    if(eat&&!base.fits&&has(Object.assign({},base,{fits:'العائلات'})))put('family','للعائلة','للعائلة');
    if(resolve(base,cn_).ids.some(x=>!ids.includes(x)))put('like','غيرها','غيرها');
    if(events&&cat!=='event'){const chip=()=>put('events',night?'فعاليات الليلة':'وش فيه فعاليات؟','فعاليات');chip();if(night&&out.length>4)out.splice(3,0,out.pop());}
    return out.slice(0,6).join('');}
  if(MISH.ids.length)put('plan','كمّل مشواري','كمل مشواري');
  put('cafe','قهوة هادية','قهوة هادية');put('food','عشا قريب','عشا قريب');
  if(events)put('events','وش فيه فعاليات؟','فعاليات');
  if(!MISH.ids.length)put('plan','رتّب مشواري','رتب مشواري');
  return out.join('');}

/* ---------- shared UI helpers ---------- */
const traceHTML=t=>t&&t.length?'<div class="br-tr" aria-label="ما نفّذه سهيل">'+t.map(x=>'<span><svg class="ic s16" aria-hidden="true"><use href="#i-check"/></svg>'+esc(x.label)+'</span>').join('')+'</div>':'';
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
}
   log.querySelectorAll('.ag-follow').forEach(x=>x.remove());const fu=followUps(ids);if(fu)h+='<div class="ag-follow ag-in" role="group" aria-label="اقتراحات للمتابعة">'+fu+'</div>';
   if(note)h+='<p class="br-note t-cap muted">'+esc(note)+'</p>';
   log.insertAdjacentHTML('beforeend',h+'</div>');log.lastElementChild.querySelectorAll('.ag-facts>span,.ag-alt .num').forEach(e=>e.textContent=AR(e.textContent));if(ids&&ids.length){AG.lastBest=ids[0];window.__mind.shown(ids);}setState('done','جاهز');setTimeout(()=>{if(!AG.busy)setState('','جاهز يساعدك');},1500);reveal(log.lastElementChild);};
  if(live()){const r=await brainAsk({surface:'chat',text,onText:t=>{const w=$('#agWT');if(w)w.textContent=t.length>60?'سهيل يكتب…':t;}});
   if(r.cancelled)return;
   if(r.error){done(r.text||r.msg,[],{},r.trace,null);return;}
   if(!r.unavailable)return done(r.text,r.ids,r.why,r.trace,null);}
  {const m=window.__mind.reply(text);setTimeout(()=>{done(m.say,m.ids||[],m.why||{},m.trace||[],m.quiet?null:noteOnce());if(m.go)setTimeout(m.go,600);},350);}};
 log.addEventListener('click',e=>{const b=e.target.closest('[data-bf]');if(!b)return;
  if(b.dataset.bf==='cheaper'||b.dataset.bf==='say')agAsk(b.dataset.send||'أبغى أوفر');
  else if(b.dataset.bf==='add'){const k=b.dataset.k;J.add(k);if(!MISH.ids.includes(k)){toast('هذا المكان من مدينة ثانية');return;}toast('أضفنا '+AGP[k].n+' لمشوارك');b.disabled=true;b.innerHTML=icon('check','')+'أُضيف';}},true);
 /* the baseline starter chips and follow chips send their text through the brain, never to canned replies */
 bindChat=function(b){b.addEventListener('click',()=>agAsk(b.textContent.trim()));};
 document.querySelectorAll('[data-chat]').forEach(b=>{if(!b.dataset.brb){b.dataset.brb=1;b.addEventListener('click',e=>{e.stopImmediatePropagation();agAsk(b.textContent.trim());},true);}});
 form.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();const q=$('#agQ').value.trim();if(!q)return;$('#agQ').value='';agAsk(q);},true);
}

/* place page (ask about the place): the real brain, answers stay with the place */
{const PA=answer;
 /* honest local answer: only from the place's own data; per-person spend is never a dish price (M18); no claim of reading reviews or searching (M14) */
 answer=function(k,q){const P=AGP[k],E=X[k],n=nz(q),s=spendOf(k);
  const info=(t,c)=>({t,s:['بيانات المكان'],c:c||'حسب المسجل'});
  if(/مذاكر|دراس/.test(n))return(E.feats||[]).some(x=>/مذاكر|دراس|عمل/.test(nz(x)))?info('إيه، مسجل إنه يناسب المذاكرة.'):info('ما عندي ما يؤكد إنه يناسب المذاكرة.','غير مؤكد');
  if(/ابرز|يميز/.test(n)){const l=(E.items&&E.items.length?E.items:E.pos)||[];return l.length?info((E.items&&E.items.length?'أبرز ما فيه: ':'يمدحون فيه: ')+l.slice(0,3).join('، ')+'.'):info('ما عندي تفاصيل عن أبرز ما فيه.','غير متوفر');}
  if(/تذكر/.test(n)&&!/سعر|بكم/.test(n))return E.reserveUrl?info('فيه رابط رسمي للحجز.'):s&&s.st==='سعر تذكرة منشور'?info('سعر التذكرة المنشور: '+arV(s.v)+'.'):info('ما عندي معلومة عن التذاكر لهذا المكان.','غير متوفر');
  if(/صرف|سعر الدخول/.test(n))return s?{t:(s.lab==='سعر_الدخول'?'سعر الدخول: ':'متوسط الصرف للشخص: ')+arV(s.v)+' ('+s.st+').',s:['بيانات المكان'],c:s.st==='تقدير'?'تقديري':'غير مؤكد'}:info('ما عندي متوسط الصرف لهذا المكان.','غير متوفر');
  if(/سعر|بكم|كم (?:يكلف|تكلف|ياخذ)|تكلف|الاكل|برجر|بيتزا|صنف|طبق|وجبه|منيو|قايمه/.test(n)){
   if(s)return{t:'سعر الصنف نفسه ما هو متوفر عندي. اللي عندي '+(s.lab==='سعر_الدخول'?'سعر الدخول':'متوسط الصرف للشخص')+': '+arV(s.v)+' ('+s.st+').',s:['بيانات المكان'],c:s.st==='تقدير'?'تقديري':'غير مؤكد',a:E.menuUrl?['افتح المنيو','data-menu','menu']:null};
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
 const _r=renderPlace;renderPlace=function(k){_r(k);const p=document.querySelector('#aq .aq-head p');if(p)p.textContent=aqNote;};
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

/* chat intro: real time of day, no clock mock-up, no hotel or location we don't have */
{money=P=>P.p?'≈ '+AR(P.p)+' ر.س':'';
 /* no chips for data we do not have */
 const _hc=heroCard,_al=altCard;heroCard=(k,why,badge)=>_hc(k,why,badge).replace(/<span>(?:|الدوام غير مؤكد)<\/span>/g,'');altCard=(k,label,i)=>_al(k,label,i).replace(' · </span>','</span>');
 /* «اقتراحات لهالوقت»: a glass chip whose icon says which time of day */
 if(!document.getElementById('i-sun'))document.getElementById('i-moon').insertAdjacentHTML('afterend','<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.25"/><path d="M12 2.75v2M12 19.25v2M2.75 12h2M19.25 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4"/></symbol>');
 const intro=()=>{const h=new Date().getHours(),t=$('#chatIntro h1');if(t)t.textContent=(h>=4&&h<12?'صباح الخير':'مساء الخير')+'، وش في بالك؟';
  const cap=$('#suggCap');if(cap){cap.textContent='اقتراحات لهالوقت';const i=cap.parentElement.querySelector('svg');i.setAttribute('class','ic s20');i.querySelector('use').setAttribute('href',h>=5&&h<18?'#i-sun':'#i-moon');}
  const hero=document.querySelector('#chatIntro .starter.hero .stack');if(hero){hero.children[0].textContent='رتّب مشوارك كامل';hero.children[1].textContent='محطات بالترتيب، حسب النوع والدوام المعلن';}
  document.querySelectorAll('#sugg [data-chat]').forEach(b=>{const x=b.lastChild;if(x.textContent==='عشا قريب من فندقك')x.textContent='عشا قريب منك';});};
 const _ad=adapt;adapt=function(){_ad();intro();document.querySelectorAll('#sugg [data-chat]').forEach(b=>{b.dataset.brb=1;});};
 const _s=show;show=function(id,push){_s(id,push);if(id==='chat')intro();};
 intro();}

/* journey: the screen is rendered by journey.js; the brain only adds Suhail's words and its suggestion */
function jOut(say,next,trace,note){const out=$('#brJ .br-jo');if(!out)return;
  J.render(next);out.innerHTML='<div class="ag-say"><img src="img/suhail-star.png" alt=""><span>'+esc(say).replace(/\n/g,'<br>')+'</span></div>'+traceHTML(trace)+(note?'<p class="br-note t-cap muted">'+esc(note)+'</p>':'');}
function mountJourney(){const box=$('#brJ');if(!box)return;
  box.querySelector('.br-jgo').addEventListener('click',async()=>{const out=box.querySelector('.br-jo');
   out.innerHTML='<p class="br-wait shimmer">سهيل يفكّر…</p>';
   if(live()){const r=await brainAsk({surface:'journey',text:'كمّل مشواري',onText:t=>{const wt=out.querySelector('.br-wait');if(wt)wt.textContent=t.length>50?'سهيل يكتب…':t;}});
    if(r.cancelled)return;if(r.error)return jOut(r.text||r.msg,undefined,r.trace);if(!r.unavailable){if(!r.jcalled)jOut(r.text,undefined,r.trace);return;}}
   const nx=J.next()||J.suggest();
   jOut(nx?(J.next()?'محطتك الجاية من مشوارك: '+AGP[nx].n+'.':'ما عندك محطة تنتظر. اقتراحي: '+AGP[nx].n+'، وما أضيفه إلا إذا قلت.'):'ما عندي محطة أقترحها الحين.',nx,[],noteOnce());});}

let brCity=cityId();const _ac=applyCity;applyCity=function(){_ac();if(cityId()!==brCity){brCity=cityId();Object.values(BR.ctl).forEach(c=>c.abort());BR.ctl={};}BR.hist={};const o=$('#brJ .br-jo');if(o)o.innerHTML='';const ip=document.querySelector('#chatIntro p');if(ip)ip.textContent='أدلّك على الأنسب لك في '+cityN()+'، وأرتّب معك مشوارك.';};
mountJourney();{const ip=document.querySelector('#chatIntro p');if(ip)ip.textContent='أدلّك على الأنسب لك في '+cityN()+'، وأرتّب معك مشوارك.';}
window.__brain={open:k=>openPlace(k),go:v=>show(v),live,ask:brainAsk,local,search,parse,reset,MISH,knowledge,INSTR,LEGEND,rec,mkTools,whyOf,get BR(){return BR;},setSample(s,t){BR.sample=s;BR.tools=t!==false;BR.state=s?'on':'off';},hasSample,traceHTML,noteOnce,NOTE_SRC,answerFor:(k,q)=>answer(k,q),mentioned:(t,pool)=>mentioned(t,pool),resolve,merge,whyFor,mem:s=>MEM[memKey(s)],cheaperThan};
}
