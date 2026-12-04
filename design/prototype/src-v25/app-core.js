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
