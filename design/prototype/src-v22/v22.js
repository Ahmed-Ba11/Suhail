/* ===== v22: unified place card, home states, place page, ask about the place ===== */
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icon=(n,c)=>'<svg class="ic '+(c||'')+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const STAR='<img src="img/suhail-star.png" alt="">';
/* sample data (prototype only) */
const X={
 benedict:{d:'العزيزية',r:'4.6',rc:320,book:null,menu:1,tel:'012 555 0101',web:'benedict.example',ig:'@benedict.sa',addr:'شارع عبدالله خياط، العزيزية',hours:'7:00 ص – 12:00 م',feats:['إنترنت سريع','جلسات داخلية','يناسب المذاكرة','مواقف قريبة'],like:'الهدوء الصبح والإنترنت السريع',dis:'قلة الطاولات بعد 9:00 م',visit:'35–50',vc:42,sim:[['ratio','نفس هدوء القهوة المختصة'],['creamery','أقرب، وفيه جلسات برا'],['bfood','لو تبي فطور مع القهوة']]},
 ratio:{d:'الشوقية',r:'4.5',rc:210,book:null,menu:1,tel:'012 555 0102',web:null,ig:'@ratio.sa',addr:'طريق الشوقية العام',hours:'6:00 ص – 2:00 ص',feats:['إنترنت','يقفل متأخر','طلب من السيارة'],like:'القهوة المختصة والسعر',dis:'الصوت عالي آخر الليل',visit:'16–24',vc:18,sim:[['benedict','أهدأ للجلسة الطويلة'],['creamery','حلا مع القهوة']]},
 creamery:{d:'العزيزية',r:'4.4',rc:540,book:'احجز',menu:1,tel:'012 555 0103',web:'creamery.example',ig:'@creamery.sa',addr:'الطريق الدائري الثالث',hours:'4:00 م – 1:00 ص',feats:['جلسات برا','يناسب العائلة','يقبل الحجز'],like:'الجلسة الخارجية والحلا',dis:'الانتظار في الويكند',visit:null,vc:0,sim:[['benedict','قهوة أهدأ'],['christo','عشا قبل الحلا']]},
 christo:{d:'العزيزية',r:'4.3',rc:860,book:'احجز',menu:1,tel:'012 555 0104',web:'christo.example',ig:'@christo.sa',addr:'شارع العزيزية العام',hours:'1:00 م – 1:00 ص',feats:['ركن عائلي','يقبل الحجز','مواقف سهلة'],like:'كمية الأطباق وسرعة الخدمة',dis:'الزحمة بين 8:00 و9:30 م',visit:'50–75',vc:27,sim:[['bfood','مطعم أوفر'],['creamery','حلا بعد العشا']]},
 bfood:{d:'الزاهر',r:'4.2',rc:190,book:null,menu:1,tel:'012 555 0105',web:null,ig:null,addr:'حي الزاهر',hours:'6:00 ص – 12:30 ص',feats:['فطور طول اليوم','يناسب العائلة'],like:'الفطور والسعر',dis:'المواقف',visit:null,vc:0,sim:[['christo','أكل شرقي أقرب'],['benedict','قهوة وفطور']]},
 rev:{d:'حي حراء',r:'4.7',rc:2400,book:'التذاكر',menu:0,tel:null,web:'visitsaudi.com',ig:null,addr:'حي حراء الثقافي',hours:'7:30 ص – 11:30 م',feats:['داخلي','يناسب العائلة','مواقف'],like:'العرض وتنظيم المسارات',dis:'الزحمة وقت العصر',visit:null,vc:0,sim:[['hira','في نفس الحي'],['clock','تجربة متحفية ثانية']]},
 hira:{d:'حي حراء',r:'4.6',rc:3100,book:null,menu:0,tel:null,web:'visitsaudi.com',ig:null,addr:'جبل النور',hours:'8:00 ص – 1:00 ص',feats:['بدون تذكرة','جلسات برا','يناسب العائلة'],like:'المشي والمرافق',dis:'الحر وقت الظهر',visit:null,vc:0,sim:[['rev','داخل الحي نفسه'],['zub','معلم تاريخي']]},
 zub:{d:'طريق المشاعر',r:'4.4',rc:410,book:null,menu:0,tel:null,web:null,ig:null,addr:'عين زبيدة',hours:'مفتوح دائماً',feats:['مفتوح للهواء','بدون تذكرة'],like:'القيمة التاريخية',dis:'قلة اللوحات التعريفية',visit:null,vc:0,sim:[['hira','وجهة ثقافية قريبة'],['clock','متحف داخلي']]},
 clock:{d:'أجياد',r:'4.5',rc:1800,book:'التذاكر',menu:0,tel:null,web:'visitsaudi.com',ig:null,addr:'برج الساعة',hours:'9:00 ص – 11:30 م',feats:['داخلي','إطلالة'],like:'الإطلالة',dis:'سعر التذكرة',visit:null,vc:0,sim:[['rev','معرض أوفر'],['hira','بدون تذكرة']]}
};
const HOME={state:'new',cleared:false};
const near=['christo','creamery','benedict','ratio','bfood'];
const price=P=>P.p?'<b class="num"><i class="ap">≈</i>'+P.p+' ر.س</b>':'<b>بدون تذكرة</b>';
const noLoc=()=>HOME.state==='noloc';
const offline=()=>HOME.state==='offline';
function placeCard(k,v,o){o=o||{};const P=AGP[k],E=X[k],name=o.name||P.n;
 const hit='<button class="pc-hit" data-place="'+k+'" aria-label="تفاصيل '+esc(name)+'"></button>';
 const where=noLoc()?E.d:P.t+' د بالسيارة';
 if(v==='row-v')return '<article class="pc row-v press">'+hit+'<span class="pc-ph"><img src="img/'+P.img+'.jpg" alt=""></span><span class="pc-txt"><b>'+esc(name)+'</b><span>'+P.type+'</span><span class="num">'+(offline()?E.d:where+' · '+P.open)+'</span></span></article>';
 const badge=o.badge?'<span class="pc-badge">'+(o.star?STAR:'')+o.badge+'</span>':'';
 const go=v==='feature'?'<button class="pc-go gphoto rim press" data-dir="'+k+'">'+icon('go','f s16')+'دلّني</button>':'';
 const facts=v==='tile'?'<div class="pc-facts num"><span>'+where+'</span>'+price(P)+'</div>':'<div class="pc-facts num"><span>'+where+'</span>'+price(P)+(offline()?'<span>'+E.d+'</span>':'<span class="open">'+P.open+'</span>')+'</div>';
 return '<article class="pc '+v+' press">'+hit+'<span class="pc-ph"><img src="img/'+P.img+'.jpg" alt="">'+badge+'<span class="pc-title"><span class="pc-name"><b class="sw">'+esc(name)+'</b><small>'+P.type+'</small></span>'+go+'</span></span>'+facts+(o.why?'<p class="pc-why">'+STAR+'<span>'+o.why+'</span></p>':'')+'</article>';}
function word(cls,img,w,n,attr){return '<button class="wc '+cls+' press" '+attr+'>'+(img?'<img src="img/'+img+'.jpg" alt="">':'')+'<span class="n">'+n+'</span><span class="w sw">'+w+'</span></button>';}
const sec=(t,s,btn)=>'<div class="h-sec"><div><h2 class="sw">'+t+'</h2>'+(s?'<p>'+s+'</p>':'')+'</div>'+(btn||'')+'</div>';
const rail=h=>'<div class="rail cards" style="margin-top:var(--s3)">'+h+'</div>';
function renderHome(){const s=HOME.state,box=$('#homeBody');if(!box)return;const local=state.who==='local';
 const cats='<div class="rail" style="margin-top:var(--s4)">'+
  word('cat','ratio-latte','قهوة','وحلا','data-go="map"')+word('cat','christo-corner','مطاعم','قريبة','data-go="map"')+
  word('cat','revelation-exhibition','فعاليات','الليلة','data-go="section"')+word('cat','ain-zubaida','معالم','وتاريخ','data-go="section"')+'</div>';
 let top='',first='';
 if(s==='noloc')top='<div class="notice">'+icon('pin','s20')+'<span>ما أعرف وينك. حدّد حيّك وأحسب لك وقت الوصول.</span><button class="chip on" data-origin-open>حدّد حيّك</button></div>';
 if(s==='offline')top='<div class="notice" role="status">'+icon('lock','s20')+'<span>ما فيه اتصال. هذي آخر أماكن شفتها، وبدون أوقات.</span><button class="chip" data-state="new">حاول</button></div>';
 if(s==='back')top='<div class="notice">'+STAR.replace('<img','<img style="width:28px;height:28px"')+'<span><b>رحت لبينيدكت؟</b><br><span class="muted" style="font-size:13px">أقترح لك محطتك الجاية.</span></span><button class="chip on" data-sheet="visit">أكيد</button></div>';
 const mapBtn='<button class="link" data-go="map">'+icon('map','s16')+'الخريطة</button>';
 if(s==='loading'){first=sec('أجهّز لك الأماكن','لحظة وحدة.')+'<div role="status" aria-label="جاري التحميل">'+rail('<span class="sk" style="width:306px;height:262px"></span><span class="sk" style="width:306px;height:262px"></span>')+'</div>';}
 else if(s==='empty'){first=sec('ما لقيت شي بهالشروط','')+'<div class="empty"><img src="img/suhail-star.png" alt="" style="width:48px;height:48px;opacity:.55"><p class="t-body">ما فيه مكان مفتوح تحت 30 ر.س وعلى 10 دقايق منك.</p><div class="row g2" style="flex-wrap:wrap;justify-content:center"><button class="chip on" data-state="filtered">وسّع إلى 20 دقيقة</button><button class="chip" data-state="new">امسح التصفية</button></div></div>';}
 else if(s==='filtered'){first=sec('على تصفيتك','⁦30–60⁩ ر.س · حتى 20 دقيقة · '+$('.sortLbl-src').textContent,'<button class="link" data-state="new">امسح</button>')+rail(
   placeCard('benedict','feature',{badge:'الأنسب',star:1,why:'ضمن سعرك، وأهدأ الثلاثة'})+placeCard('christo','feature',{badge:'الأقرب',why:'3 دقايق منك، وحدّك الأعلى في السعر'})+placeCard('creamery','feature',{badge:'الأوفر',why:'الأقل سعراً ضمن نطاقك'}));}
 else if(s==='asked'){first=sec('من سؤالك لسهيل','«قهوة هادية للمذاكرة»','<button class="link" data-go="chat">كمّل المحادثة</button>')+rail(
   placeCard('benedict','feature',{badge:'الأنسب',star:1,why:'الأهدأ حسب 18 مراجعة'})+placeCard('creamery','feature',{badge:'الأقرب',why:'6 دقايق، وفيه جلسات برا'})+placeCard('ratio','feature',{badge:'الأوفر',why:'أقل سعراً، ويقفل 2:00 ص'}));}
 else{const t=s==='noloc'?['مفتوحة الحين في مكة','مرتبة حسب أوقات الدوام']:s==='offline'?['آخر ما شفته','محفوظة على جوالك']:s==='back'?['كمّل مشوارك','قريبة من بينيدكت']:['قريبة منك ومفتوحة الحين','الأقرب أولاً'];
  const list=s==='back'?['creamery','christo','ratio']:s==='noloc'?['ratio','creamery','christo','benedict']:near;
  const long=HOME.stress?{name:'مقهى ومحمصة ركن الحكاية القديمة للقهوة المختصة'}:{};
  first=sec(t[0],t[1],mapBtn)+rail(list.map((k,i)=>placeCard(k,'feature',i?{}:long)).join(''));}
 const who=(state.who===null&&!HOME.cleared&&s==='new')?'<div class="notice ask-who"><span>أنت زائر ولا من أهل مكة؟</span><button class="chip" data-whoin="visitor">زائر</button><button class="chip" data-whoin="local">من أهلها</button></div>':'';
 const high=sec('أبرز <span class="sw">مكة</span>','من VisitSaudi')+'<div class="stack g3" style="margin-top:var(--s3)">'+
  word('wide','revelation-exhibition','فعاليات ومعارض','معرض الوحي · حي حراء','data-go="section"')+
  word('wide','hira-district','مزارات وآثار','سياحية وأثرية · عين زبيدة','data-go="section"')+
  word('wide',null,'تسوّق','سوق الجعفرية · المولات','data-go="section"')+'</div>';
 const late=sec(local?'ما جربته بعد':'تفتح لوقت متأخر',local?'أماكن ما مرّت في خطاك':'لو طلعتك آخر الليل')+'<div class="stack g2" style="margin-top:var(--s3)">'+(local?['ratio','creamery','bfood']:['ratio','creamery','christo']).map(k=>placeCard(k,'row-v')).join('')+'</div>';
 const all='<button class="bs press" data-go="map" style="margin-top:var(--s6);display:flex;align-items:center;justify-content:center;gap:var(--s2)">'+icon('map','s20')+'شوف كل الأماكن على الخريطة</button>';
 box.innerHTML=top+cats+first+(s==='empty'?'':who)+high+(s==='loading'?'':late)+all;}
function setHome(s){HOME.state=s;$$('[data-state-demo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stateDemo===s)));
 const o=$('#originLbl');if(s==='noloc'){o.textContent='مكة';}else if(o.textContent==='مكة'){o.textContent=state.origin==='مكة'?'العزيزية':state.origin;}renderHome();}

/* ---------- place page ---------- */
const PL={k:'benedict',stack:[],ts:[]};
const sure=P=>P.conf==='مؤكد';
function actions(k){const P=AGP[k],E=X[k],a=[];
 if(E.book)a.push('<button class="act press" data-toast="يفتح '+(E.book==='احجز'?'صفحة الحجز':'صفحة التذاكر')+' الرسمية">'+icon('ticket','s20')+E.book+'</button>');
 if(E.menu)a.push('<button class="act press" data-menu>'+icon('menu','s20')+'المنيو</button>');
 if(E.tel)a.push('<a class="act press" href="tel:+966'+E.tel.replace(/\D/g,'').slice(1)+'">'+icon('phone','s20')+'اتصال</a>');
 if(E.web)a.push('<button class="act press" data-toast="يفتح '+E.web+'">'+icon('search','s20')+'الموقع</button>');
 a.push('<button class="act press" data-toast="جاهز ترسله لأصحابك">'+icon('share','s20')+'مشاركة</button>');
 return '<div class="acts">'+a.slice(0,4).join('')+'</div>';}
const row=(ic,l,v,act,attr)=>'<button class="irow" '+attr+'>'+icon(ic)+'<span><small>'+l+'</small><em>'+v+'</em></span>'+(act?'<i>'+act+'</i>':'')+'</button>';
function questions(k){const E=X[k],m=AGP[k].type;
 if(!E.menu)return ['محتاج تذكرة؟','متى أهدأ وقت؟','يناسب الأطفال؟','فيه مواقف؟'];
 return [E.book?'أبي أحجز':'يقبل حجز؟','كم الانتظار؟',/مطعم|أكل/.test(m)?'يناسب العائلة؟':'يناسب المذاكرة؟','فيه جلسات برا؟'];}
function answer(k,q){const P=AGP[k],E=X[k],has=f=>E.feats.some(x=>x.includes(f));
 if(/حجز|احجز|تذكر/.test(q)){if(E.book)return{t:E.book==='احجز'?'يقبل الحجز من صفحته الرسمية. افتحها واختر الوقت وعدد الأشخاص.':'التذاكر من الصفحة الرسمية'+(P.p?'، وتبدأ من '+P.p+' ر.س.':'.'),s:['الموقع الرسمي'],c:'مؤكد',a:[E.book==='احجز'?'افتح صفحة الحجز':'افتح صفحة التذاكر','data-toast="يفتح الصفحة الرسمية خارج سهيل"','ticket']};
  if(!E.menu)return{t:P.p?'التذكرة من '+P.p+' ر.س.':'الدخول بدون تذكرة.',s:['VisitSaudi'],c:'مؤكد'};
  return{t:'ما لقيت صفحة حجز له، والمراجعات تقول الجلوس بأولوية الوصول. للتأكيد اتصل عليهم.',s:['مراجعات Google Maps','آخر 30 يوم'],c:'ثقة متوسطة',a:E.tel?['اتصل بالمكان','data-call','phone']:null};}
 if(/انتظار|زحم|أهدأ|هاد/.test(q))return{t:'أهدأ وقت قبل المغرب. الزوار يذكرون: '+E.dis+'.',s:['أوقات الذروة','مراجعات Google Maps'],c:'تقديري',a:['دلّني الحين','data-dir="'+k+'"','go']};
 if(/برا|خارج/.test(q))return has('برا')?{t:'إيه، فيه جلسات برا.',s:['خصائص المكان في Google Maps'],c:'مؤكد'}:{t:'ما لقيت ذكر لجلسات خارجية. الأقرب لطلبك فيه جلسات برا تحت في «أماكن تشبهه».',s:['خصائص المكان','المراجعات'],c:'ثقة متوسطة',a:['ورّني البدائل','data-sim','down']};
 if(/مذاكر|لابتوب|واي|نت/.test(q))return has('إنترنت')?{t:'يناسبها: فيه إنترنت، والزوار يمدحون '+E.like+'.',s:['18 مراجعة تذكر المذاكرة'],c:'ثقة عالية'}:{t:'ما فيه دليل كافي إنه يناسب المذاكرة.',s:['مراجعات Google Maps'],c:'غير مؤكد',a:['ورّني البدائل','data-sim','down']};
 if(/عائل|أطفال|عايل/.test(q))return has('العائلة')||has('عائلي')?{t:'إيه، مذكور إنه يناسب العائلة.',s:['خصائص المكان في Google Maps'],c:'مؤكد'}:{t:'ما لقيت معلومة مؤكدة عن العائلة والأطفال.',s:['خصائص المكان','المراجعات'],c:'غير مؤكد',a:E.tel?['اتصل واسألهم','data-call','phone']:null};
 if(/موقف|سيار/.test(q))return has('مواقف')?{t:'فيه مواقف حسب خصائص المكان.',s:['Google Maps'],c:'مؤكد',a:['دلّني','data-dir="'+k+'"','go']}:{t:'ما لقيت معلومة مؤكدة عن المواقف.',s:['Google Maps'],c:'غير مؤكد'};
 if(/منيو|قائمة|أكل|سعر|بكم/.test(q))return E.menu?{t:'متوسط الطلب تقريباً '+P.p+' ر.س للشخص. وهذي صور المنيو.',s:['Google Maps','صور الزوار'],c:'تقديري',a:['افتح المنيو','data-menu','menu']}:{t:P.p?'التذكرة من '+P.p+' ر.س.':'الدخول مجاني.',s:['VisitSaudi'],c:'مؤكد'};
 if(/متى|يقفل|يفتح|دوام/.test(q))return{t:'الدوام اليوم: '+E.hours+'.',s:['Google Maps'],c:'مؤكد',a:['دلّني','data-dir="'+k+'"','go']};
 return{t:'ما لقيت جواب مؤكد على هذا. ما أبي أخمّن عليك.',s:['Google Maps','المراجعات','بحث الويب'],c:'غير مؤكد',a:E.tel?['اتصل واسألهم','data-call','phone']:null};}
function ask(q){q=q.trim();if(!q)return;const k=PL.k,card=$('#aq'),log=$('#aqLog'),w=document.createElement('p');
 log.querySelectorAll('.aq-work').forEach(x=>x.remove());PL.ts.forEach(clearTimeout);PL.ts=[];
 while(log.querySelectorAll('.aq-q').length>2){log.firstElementChild.remove();while(log.firstElementChild&&!log.firstElementChild.classList.contains('aq-q'))log.firstElementChild.remove();}
 log.insertAdjacentHTML('beforeend','<p class="aq-q">'+esc(q)+'</p>');w.className='aq-work';w.textContent='أقرا مراجعات Google Maps…';log.appendChild(w);card.classList.add('busy');
 const sc=views.place.querySelector('.scroll');const into=el=>{const d=el.getBoundingClientRect().bottom-($('#screen').getBoundingClientRect().bottom-110);if(d>0)sc.scrollBy({top:d,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};into(w);
 PL.ts.push(setTimeout(()=>{w.textContent='أتأكد من المصدر…';},600));
 PL.ts.push(setTimeout(()=>{if(offline()){w.remove();card.classList.remove('busy');log.insertAdjacentHTML('beforeend','<div class="aq-a"><p>ما فيه اتصال، فما أقدر أتأكد الحين.</p><button class="bp" data-retry="'+esc(q)+'">حاول مرة ثانية</button></div>');into(log.lastElementChild);return;}
  const r=answer(k,q);w.remove();card.classList.remove('busy');
  log.insertAdjacentHTML('beforeend','<div class="aq-a"><p>'+r.t+'</p><div class="aq-src"><span class="tag '+(r.c==='مؤكد'||r.c==='ثقة عالية'?'okt':'soon')+'">'+r.c+'</span>'+r.s.map(x=>'<span class="tag tint">'+x+'</span>').join('')+'</div>'+(r.a?'<button class="bp press" '+r.a[1]+'>'+icon(r.a[2],'s20'+(r.a[2]==='go'?' f':''))+r.a[0]+'</button>':'')+'</div>');into(log.lastElementChild);},1300));}
function renderPlace(k){PL.k=k;PL.ts.forEach(clearTimeout);PL.ts=[];const P=AGP[k],E=X[k],name=HOME.stress?'مقهى ومحمصة ركن الحكاية القديمة للقهوة المختصة':P.n;
 const off=offline(),far=noLoc();
 const f3=far?'<div><b>'+E.d+'</b><span>الحي</span></div>':'<div><b class="num">'+(off?'—':P.t+' د')+'</b><span>بالسيارة منك</span></div>';
 $('#plBody').innerHTML=
 '<div class="pl-hero"><img src="img/'+P.img+'.jpg" alt="'+esc(P.n)+'" class="ph"><span style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(16,12,8,.42),rgba(16,12,8,0) 30%,rgba(16,12,8,0) 68%,rgba(16,12,8,.4))"></span><span class="t-cap" style="position:absolute;bottom:40px;right:var(--m);font-size:11px;color:#fff">الصورة: Discover Makkah</span><span class="tag gphoto rim num" style="position:absolute;bottom:36px;left:var(--m);direction:ltr">1 / 6</span></div>'+
 '<div class="pl-sheet"><h1 class="pl-title sw">'+esc(name)+'</h1><p class="t-cap muted num" style="font-size:13px;margin-top:2px">'+P.type.split(' · ')[0]+' · '+E.d+' · ★ '+E.r+' ('+E.rc+')</p>'+
 '<div class="pl-status">'+(off?'<span class="tag soon">بدون اتصال · الدوام غير مؤكد</span>':'<span class="tag okt">مفتوح · '+P.open.replace('مفتوح دائماً','طول اليوم')+'</span>')+'<span class="tag tint">'+STAR.replace('<img','<img style="width:14px;height:14px"')+P.conf+'</span></div>'+
 actions(k)+
 '<div class="card facts3 num">'+f3+'<div><b class="num">'+(P.p?'<i class="ap">≈</i>'+P.p+' ر.س':'مجاني')+'</b><span>'+(P.p?(E.menu?'للشخص':'التذكرة من'):'الدخول')+'</span></div><div><b class="num">'+(off?'—':P.open.replace('يقفل ','').replace('مفتوح دائماً','24 ساعة'))+'</b><span>'+(P.open==='مفتوح دائماً'?'الدوام':'يقفل')+'</span></div></div>'+
 '<section class="aq" id="aq" aria-labelledby="aqT"><div class="aq-head"><span class="aq-orb"><img src="img/suhail-star.png" alt=""></span><div><h2 id="aqT" class="sw">اسألني عن المكان</h2><p>أقرا المراجعات وأدوّر لك، وأقول لك مصدري.</p></div></div><div class="aq-log" id="aqLog" aria-live="polite"></div><div class="aq-chips">'+questions(k).map(q=>'<button class="chip" data-q="'+q+'">'+q+'</button>').join('')+'</div><form class="aq-in" id="aqForm"><input id="aqInput" aria-label="سؤالك عن المكان" placeholder="اكتب سؤالك…" autocomplete="off" maxlength="160"><button class="send" aria-label="أرسل">'+icon('up','s20')+'</button></form></section>'+
 sec('تفاصيل المكان','')+'<div class="list info">'+
  row('moon','الدوام اليوم','<span class="num">'+E.hours+'</span>','الأسبوع','data-week aria-expanded="false"')+'<div class="week num" hidden>'+['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'].map(d=>'<span>'+d+'</span><span>'+E.hours+'</span>').join('')+'</div>'+
  row('pin','العنوان',E.addr+'، مكة','انسخ','data-toast="نسخنا العنوان"')+
  (E.tel?row('phone','الهاتف','<bdi class="num">'+E.tel+'</bdi>','اتصل','data-call'):'')+
  (E.web?row('search','الموقع الإلكتروني','<bdi>'+E.web+'</bdi>','افتح','data-toast="يفتح الموقع الرسمي"'):'')+
  (E.ig?row('user','الحساب الرسمي · Instagram','<bdi>'+E.ig+'</bdi>','افتح','data-toast="يفتح الحساب الرسمي"'):'')+
  (E.menu?row('menu','المنيو','صور من زوار Google Maps','شوفه','data-menu'):'')+
  (E.visit?row('check','دفع زوار سهيل عادة','<span class="num">⁦'+E.visit+'⁩ ر.س</span> <small>('+E.vc+' تأكيد)</small>','','data-toast="من تأكيدات الزوار في خطاك"'):'')+
 '</div><div class="feats">'+E.feats.map(f=>'<span class="tag">'+f+'</span>').join('')+'</div>'+
 sec('وش يقول <span class="sw">الزوار</span>','')+'<div class="card stack g3" style="padding:var(--s4);margin-top:var(--s3)"><span class="t-body" style="font-size:14px"><b style="color:var(--ok-ink)">يمدحون</b> '+E.like+'</span><span class="t-body" style="font-size:14px"><b style="color:var(--state-soon)">ينتقدون</b> '+E.dis+'</span><span class="t-cap muted" style="font-size:11px">ملخص بالذكاء الاصطناعي من مراجعات Google Maps · <button class="link" style="font-size:12px" data-toast="يفتح المراجعات بأسماء كتّابها في Google Maps">اقرأها بأسماء كتّابها</button></span></div>'+
 '<div id="plSim">'+sec('أماكن <span class="sw">تشبهه</span>','قريبة ونفس الطابع')+rail(E.sim.map(s=>placeCard(s[0],'tile',{why:s[1]})).join(''))+'</div>'+
 '<p class="attr">المعلومات من Google Maps'+(E.menu?'':' وVisitSaudi')+' · آخر تحقق قبل 3 أيام<br>بيانات هذا النموذج تجريبية</p></div>';
 $('#plBar').dataset.k=k;const sc=views.place.querySelector('.scroll');sc.scrollTop=0;
 $('#aqForm').addEventListener('submit',e=>{e.preventDefault();const i=$('#aqInput');ask(i.value);i.value='';});}
function plScroll(el){const sc=$('#plBody');sc.scrollTo({top:sc.scrollTop+el.getBoundingClientRect().top-$('#screen').getBoundingClientRect().top-110,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
function openPlace(k){if(!X[k])k='benedict';if(current==='place'){PL.stack.push(PL.k);renderPlace(k);}else{PL.stack=[];renderPlace(k);show('place');}
 $('#placeTop').classList.remove('solid');status.classList.add('light');}
function directions(k){const n=AGP[k].n;PL.dir=k;const b=$$('[data-sheetname="maps"] .rrow');b[0].dataset.toast='فتحنا الاتجاهات · سجّلنا '+n+' في خطاك';b[1].dataset.toast='فتحنا الاتجاهات في خرائط Apple';openSheet('maps');}
function openViewer(){$('#viewer').classList.add('on');$('#vstrip').scrollLeft=0;$('#vcount').textContent='1 / 3';}
/* capture phase: handle v22 controls before the older delegated handler */
$('#screen').addEventListener('click',e=>{const t=s=>e.target.closest(s);let el;const stop=()=>{e.preventDefault();e.stopPropagation();};
 if(el=t('[data-dir]')){stop();directions(el.dataset.dir||PL.k);return;}
 if(el=t('[data-place]')){stop();openPlace(el.dataset.place);return;}
 if(current==='place'&&t('[data-back]')&&PL.stack.length){stop();renderPlace(PL.stack.pop());return;}
 if(el=t('[data-q]')){stop();ask(el.dataset.q);return;}
 if(el=t('[data-retry]')){stop();ask(el.dataset.retry);return;}
 if(t('[data-menu]')){stop();openViewer();return;}
 if(t('[data-call]')){stop();location.href='tel:+966'+X[PL.k].tel.replace(/\D/g,'').slice(1);return;}
 if(t('[data-sim]')){stop();plScroll($('#plSim'));return;}
 if(t('[data-ask-jump]')){stop();plScroll($('#aq'));setTimeout(()=>$('#aqInput').focus({preventScroll:true}),450);return;}
 if(el=t('[data-week]')){stop();const w=el.nextElementSibling;w.hidden=!w.hidden;el.setAttribute('aria-expanded',String(!w.hidden));return;}
 if(t('[data-origin-open]')){stop();$('#originBtn').click();return;}
 if(el=t('[data-state]')){stop();setHome(el.dataset.state);return;}
 if(el=t('[data-whoin]')){stop();HOME.cleared=true;setWho(el.dataset.whoin);renderHome();toast(el.dataset.whoin==='local'?'أبشر، أقدّم لك اللي ما جربته':'أبشر، أبدأ لك بأشهر أماكن مكة');return;}
},true);
$$('[data-state-demo]').forEach(b=>b.addEventListener('click',()=>{const s=b.dataset.stateDemo;if(s==='stress'){HOME.stress=!HOME.stress;b.setAttribute('aria-pressed',String(!!HOME.stress));renderHome();renderPlace(PL.k);return;}if(s==='reset'){state.who=null;HOME.cleared=false;setHome('new');}else setHome(s);if(current!=='home'&&current!=='place')show('home');else if(current==='place')renderPlace(PL.k);}));
$('#filterApply').addEventListener('click',()=>setHome('filtered'));
form.addEventListener('submit',()=>{HOME.state='asked';});
$$('[data-sheetname="maps"] .rrow').forEach(b=>b.addEventListener('click',()=>{HOME.state='back';}));
const _show22=show;show=function(id,push){_show22(id,push);if(id==='home'){setHome(HOME.state);}if(id==='place'){if(!$('#plBody').children.length)renderPlace(PL.k);status.classList.add('light');}};
/* location outcomes drive the home state (runs after the older handlers) */
$$('[data-loc]').forEach(b=>b.addEventListener('click',()=>{HOME.state=b.dataset.loc==='deny'?'noloc':'new';}));
$('#screen').addEventListener('click',e=>{if(e.target.closest('[data-origin],[data-pick-hood]')){if(HOME.state==='noloc')HOME.state='new';setTimeout(()=>{if(current==='home')renderHome();},450);}});
window.SUHAIL={setHome,openPlace,ask};
renderHome();renderPlace('benedict');
