/* D1-R F02: chat (INT/replies) is generated from the selected city's real places; no legacy names anywhere. */
{
const R=window.__r,AR=R.AR,nm=k=>AGP[k].n,one=k=>AGP[k].type.split(' · ')[0];
function pools(){const c=R.cityId();return{cafe:R.keys(c,'cafe'),rest:R.keys(c,'restaurant'),ev:R.keys(c,'event'),tour:R.keys(c,'tourism')};}
const cheap=ks=>ks.filter(k=>AGP[k].p).sort((a,b)=>AGP[a].p-AGP[b].p);
function build(){const P=pools(),cn=CITIES[WL.ci].n,food=[...P.cafe,...P.rest],late=food.filter(k=>X[k].hours&&R.LATE.test(X[k].hours));
  const mk=(key,steps,pool,why,fol,cons,sayF)=>{if(!pool.length){INT[key]=Object.assign({},INT.none,{steps:steps.slice(0,2),say:'ما عندي أماكن من هالنوع في '+cn+' بهالعرض. جرّب نوع ثاني.',follow:['شي ثاني']});return;}
    const b=pool[0],al=pool.slice(1,3);INT[key]={steps,say:sayF(b,al),best:[b,why],alts:al.map((k,i)=>[k,i?'خيار ثالث':'بديل قريب']),cons,follow:fol};};
  const S=(a,b,c)=>[a,b,c];
  mk('coffee',S('أفهم طلبك: قهوة','أدوّر في قهاوي '+cn,'أرتّبها حسب قربها من حيّك'),P.cafe,'الأقرب حسب حيّك (تقديري)',['أبغى أوفر','أقرب لي','أضفه لمشواري'],['قهوة'],(b,a)=>'لقيت لك '+AR(1+a.length)+' خيارات في '+cn+'. أبدأ لك بـ '+nm(b)+(a.length?'، وعندك بدائل.':'.'));
  mk('late',S('أفهم طلبك: يقفل متأخر','أدوّر في الأماكن اللي دوامها يمتد لآخر الليل','أتأكد من الدوام المعلن'),late.length?late:food,late.length?'دوامه المعلن يمتد لآخر الليل':'الأقرب (الدوام غير مؤكد)',['أقرب لي','أضفه لمشواري'],['متأخر'],(b)=>nm(b)+' من الأماكن اللي دوامها المعلن يمتد لآخر الليل، وأنصحك تتأكد منه قبل ما تطلع.');
  mk('dinner',S('أفهم طلبك: عشا','أدوّر في مطاعم '+cn,'أرتّبها حسب القرب'),P.rest,'الأقرب حسب حيّك (تقديري)',['أبغى أوفر','شي ثاني','أضفه لمشواري'],['عشا'],(b,a)=>nm(b)+' الأقرب لعشا في '+cn+(a.length?'، وعندك بدائل.':'.'));
  mk('events',S('أفهم طلبك: فعاليات','أدوّر في فعاليات '+cn,'أرتّبها حسب القرب'),P.ev,'فعالية في '+cn,['رتّبها في مشوار','شي ثاني'],['فعاليات'],(b,a)=>'من الفعاليات في '+cn+': '+nm(b)+(a.length?'، وعندك '+AR(a.length)+' بعده.':'.'));
  const nw=[...P.rest.slice(1),...P.cafe.slice(1)];
  mk('newp',S('أفهم طلبك: مكان جديد','أشوف خطاك عشان ما أكرر','أدوّر في المختلف'),nw,'ما زرته قبل',['أبغى أوفر','أقرب لي'],['جديد'],(b)=>nm(b)+' مكان ما مرّ في خطاك، وهو من أماكن '+cn+'.');
  mk('landmark',S('أفهم طلبك: معلم','أدوّر في معالم '+cn,'أرتّبها حسب القرب'),P.tour,'من معالم '+cn,['رتّبها في مشوار','شي ثاني'],['معلم'],(b,a)=>nm(b)+' من معالم '+cn+(a.length?'، وعندك بدائل.':'.'));
  const ks=['late','dinner','events','newp','landmark'];const qs=['قهوة تقفل متأخر','عشا قريب منك','وش الفعاليات؟','مكان جديد ما جربته','معلم يستاهل الزيارة'];
  ks.forEach((k,i)=>{const b=INT[k].best?INT[k].best[0]:null;replies[i]=b?[qs[i],INT[k].say,AGP[b].img,nm(b)]:[qs[i],INT[k].say,'suhail-star','سهيل'];});
}
const _a=applyCity;applyCity=function(){_a();build();};
build();
}
