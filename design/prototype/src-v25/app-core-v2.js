/* Pure logic for app.html (tested by app-core.test.mjs). Search logic is local test logic, not the live assistant. */
import {PLACES} from "./search-data.js";
export {PLACES};
export const AR=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
export const norm=s=>s.trim().replace(/\s+/g," ");

/* ---- bar geometry: one source of truth ---- */
/* keyboard height from visualViewport; small deltas (Safari toolbars) are not a keyboard */
export function kbHeight(innerH,vv){if(!vv)return 0;const k=Math.round(innerH-vv.height-vv.offsetTop);return k>120?k:0;}
/* bar top (px from frame top). Closed keyboard ignores vvTop (iOS 26 can leave it stale after blur) */
export function barY({view,heroY,scrollTop,frameH,barH,kb,vvTop,vvH,safe}){
  if(view==="home")return heroY-scrollTop;
  if(kb>0)return Math.round(vvTop+vvH-10-barH);
  return frameH-safe-barH;}

/* ---- search (moved from search-r2.html) ---- */
export const CITIES={riyadh:{name:"الرياض",hood:"العليا",g2:"نوّرت الريـاض",pos:"86% 50%"},jeddah:{name:"جدة",hood:"الشاطئ",g2:"نوّرت جـدة",pos:"50% 55%"},makkah:{name:"مكة",hood:"العزيزية",g2:"نوّرت مكـة",pos:"50% 60%"}};
export const IDEAS={riyadh:["قهوة هادية أقدر أشتغل فيها","عشاء نجدي قريب","مطعم يناسب جمعة الربع"],jeddah:["قهوة مختصة قريبة","عشاء على البحر","كافيه بجلسة هادية"],makkah:["قهوة مختصة في العوالي","عشاء عائلي قريب","حلا وقهوة بعد العشاء"]};
const PHRASES=["قهوة مختصة قريبة","قهوة هادية أقدر أشتغل فيها","قهوة وحلا","قهوة بجلسات خارجية","عشاء عائلي قريب","عشاء هادي لشخصين","عشاء على البحر","مطعم سعره معقول","مطعم يناسب جمعة الربع","فطور متأخر"];
/* test-only drive time derived from the id, always shown as "تقديري" */
export const mins=p=>{let s=0;for(const c of p.id)s=(s*31+c.charCodeAt(0))%997;return 4+s%15;};
export const spend=p=>p.low!=null&&p.spendStatus!=="unknown"?(p.high&&p.high!==p.low?`${AR(Math.round(p.low))} إلى ${AR(Math.round(p.high))}`:`${AR(Math.round(p.low))}+`):null;
export function intent(q,city){
  const t=norm(q),lt=t.toLowerCase();const pool=PLACES.filter(p=>p.city===city);
  const name=pool.find(p=>(p.n.length>2&&t.includes(p.n))||(p.en&&lt.includes(p.en.toLowerCase()))||(t.length>=3&&p.n.startsWith(t)));
  if(name)return{kind:"name",place:name};
  const cafe=/قهو|كافي|كوفي|حلا|شتغل|مذاكر/.test(t),food=/عشا|غدا|مطعم|فطور|اكل|أكل|نجدي|بحري|جمعة/.test(t);
  return{kind:"describe",cat:cafe&&!food?"cafe":food&&!cafe?"restaurant":null,quiet:/هاد|هدو/.test(t),work:/شتغل|مذاكر|لابتوب/.test(t),cheap:/رخيص|أرخص|ارخص|معقول|اوفر|أوفر/.test(t),near:/قريب|أقرب|اقرب/.test(t)};}
export function rank(it,city,sortBy){
  const pool=PLACES.filter(p=>p.city===city&&(!it.cat||p.cat===it.cat));
  if(sortBy==="near")return [...pool].sort((a,b)=>mins(a)-mins(b)).slice(0,3).map((p,i)=>({p,lab:i?null:"الأقرب"}));
  if(sortBy==="cheap")return pool.filter(spend).sort((a,b)=>a.low-b.low).slice(0,3).map((p,i)=>({p,lab:i?null:"الأوفر"}));
  const kw=[it.quiet&&/هاد|هدو|جلس/,it.work&&/عمل|شغل|هاد|جلس/].filter(Boolean);
  const score=p=>p.pos.length+kw.reduce((a,r)=>a+(r.test(p.pos.join(" ")+p.desc)?3:0),0)-mins(p)*.05;
  const best=[...pool].sort((a,b)=>score(b)-score(a))[0];
  const near=pool.filter(p=>p!==best).sort((a,b)=>mins(a)-mins(b))[0];
  const cheap=pool.filter(p=>p!==best&&p!==near&&spend(p)).sort((a,b)=>a.low-b.low)[0];
  return [best&&{p:best,lab:"الأنسب لك"},near&&{p:near,lab:"الأقرب"},cheap&&{p:cheap,lab:"الأوفر"}].filter(Boolean);}
export function results(it,city,sortBy){
  if(it.kind==="name")return [{p:it.place,lab:"المطابق"},...rank({cat:it.place.cat},city).filter(r=>r.p!==it.place).slice(0,2).map(r=>({p:r.p,lab:null}))];
  return rank(it,city,sortBy);}
export function why(p,lab){
  if(lab==="الأقرب")return "أقرب خيار لك بين الأماكن اللي تناسب طلبك.";
  if(lab==="الأوفر")return "أقل صرف تقديري بين الخيارات.";
  return p.pos.length?"يمدحون فيه "+p.pos.slice(0,2).join(" و")+".":p.desc;}
export function reply(it,city,n,sortBy){
  const c=CITIES[city].name;
  if(it.kind==="name")return `هذا «${it.place.n}» في ${c}، وتحته خياران قريبان من نفس النوع لو حاب تقارن.`;
  if(sortBy==="near")return "رتبت لك نفس الطلب حسب الأقرب لك.";
  if(sortBy==="cheap")return "رتبت لك نفس الطلب من الأوفر، والأسعار تقديرية.";
  const what=it.cat==="cafe"?"كافيه":it.cat==="restaurant"?"مطعم":"مكان";
  const q=[it.quiet&&"هادي",it.work&&"تقدر تشتغل فيه",it.cheap&&"سعره معقول"].filter(Boolean).join(" و");
  const lead=`فهمت إنك تبي ${what}${q?" "+q:""} في ${c}.`;
  return n>=3?`${lead} اخترت لك ثلاثة: الأنسب لطلبك، والأقرب، والأوفر.`:`${lead} لقيت ${n===1?"خيار واحد":"خيارين"} بس يناسبون طلبك.`;}
export function suggest(q,city){
  const t=norm(q);
  return{t,long:t.length>28,
    places:t.length>=2?PLACES.filter(p=>p.city===city&&(p.n.includes(t)||p.en.toLowerCase().includes(t.toLowerCase()))).slice(0,3):[],
    phrases:t?PHRASES.filter(s=>s.includes(t)&&s!==t).slice(0,4):[]};}

/* ---- place hours: only simple, explicit schedules become open/closed; anything vague is "unknown" ---- */
const DAYS=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const VAGUE=/الغداء|العشاء|\sأو\s|حسب|راجع|صباح|مساء|ظهر|يحتاج|غير واضح|الويكند|أيام الأسبوع|منتصف/;
const mm=(h,m)=>+h*60+ +m;
function dayset(s){s=s.replace(/من|إلى/g,m=>m==="إلى"?"–":"").trim();
  if(!s||/يومي/.test(s))return null;
  const r=s.match(/(\S+)\s*–\s*(\S+)/);
  if(r){const a=DAYS.indexOf(r[1]),b=DAYS.indexOf(r[2]);if(a<0||b<0)return undefined;const out=[];for(let i=a;;i=(i+1)%7){out.push(i);if(i===b)break;}return out;}
  const ds=s.split(/\s*و\s*|\s+/).map(x=>DAYS.indexOf(x.replace(/^و/,"")));
  return ds.length&&ds.every(d=>d>=0)?ds:undefined;}
/* V4 review #4/#5: hours as the UI may show them. Confidence hedges («يحتاج تأكيد», «تقرير صحفي») → not shown at all;
   other bracketed side notes are dropped; Arabic 12h times («9 صباحًا», «4 م», «1 ظهرًا») become 24h before parsing. */
const UNCONF=/يحتاج تأكيد|تقرير صحفي/;
const AMPM=/(\d{1,2})(?::(\d\d))?\s*(صباحًا|صباحا|ص|ظهرًا|ظهرا|مساءً|مساء|م)(?![ء-ي])/g;
function cleanHours(text){
  if(!text||UNCONF.test(text))return null;
  return text.replace(/\s*\([^)]*\)\.?/g,"").replace(/منتصف الليل/g,"00:00").replace(AMPM,(_,h,m="00",p)=>{h=+h%12;if(/^(م|مساء|ظهر)/.test(p))h+=12;return String(h).padStart(2,"0")+":"+m;})
    .replace(/\s*–\s*/g,"–").trim();}
export function hoursToday(raw,date){const text=cleanHours(raw);
  if(!text||VAGUE.test(text))return null;
  const day=date.getDay();let base=null,hit=null;
  for(const seg of text.split("؛").map(s=>s.replace(/يوميًا|يوميا/g,"").trim())){
    const full=seg.match(/(\d\d):(\d\d)–(\d\d):(\d\d)/),until=seg.match(/حتى\s*(\d\d):(\d\d)/);
    if(!full&&!until)return null;
    const ds=dayset(seg.slice(0,(full||until).index));if(ds===undefined)return null;
    const prev=hit||base;
    const open=full?mm(full[1],full[2]):prev?.open;if(open==null)return null;
    let close=full?mm(full[3],full[4]):mm(until[1],until[2]);if(close<=open)close+=1440;
    const v={open,close};
    if(ds===null){if(!base)base=v;else return null;}
    else if(ds.includes(day))hit=v;}
  return hit||base;}
const clock=m=>{m=((m%1440)+1440)%1440;const h=Math.floor(m/60),mi=m%60;return AR((h%12)||12)+":"+AR(String(mi).padStart(2,"0"))+(h<12?" ص":" م");};
export function openState(text,date){
  const now=date.getHours()*60+date.getMinutes();
  const t=hoursToday(text,date);if(!t)return{state:"unknown",label:"الدوام غير مؤكد"};
  const y=hoursToday(text,new Date(date.getTime()-864e5));
  if(y&&y.close>1440&&now<y.close-1440)return{state:"open",label:"مفتوح · يقفل "+clock(y.close)};
  if(now>=t.open&&now<t.close)return{state:"open",label:"مفتوح · يقفل "+clock(t.close)};
  const nx=now<t.open?t:hoursToday(text,new Date(date.getTime()+864e5));
  return{state:"closed",label:nx?"مغلق · يفتح "+clock(nx.open):"مغلق"};}

/* ---- place actions: only real links, never placeholders ---- */
const real=u=>typeof u==="string"&&/^https?:\/\//.test(u)&&!/\.example(\/|$)|example\.com/.test(u);
export function actions(d){return[
  d.phone&&{k:"call",href:"tel:"+String(d.phone).replace(/[^\d+]/g,""),label:"اتصال"},
  real(d.menu)&&{k:"menu",href:d.menu,label:"المنيو"},
  real(d.reserve)&&{k:"reserve",href:d.reserve,label:d.cat==="event"?"التذاكر":"احجز"},
  real(d.web)&&{k:"web",href:d.web,label:"الموقع"}].filter(Boolean);}
/* hours text → readable lines (12h, Arabic digits). Unparsed text is returned as-is, never rewritten. */
export function hoursLines(raw){const text=cleanHours(raw)??raw;
  if(!text)return[];
  const t=s=>{const [h,m]=s.split(":");return clock(mm(h,m));};
  const segs=text.split("؛").map(s=>s.trim()).filter(Boolean);
  if(!segs.every(s=>/\d\d:\d\d–\d\d:\d\d|حتى\s*\d\d:\d\d/.test(s)))return[text];
  return segs.map(s=>{const r=s.match(/(\d\d:\d\d)–(\d\d:\d\d)/),u=s.match(/حتى\s*(\d\d:\d\d)/);
    const days=s.slice(0,(r||u).index).replace(/[:،]\s*$/,"").trim()||"يوميًا";
    return days+": "+(r?t(r[1])+" إلى "+t(r[2]):"حتى "+t(u[1]))+s.slice((r||u).index+(r||u)[0].length).replace(/^\s*يوميًا/,"");});}
/* today's hours as one line («١:٠٠ م – ١٢:٣٠ ص»); null when the schedule is vague, so the UI shows the raw text */
export function todayLine(text,date){const t=hoursToday(text,date);return t?clock(t.open)+" – "+clock(t.close):null;}
/* why a similar place is suggested: a shared fit tag, else lower spend, else same kind. Never invented. */
export function simReason(base,s){
  const tag=(s.fit||[]).find(t=>(base.fit||[]).includes(t));if(tag)return"مثله: "+tag;
  const known=x=>x.low!=null&&x.spendStatus!=="unknown";
  if(known(s)&&known(base)&&s.low<base.low)return"صرفه أقل";
  return"من نفس النوع";}
/* V4 §9: the decision facts (arrival · spend · hours), only what we can back.
   Missing or unsupported → no cell (the strip reflows); estimated → «≈»; unknown hours → no cell. */
const HIDE_SPEND=new Set(["unknown","archived_check_before_display"]);
export function factCells(d,now){
  const out=[{key:"eta",value:"≈ "+AR(mins(d))+" د",label:"بالسيارة",approx:true}];
  if(d.low!=null&&!HIDE_SPEND.has(d.spendStatus)){
    const lo=Math.round(d.low),hi=d.high!=null?Math.round(d.high):lo,approx=d.spendStatus!=="published_ticket";
    out.push({key:"spend",value:(approx?"≈ ":"")+(hi>lo?AR(lo)+"–"+AR(hi):AR(lo)),label:"للشخص",approx});}
  const o=openState(d.hours,now);
  if(o.state!=="unknown"){const [v,l=""]=o.label.split(" · ");out.push({key:"hours",value:v,label:l,state:o.state,approx:false});}
  return out;}
/* Google Maps link built only from the stored place_id (Google terms: we keep place_id, Maps shows the rest live) */
export function mapsUrl(d){return d&&d.gpid?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(d.n||"")+"&query_place_id="+encodeURIComponent(d.gpid):null;}
/* rating capsule text, only for a real 1–5 rating; nothing when the data has none */
export function ratingLabel(r){return typeof r==="number"&&r>=1&&r<=5?AR(r.toFixed(1)).replace(".","٫"):null;}
/* the hours row on the place page: {label,value,lines} or null (row hidden). Never states what the data does not say. */
export function hoursView(raw,date){
  const today=todayLine(raw,date);
  const week=[0,1,2,3,4,5,6].some(i=>hoursToday(raw,new Date(date.getTime()+i*864e5)));
  const lines=week?hoursLines(raw):[];
  if(today)return{label:"اليوم",value:today,lines};
  if(week)return{label:"اليوم",value:"مغلق اليوم",lines};
  if(raw&&!UNCONF.test(raw)&&/حسب اليوم/.test(raw))return{label:"الدوام",value:"يختلف حسب اليوم",lines:[]};
  return null;}
/* clear glass shows the photo through it, so glyph colour follows the photo: mean relative luminance of the sampled area < .2 → dark */
export function isDarkArea(rgba){if(!rgba||rgba.length<4)return false;let s=0,n=0;
  const lin=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;};
  for(let i=0;i+3<rgba.length;i+=16){s+=.2126*lin(rgba[i])+.7152*lin(rgba[i+1])+.0722*lin(rgba[i+2]);n++;}return n>0&&s/n<.2;}
/* Filter by type (2026-12-05): the stored subcategories fold into a few main types per category.
   Tags about ambience or use (e.g. «عمل ومذاكرة», «وجهة مفتوحة») are not types: that is for the place page or asking Suhail. */
const TYPES={
  restaurant:[["سعودي",["سعودي","نجدي","حجازي"]],["شرقي ومشاوي",["لبناني","شرق أوسطي","مصري","تركي","مشاوي","كباب"]],["برجر",["برجر","أمريكي"]],
    ["إيطالي",["إيطالي","بيتزا","باستا"]],["آسيوي",["ياباني","روباتا","بيروفي","نيكّي"]],["بحري",["بحري"]],["ستيك",["ستيك"]],["فرنسي ومتوسطي",["فرنسي","متوسطي"]]],
  cafe:[["قهوة مختصة",["قهوة مختصة","محمصة","قهوة"]],["حلويات",["حلويات"]],["مخابز",["مخبز","مخابز"]]],
  shopping:[["مولات",["مول"]],["أسواق",["سوق","سوق شعبي"]],["متاجر",["متجر","متاجر"]]],
  event:[["رياضة",["كرة القدم","رياضة","جري"]],["ثقافة وفنون",["ثقافة","تجربة ثقافية دائمة","معرض","متحف"]],["أسواق موسمية",["سوق موسمي"]],["طبيعة",["الحياة البرية"]]],
  tourism:[["تاريخ وتراث",["تاريخي","معلم تاريخي","ثقافي"]],["متاحف",["متحف"]],["طبيعة",["طبيعة"]]]};
export function typeOf(d){const sub=d.sub||[];return (TYPES[d.cat]||[]).filter(([,raw])=>raw.some(r=>sub.includes(r))).map(([t])=>t);}
/* only types that actually narrow the list (some places, not all), most common first */
export function typeOpts(items){const n={};items.forEach(d=>typeOf(d).forEach(t=>n[t]=(n[t]||0)+1));
  return Object.entries(n).filter(([,k])=>k<items.length).sort((a,b)=>b[1]-a[1]).map(([t])=>t);}
/* sort, not filter: «الأعلى تقييمًا» joins only when at least two places carry a rating. LTR order for the RTL segmented control. */
export function sortOpts(items){const o=[{value:"cheap",label:"الأوفر"},{value:"near",label:"الأقرب"}];
  return items.filter(d=>typeof d.rating==="number").length>=2?[{value:"rated",label:"الأعلى تقييمًا"},...o]:o;}
