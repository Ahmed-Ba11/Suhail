import test from "node:test";
import assert from "node:assert/strict";
import {kbHeight,barY,rank,intent} from "./app-core.js";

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
