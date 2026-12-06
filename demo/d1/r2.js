/* D1-R F02: chat (INT/replies), plan and journey are generated from the selected city's real places; no legacy names anywhere. */
{
const R=window.__r,AR=R.AR,nm=k=>AGP[k].n,one=k=>AGP[k].type.split(' · ')[0];
function pools(){const c=R.cityId();return{cafe:R.keys(c,'cafe'),rest:R.keys(c,'restaurant'),ev:R.keys(c,'event'),tour:R.keys(c,'tourism')};}
const cheap=ks=>ks.filter(k=>AGP[k].p).sort((a,b)=>AGP[a].p-AGP[b].p);
function build(){const P=pools(),cn=CITIES[WL.ci].n,food=[...P.cafe,...P.rest],late=food.filter(k=>X[k].hours&&R.LATE.test(X[k].hours));
  const mk=(key,steps,pool,why,fol,cons,sayF)=>{if(!pool.length){INT[key]=Object.assign({},INT.none,{steps:steps.slice(0,2),say:'ما عندي أماكن من هالنوع في '+cn+' بهالعرض. جرّب نوع ثاني.',follow:['شي ثاني']});return;}
    const b=pool[0],al=pool.slice(1,3);INT[key]={steps,say:sayF(b,al),best:[b,why],alts:al.map((k,i)=>[k,i?'خيار ثالث':'بديل قريب']),cons,follow:fol};};
  const S=(a,b,c)=>[a,b,c];
  mk('coffee',S('أفهم طلبك: قهوة','أدوّر في قهاوي '+cn,'أرتّبها حسب قربها من حيّك'),P.cafe,'الأقرب حسب حيّك (تقديري)',['أبي أوفر','أقرب لي','أضفه لمشواري'],['قهوة'],(b,a)=>'لقيت لك '+AR(1+a.length)+' خيارات في '+cn+'. أبدأ لك بـ '+nm(b)+(a.length?'، وعندك بدائل.':'.'));
  mk('late',S('أفهم طلبك: يقفل متأخر','أدوّر في الأماكن اللي دوامها يمتد لآخر الليل','أتأكد من الدوام المعلن'),late.length?late:food,late.length?'دوامه المعلن يمتد لآخر الليل':'الأقرب (الدوام غير مؤكد)',['أقرب لي','أضفه لمشواري'],['متأخر'],(b)=>nm(b)+' من الأماكن اللي دوامها المعلن يمتد لآخر الليل، وأنصحك تتأكد منه قبل ما تطلع.');
  mk('dinner',S('أفهم طلبك: عشا','أدوّر في مطاعم '+cn,'أرتّبها حسب القرب'),P.rest,'الأقرب حسب حيّك (تقديري)',['أبي أوفر','شي ثاني','أضفه لمشواري'],['عشا'],(b,a)=>nm(b)+' الأقرب لعشا في '+cn+(a.length?'، وعندك بدائل.':'.'));
  mk('events',S('أفهم طلبك: فعاليات','أدوّر في فعاليات '+cn,'أرتّبها حسب القرب'),P.ev,'فعالية في '+cn,['رتّبها في مشوار','شي ثاني'],['فعاليات'],(b,a)=>'من الفعاليات في '+cn+': '+nm(b)+(a.length?'، وعندك '+AR(a.length)+' بعده.':'.'));
  const nw=[...P.rest.slice(1),...P.cafe.slice(1)];
  mk('newp',S('أفهم طلبك: مكان جديد','أشوف خطاك عشان ما أكرر','أدوّر في المختلف'),nw,'ما زرته قبل',['أبي أوفر','أقرب لي'],['جديد'],(b)=>nm(b)+' مكان ما مرّ في خطاك، وهو من أماكن '+cn+'.');
  mk('landmark',S('أفهم طلبك: معلم','أدوّر في معالم '+cn,'أرتّبها حسب القرب'),P.tour,'من معالم '+cn,['رتّبها في مشوار','شي ثاني'],['معلم'],(b,a)=>nm(b)+' من معالم '+cn+(a.length?'، وعندك بدائل.':'.'));
  const ks=['late','dinner','events','newp','landmark'];const qs=['قهوة تقفل متأخر','عشا قريب منك','وش الفعاليات؟','مكان جديد ما جربته','معلم يستاهل الزيارة'];
  ks.forEach((k,i)=>{const b=INT[k].best?INT[k].best[0]:null;replies[i]=b?[qs[i],INT[k].say,AGP[b].img,nm(b)]:[qs[i],INT[k].say,'suhail-star','سهيل'];});
  /* plan: tourism/event → cafe → restaurant */
  const st=[P.tour[0]||P.ev[0],P.cafe[0],P.rest[0]].filter(Boolean),tm=['4:30 م','6:15 م','8:00 م'],alts=[P.tour.concat(P.ev).slice(1,3),P.cafe.slice(1,3),P.rest.slice(1,3)];
  const tl=$('[data-view=plan] .tl');
  if(tl)tl.innerHTML=st.map((k,i)=>'<div class="stop"><span class="dot">'+AR(i+1)+'</span><button class="li press" data-place="'+k+'"><img src="img/'+AGP[k].img+'.jpg" alt="'+esc(nm(k))+'"><span class="txt"><span class="t-cap muted num">'+tm[i]+' · ≈'+AR(AGP[k].t)+' د بالسيارة</span><b class="t-sub sw">'+esc(nm(k))+'</b><span class="t-cap muted">'+esc(one(k))+(AGP[k].p?' · <i class="ap">≈</i>'+AR(AGP[k].p)+' ر.س':'')+'</span></span></button>'+(alts[i].length?'<div class="alt"><span class="t-cap muted">بدائل:</span>'+alts[i].map(a=>'<button class="chip" data-place="'+a+'">'+esc(nm(a))+'</button>').join('')+'</div>':'')+'</div>').join('');
  const pm=$('[data-view=plan] .msg.me');if(pm)pm.textContent='أبي أزور مكان، بعده قهوة وعشا.';
  const ps=$('[data-view=plan] .msg.su');if(ps)ps.textContent='رتّبت لك '+AR(st.length)+' محطات في '+cn+'، والأوقات والمسافات تقديرية. ولكل محطة بدائل لو تبي تغيّر.';
  /* journey */
  const J=$('[data-view=journey]');if(!J)return;const done=P.cafe[0]||P.rest[0],next=P.rest[0]&&P.rest[0]!==done?P.rest[0]:(P.cafe[1]||P.cafe[0]);if(!done||!next)return;
  const imgs=J.querySelectorAll('.map img');if(imgs[0])imgs[0].src='img/'+AGP[done].img+'.jpg';if(imgs[1])imgs[1].src='img/'+AGP[next].img+'.jpg';
  const lab=[...J.querySelectorAll('.map span')].find(s=>/·/.test(s.textContent)&&/د$/.test(s.textContent.trim()));if(lab)lab.textContent=nm(next)+' · ≈'+AR(AGP[next].t)+' د';
  const sub=J.querySelector('.sheet .t-body');if(sub)sub.textContent='المحطة الجاية في '+cn+': '+nm(next)+'، وبديل جاهز لو غيّرت رأيك.';
  const jt=J.querySelector('.tl');if(jt)jt.innerHTML='<div class="stop row between" style="min-height:24px"><span class="dot"><svg class="ic s16"><use href="#i-check"/></svg></span><span class="muted t-body" style="font-size:14px">'+esc(nm(done))+'</span></div>'+
    '<div class="stop"><span class="dot" style="background:#fff;border:2px solid var(--navy)"></span><button class="li press" data-place="'+next+'"><img src="img/'+AGP[next].img+'.jpg" alt=""><span class="txt"><b class="t-sub sw">'+esc(nm(next))+'</b><span class="t-cap muted">'+esc(one(next))+' · ≈'+AR(AGP[next].t)+' د</span>'+(AGP[next].p?'<span class="t-cap num"><i class="ap">≈</i>'+AR(AGP[next].p)+' ر.س</span>':'')+'</span></button></div>'+
    '<div class="stop row between" style="min-height:24px"><span class="dot" style="background:transparent;border:2px dashed rgba(29,31,66,.35)"></span><span class="faint t-body" style="font-size:14px">بعده؟</span><button class="navy" data-go="plan" style="border:none;background:none;font-weight:700;cursor:pointer;font-size:13px;min-height:44px">رتّب باقي المشوار</button></div>';
  const jb=J.querySelector('.sheet > div:last-child');if(jb&&window.__dp)jb.innerHTML='<a class="bp" style="display:flex;justify-content:center;width:100%" href="'+esc(__dp.nav(next))+'" target="_blank" rel="noopener">دلّني على '+esc(nm(next))+'</a>';}
const _a=applyCity;applyCity=function(){_a();build();};
build();
}
