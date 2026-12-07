/* The conversation without Claude: what most viewers of the shared link get, so it has to hold a real exchange.
   Order matters: small talk, scope, then talk about places already shown, then a new search. Every fact comes from the city data. */
{
const B=window.__brain,J=window.__j,R=window.__r,AR=R.AR;
const nz=s=>String(s).replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[؟?!.،]/g,' ').replace(/\s+/g,' ').trim();
const CITY={riyadh:'الرياض',jeddah:'جدة',makkah:'مكة'};
const here=()=>R.cityId(),cn=()=>CITY[here()];
let SHOWN=[],SEEN=new Set(),cityOf='';
const sync=()=>{if(cityOf!==here()){cityOf=here();SHOWN=[];SEEN=new Set();}};
const shown=ids=>{sync();SHOWN=ids.slice();ids.forEach(k=>SEEN.add(k));};
const name=k=>AGP[k].n;
const say=(s,extra)=>Object.assign({say:s,ids:[]},extra);
const whys=(ids,w)=>Object.fromEntries(ids.map(k=>[k,typeof w==='function'?w(k):w]));

/* which shown place is meant: an ordinal, its name, or «هو/ـه» = the one on top */
function target(n,raw){const named=B.mentioned(raw,R.keys(here()));if(named.length)return named[0];
  if(!SHOWN.length)return null;
  const i=/الثالث|التالت|الاخير/.test(n)?2:/الثاني|التاني/.test(n)?1:0;return SHOWN[Math.min(i,SHOWN.length-1)];}
const refers=n=>/الاول|الثاني|التاني|الثالث|التالت|الاخير|(^| )(هو|هذا|هذي|المكان|فيه|عنده|له)( |$)|(يقفل|يفتح|دوامه|سعره|صرفه|موقعه|مواقفه|يميزه)( |$)/.test(n);

function act(n,raw){const k=target(n,raw);if(!k)return null;
  if(/(^| )(ضيف|اضف|حط)(ه|ها)?( |$)/.test(n)&&!/احفظ/.test(n)){
    if(B.MISH.ids.includes(k))return say(name(k)+' موجود في مشوارك من قبل.',{quiet:1});
    J.add(k);return say('أبشر، أضفت '+name(k)+' لمشوارك. تبي أرتّب لك باقي المحطات؟',{quiet:1,trace:[{label:'أضفت '+name(k)+' لمشوارك'}]});}
  if(/(^| )احفظ(ه|ها)?( |$)/.test(n)){R.save(k,true);return say('حفظت '+name(k)+'. تلقاه في «ملفي».',{quiet:1,trace:[{label:'حفظت '+name(k)}]});}
  if(/(^| )(افتح|ورني|وريني)(ه|ها)?( |$)|تفاصيل/.test(n))return say('أفتح لك '+name(k)+'.',{quiet:1,go:()=>openPlace(k)});
  if(/دلني|وين موقع|وينه|كيف اروح|الموقع|وين هو/.test(n))return say(name(k)+(X[k].d?' في '+X[k].d:'')+'، تقريباً '+AR(AGP[k].t)+' د بالسيارة. افتح صفحته واضغط «دلّني».',{ids:[k],why:whys([k],'الموقع من «دلّني»')});
  if(/متي|يقفل|يفتح|دوام|ساعات|مفتوح|فاتح|بكم|كم|سعر|صرف|حجز|احجز|مواقف|موقف|يناسب|ينفع|يميز|ابرز|وش فيه|عن /.test(n)&&(refers(n)||B.mentioned(raw,R.keys(here())).length)){
    const a=B.answerFor(k,raw);return say(name(k)+': '+a.t,{quiet:1});}
  return null;}

function others(){const it=B.mem('chat');
  if(!it)return say('قل لي وش تدور أول: قهوة، مطعم، فعالية، ولا معلم؟');
  const r=B.resolve(it,cn()),ids=r.ids.filter(k=>!SEEN.has(k)).slice(0,3);
  if(!ids.length)return say('ما عندي غير اللي عرضته لك في '+cn()+' بهذا الطلب. أوسّع لك: غيّر المطبخ أو الميزانية، أو قل «أي مطعم».');
  return say('طيب، شوف هذي بعد:',{ids,why:whys(ids,k=>B.whyFor(k,it,r.alt))});}

function bored(){const h=new Date().getHours();
  const [cat,when,line]=h>=4&&h<11?['cafe','الصبح','بدايتها قهوة']:h<15?['restaurant','الظهر','وقت غدا']:h<18?['tourism','العصر','وقت حلو لمشي ومعلم']:h<23?['restaurant','الليل','وقت عشا']:['cafe','آخر الليل','قهوة رايقة تكفي'];
  const ids=R.keys(here(),cat).slice().sort((a,b)=>AGP[a].t-AGP[b].t).slice(0,3);
  return say('ولا يهمك، الحين '+when+' و'+line+'. هذي الأقرب لك، ولو تبي يوم كامل قل «رتّب مشواري».',{ids,why:whys(ids,k=>B.whyOf(k)+' · ≈'+AR(AGP[k].t)+' د')});}

function reply(raw){sync();const n=nz(raw),p=B.parse(raw),asks=Object.keys(p).length>0;
  if(/^(السلام|سلام|هلا|هلو|مرحبا|اهلا|صباح|مساء|يا هلا)/.test(n)&&!asks&&n.length<40)
    return say((/السلام|^سلام/.test(n)?'وعليكم السلام':/صباح/.test(n)?'صباح النور':/مساء/.test(n)?'مساء النور':'يا هلا')+'، حيّاك. وش في بالك في '+cn()+': قهوة، أكل، ولا طلعة؟',{quiet:1});
  if(/^(شكرا|مشكور|يعطيك|تسلم|الله يعطيك|كفو|ممتاز|تمام|حلو)( |$)/.test(n)&&!asks&&n.length<30)return say('العفو، الله يعافيك. مشوار ممتع، ولا تنسى تأكّد زيارتك عشان تنحفظ في خطاك.',{quiet:1});
  if(/من انت|مين انت|وش انت|وش اسمك|وش تسوي|وش تقدر|كيف تساعد|انت مين/.test(n))
    return say('أنا سهيل، رفيق مشوارك. أدلّك على القهوة والمطاعم والفعاليات والمعالم في '+cn()+'، وأرتّب محطاتك، وأتذكر لك وين رحت في «خطاك».',{quiet:1});
  if(/طقس|الجو|حراره|فندق|فنادق|سكن|طيران|رحله جويه|تاشيره|اوبر|تاكسي|صرافه|مستشفي|صيدليه/.test(n))
    return say('ما عندي معلومة عن هذا. اللي أعرفه أماكن '+cn()+': قهوة ومطاعم وفعاليات ومعالم.',{quiet:1});
  const other=Object.keys(CITY).find(c=>c!==here()&&n.includes(nz(CITY[c])));
  if(other&&!/صرفت|رحت|زرت|اعجبت/.test(n))return say('أنا الحين على '+cn()+'. غيّر المدينة من أعلى الرئيسية، وأدلّك في '+CITY[other]+'.',{quiet:1});
  if(/(رتب|سو|خطط|ابني).{0,12}(مشوار|يوم|برنامج)|كمل.{0,8}مشوار|وش بعدها|المحطه الجايه/.test(n)){const to=/كمل|بعدها|الجايه/.test(n)?'journey':'plan';
    return say(to==='plan'?'أبشر، نرتّبه سوا.':'أبشر، هذي محطتك الجاية.',{quiet:1,go:()=>show(to)});}
  if(window.__kh&&/صرفت|خطاي|اعجبتني|وين رحت|زرتها|سجلي/.test(n)){const a=__kh.answer(raw);return say(a.text,{ids:a.ids,why:whys(a.ids,'من خطاك'),quiet:1});}
  if(!/(^| )(ابغا|ابغي|ابي|ودي|نبي|نبغي|ابحث|دور)( |$)/.test(n)){const a=act(n,raw);if(a)return a;}
  if(/^(غيره|غيرها|غيرهم|شي ثاني|شي غير|في غير|فيه غير|خيارات ثانيه|اعطني غير|وش بعد|كمان|بعد)( |$)/.test(n)||/(^| )(غيرها|غيره|غيرهم)$/.test(n))return others();
  if(/اوفر|ارخص/.test(n)&&p.max_spend==null){const c=B.cheaperThan(AG.lastBest);return say(c.text,{ids:c.ids,why:c.why});}
  const l=B.local(raw,here(),'chat');
  if(l.constrained){SEEN=new Set();return say(l.text,{ids:l.ids,why:l.why});}
  if(/ما ادري|مدري|محتار|اقترح|وش تنصح|على ذوقك|طفشان|طفشانه|زهقان|وين اروح|وين نروح|اي شي|أي شي/.test(n))return bored();
  return say('ما فهمت عليك تماماً. جرّب كذا: «قهوة هادية»، «عشا لبناني قريب»، «مكان للعيال»، أو «رتّب مشواري».',{quiet:1});}
window.__mind={reply,shown};
}
