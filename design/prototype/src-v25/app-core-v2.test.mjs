import test from "node:test";
import assert from "node:assert/strict";
import {kbHeight,barY,rank,intent} from "./app-core-v2.js";

test("barY home follows the hero minus home scroll",()=>{
  assert.equal(barY({view:"home",heroY:324,scrollTop:100,frameH:844,barH:52,kb:0,vvTop:0,vvH:844,safe:44}),224);
});
test("barY keyboard open sits 10 above the visual viewport bottom",()=>{
  assert.equal(barY({view:"search",heroY:324,scrollTop:0,frameH:844,barH:52,kb:336,vvTop:20,vvH:488,safe:44}),20+488-10-52);
});
test("barY closed keyboard ignores stale offsetTop",()=>{
  assert.equal(barY({view:"results",heroY:324,scrollTop:0,frameH:844,barH:52,kb:0,vvTop:300,vvH:844,safe:44}),844-44-52);
});
test("kbHeight under 120 counts as closed",()=>{
  assert.equal(kbHeight(844,{height:790,offsetTop:0}),0);
  assert.equal(kbHeight(844,{height:500,offsetTop:0}),344);
});
test("rank returns up to 3 unique labelled places",()=>{
  const out=rank(intent("قهوة هادية أقدر أشتغل فيها","riyadh"),"riyadh");
  assert.ok(out.length>0&&out.length<=3);
  assert.equal(new Set(out.map(r=>r.p.id)).size,out.length);
  assert.equal(out[0].lab,"الأنسب لك");
});
import {hoursToday,openState,actions} from "./app-core-v2.js";
const at=(d,hh,mm=0)=>new Date(2026,11,d,hh,mm); /* Dec 2026: 3=Thu, 4=Fri, 7=Mon */
test("hoursToday: daily range with a Thursday late close",()=>{
  assert.deepEqual(hoursToday("13:00–23:30؛ الخميس والجمعة حتى 00:30",at(3,12)),{open:780,close:1470});
  assert.deepEqual(hoursToday("13:00–23:30؛ الخميس والجمعة حتى 00:30",at(7,12)),{open:780,close:1410});
});
test("hoursToday: day ranges pick today's segment",()=>{
  const t="السبت–الأربعاء 06:00–00:00؛ الخميس 06:00–00:30؛ الجمعة 08:00–00:30";
  assert.deepEqual(hoursToday(t,at(7,10)),{open:360,close:1440});
  assert.deepEqual(hoursToday(t,at(4,10)),{open:480,close:1470});
});
test("hoursToday: ambiguous text returns null",()=>{
  assert.equal(hoursToday("الغداء الأحد–الأربعاء 12:30–15:30؛ العشاء يوميًا 18:30–23:00",at(7,12)),null);
  assert.equal(hoursToday("حتى 2 صباحًا أو 3 صباحًا بحسب اليوم",at(7,12)),null);
  assert.equal(hoursToday(null,at(7,12)),null);
});
test("openState: open, closed, after-midnight and unknown",()=>{
  const t="السبت–الأربعاء 06:00–00:00؛ الخميس 06:00–00:30؛ الجمعة 08:00–00:30";
  assert.deepEqual(openState(t,at(7,10)),{state:"open",label:"مفتوح · يقفل ١٢:٠٠ ص"});
  assert.deepEqual(openState(t,at(7,5)),{state:"closed",label:"مغلق · يفتح ٦:٠٠ ص"});
  assert.equal(openState("13:00–23:30؛ الخميس والجمعة حتى 00:30",at(4,0,15)).state,"open");
  assert.deepEqual(openState("قريبًا",at(7,10)),{state:"unknown",label:"الدوام غير مؤكد"});
});
test("actions keep only real links",()=>{
  const a=actions({phone:"920035739",menu:"https://x.example/m",reserve:"https://eatapp.co/r",web:null});
  assert.deepEqual(a.map(x=>x.k),["call","reserve"]);
  assert.equal(a[0].href,"tel:920035739");
});
import {hoursLines} from "./app-core-v2.js";
test("hoursLines turns 24h ranges into readable Arabic lines",()=>{
  assert.deepEqual(hoursLines("السبت–الأربعاء 06:00–00:00؛ الجمعة 08:00–00:30"),["السبت–الأربعاء: ٦:٠٠ ص إلى ١٢:٠٠ ص","الجمعة: ٨:٠٠ ص إلى ١٢:٣٠ ص"]);
  assert.deepEqual(hoursLines("13:00–23:30؛ الخميس والجمعة حتى 00:30"),["يوميًا: ١:٠٠ م إلى ١١:٣٠ م","الخميس والجمعة: حتى ١٢:٣٠ ص"]);
  assert.deepEqual(hoursLines("9 صباحًا–11 مساءً يوميًا"),["يوميًا: ٩:٠٠ ص إلى ١١:٠٠ م"]);
});
test("hoursLines keeps unparseable segments as raw text instead of throwing",()=>{
  assert.deepEqual(hoursLines("13:00–23:30؛ الغداء 13:00"),["13:00–23:30؛ الغداء 13:00"]);
});
test("openState does not invent tomorrow's opening time",()=>{
  /* Monday-only schedule, checked Monday 23:00 → closed, tomorrow unknown */
  assert.deepEqual(openState("الاثنين 09:00–17:00",new Date(2026,11,7,23)),{state:"closed",label:"مغلق"});
});

/* details pass (R06b/R06c): today's hours line and the similar-place reason */
import {todayLine,simReason} from "./app-core-v2.js";
test("todayLine gives today's span in 12h Arabic",()=>{
  // 2026-12-03 is a Thursday: «الخميس والجمعة حتى 00:30» applies
  assert.equal(todayLine("13:00–23:30؛ الخميس والجمعة حتى 00:30",new Date(2026,11,3,10)),"١:٠٠ م – ١٢:٣٠ ص");
  assert.equal(todayLine("13:00–23:30؛ الخميس والجمعة حتى 00:30",new Date(2026,11,1,10)),"١:٠٠ م – ١١:٣٠ م");
});
test("todayLine is null for vague hours, so the raw text is shown instead",()=>{
  assert.equal(todayLine("الغداء والعشاء حسب اليوم",new Date(2026,11,3,10)),null);
  assert.equal(todayLine("",new Date()),null);
});
test("simReason prefers a shared fit tag, then lower spend, then same kind",()=>{
  const base={id:"a",fit:["عوائل","جلسات خارجية"],low:60};
  assert.equal(simReason(base,{id:"b",fit:["جلسات خارجية"],low:90}),"مثله: جلسات خارجية");
  assert.equal(simReason(base,{id:"c",fit:[],low:40}),"صرفه أقل");
  assert.equal(simReason(base,{id:"d",fit:[],low:null}),"من نفس النوع");
  assert.equal(simReason({id:"a",fit:[],low:null},{id:"e",fit:["عوائل"],low:30}),"من نفس النوع");
});
test("simReason never claims lower spend when spend is marked unknown",()=>{
  assert.equal(simReason({id:"a",fit:[],low:80},{id:"b",fit:[],low:30,spendStatus:"unknown"}),"من نفس النوع");
});

/* V4 §9: decision facts are only what we can back. Missing → no cell; estimated → «≈»; unknown hours → no cell */
import {factCells} from "./app-core-v2.js";
const THU10=new Date(2026,11,3,10);
test("factCells drops spend and hours when unknown (Camel Step: arrival only)",()=>{
  const c=factCells({id:"x",low:null,high:null,spendStatus:"unknown",hours:null},THU10);
  assert.deepEqual(c.map(x=>x.key),["eta"]);
  assert.equal(c[0].label,"بالسيارة");assert.equal(c[0].approx,true);assert.match(c[0].value,/^≈ /);
});
test("factCells marks estimated spend with ≈ and a range low→high",()=>{
  const s=factCells({id:"x",low:100,high:140,spendStatus:"estimated",hours:null},THU10).find(x=>x.key==="spend");
  assert.equal(s.value,"≈ ١٠٠–١٤٠");assert.equal(s.label,"للشخص");assert.equal(s.approx,true);
});
test("factCells shows a published price as exact",()=>{
  const s=factCells({id:"x",low:50,high:50,spendStatus:"published_ticket",hours:null},THU10).find(x=>x.key==="spend");
  assert.equal(s.value,"٥٠");assert.equal(s.approx,false);
});
test("factCells hides archived spend that must be checked before display",()=>{
  assert.equal(factCells({id:"x",low:80,high:120,spendStatus:"archived_check_before_display",hours:null},THU10).some(x=>x.key==="spend"),false);
});
test("factCells hours: open → state + closing time; vague text → no cell, never «غير مؤكد»",()=>{
  const h=factCells({id:"x",low:null,spendStatus:"unknown",hours:"09:00–23:00"},THU10).find(x=>x.key==="hours");
  assert.deepEqual([h.value,h.label,h.state],["مفتوح","يقفل ١١:٠٠ م","open"]);
  const v=factCells({id:"x",low:null,spendStatus:"unknown",hours:"الغداء والعشاء حسب اليوم"},THU10);
  assert.equal(v.some(x=>x.key==="hours"),false);
  assert.equal(JSON.stringify(v).includes("غير مؤكد"),false);
});

import {mapsUrl,ratingLabel} from "./app-core-v2.js";
test("mapsUrl: Google Maps search URL from the stored place_id only",()=>{
  assert.equal(mapsUrl({n:"روكا",gpid:"ChIJabc"}),"https://www.google.com/maps/search/?api=1&query=%D8%B1%D9%88%D9%83%D8%A7&query_place_id=ChIJabc");
  assert.equal(mapsUrl({n:"روكا",gpid:null}),null);
  assert.equal(mapsUrl({n:"x",gpid:"a b&c"}),"https://www.google.com/maps/search/?api=1&query=x&query_place_id=a%20b%26c");});
test("ratingLabel: shown only when a numeric rating exists",()=>{
  assert.equal(ratingLabel(4.6),"٤٫٦");assert.equal(ratingLabel(4),"٤٫٠");
  assert.equal(ratingLabel(null),null);assert.equal(ratingLabel(undefined),null);assert.equal(ratingLabel(0),null);assert.equal(ratingLabel(7),null);});

import {hoursView} from "./app-core-v2.js";
const FRI=new Date(2026,11,4,12,0),SAT=new Date(2026,11,5,12,0);
test("hoursView: same 12h hours every day → today's line, week toggle",()=>{
  const v=hoursView("9 صباحًا–11 مساءً يوميًا",SAT);assert.equal(v.value,"٩:٠٠ ص – ١١:٠٠ م");assert.equal(v.label,"اليوم");assert.ok(v.lines.length>=1);});
test("hoursView: parsed schedule that skips today → «مغلق اليوم», not «يختلف»",()=>{
  const v=hoursView("السبت–الخميس 08:00–23:00",FRI);assert.equal(v.value,"مغلق اليوم");assert.ok(v.lines.length>=1);});
test("hoursView: only text that says it varies by day shows «يختلف حسب اليوم»",()=>{
  assert.equal(hoursView("الغداء 13:00؛ العشاء حتى 00:00 أو 00:30 حسب اليوم؛ راجع جدول الصفحة.",SAT).value,"يختلف حسب اليوم");
  assert.equal(hoursView("4 م–2 ص بحسب تقرير صحفي؛ يحتاج تأكيد المنظم",SAT),null);
  assert.equal(hoursView("11 صباحًا–2 صباحًا؛ الجمعة 1 ظهرًا–2 صباحًا (بطاقة النشاط، يحتاج تأكيد رسمي)",SAT),null);
  assert.equal(hoursView(null,SAT),null);});
test("hoursView/openState: a side note in brackets never reaches the UI or hides clear hours",()=>{
  const t="السبت–الأربعاء 11:00–00:00؛ الخميس والجمعة 11:00–01:30 (الموقع يعرض توقيتًا إضافيًا غير واضح).";
  const v=hoursView(t,SAT);assert.equal(v.value,"١١:٠٠ ص – ١٢:٠٠ ص");assert.ok(v.lines.every(l=>!/غير واضح|\(/.test(l)),v.lines.join("|"));
  assert.notEqual(openState(t,SAT).state,"unknown");});

import {isDarkArea} from "./app-core-v2.js";
test("isDarkArea: glyphs go white only over a dark photo area",()=>{
  const px=(r,g,b,n=16)=>Uint8ClampedArray.from({length:n*4},(_,i)=>[r,g,b,255][i%4]);
  assert.equal(isDarkArea(px(10,10,12)),true);assert.equal(isDarkArea(px(240,235,225)),false);assert.equal(isDarkArea(px(128,128,128)),false);
  assert.equal(isDarkArea(px(70,60,55)),true);assert.equal(isDarkArea(new Uint8ClampedArray(0)),false);});

import {typeOf,typeOpts,sortOpts} from "./app-core-v2.js";
test("typeOf: raw subcategories fold into a few main types per category; ambience tags never become types",()=>{
  assert.deepEqual(typeOf({cat:"restaurant",sub:["ياباني","روباتا"]}),["آسيوي"]);
  assert.deepEqual(typeOf({cat:"restaurant",sub:["ستيك","تركي"]}),["شرقي ومشاوي","ستيك"]);
  assert.deepEqual(typeOf({cat:"restaurant",sub:["سعودي","نجدي"]}),["سعودي"]);
  assert.deepEqual(typeOf({cat:"cafe",sub:["قهوة مختصة","عمل ومذاكرة"]}),["قهوة مختصة"]);
  assert.deepEqual(typeOf({cat:"cafe",sub:["قهوة","حلويات"]}),["قهوة مختصة","حلويات"]);
  assert.deepEqual(typeOf({cat:"event",sub:["كرة القدم"]}),["رياضة"]);
  assert.deepEqual(typeOf({cat:"tourism",sub:["متحف","فلك"]}),["متاحف"]);
  assert.deepEqual(typeOf({cat:"cafe",sub:[]}),[]);assert.deepEqual(typeOf({cat:"cafe"}),[]);});
test("typeOpts: only types that split the list, most common first; none when the data can't split it",()=>{
  const L=[{cat:"restaurant",sub:["برجر"]},{cat:"restaurant",sub:["برجر","أمريكي"]},{cat:"restaurant",sub:["لبناني"]},{cat:"restaurant",sub:[]}];
  assert.deepEqual(typeOpts(L),["برجر","شرقي ومشاوي"]);
  assert.deepEqual(typeOpts([{cat:"cafe",sub:["قهوة مختصة"]},{cat:"cafe",sub:["محمصة"]}]),[]);
  assert.deepEqual(typeOpts([{cat:"cafe",sub:[]},{cat:"cafe",sub:[]}]),[]);});
test("sortOpts: nearest and best value always; top rated only when at least two places have a rating",()=>{
  assert.deepEqual(sortOpts([{rating:null},{rating:null}]).map(o=>o.value),["cheap","near"]);
  assert.deepEqual(sortOpts([{rating:4.5},{rating:null}]).map(o=>o.value),["cheap","near"]);
  assert.deepEqual(sortOpts([{rating:4.5},{rating:4.1}]).map(o=>o.value),["rated","cheap","near"]);});
