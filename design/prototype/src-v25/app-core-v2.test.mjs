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
  assert.deepEqual(hoursLines("9 صباحًا–11 مساءً يوميًا"),["9 صباحًا–11 مساءً يوميًا"]);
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
