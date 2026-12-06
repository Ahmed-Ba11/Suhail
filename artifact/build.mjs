// Build the Suhail Artifact into artifact/dist (git-ignored: holds the user's own hero photos and fonts).
// Usage: node artifact/build.mjs [mainCheckoutRoot]
import {mkdirSync,copyFileSync,writeFileSync,rmSync,existsSync,readdirSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
const here=dirname(fileURLToPath(import.meta.url)),repo=resolve(here,".."),main=resolve(process.argv[2]||repo);
const v25=join(repo,"design/prototype/src-v25"),out=join(here,"dist");
mkdirSync(out,{recursive:true});for(const f of readdirSync(out))rmSync(join(out,f),{recursive:true,force:true});
const cp=(a,b)=>{mkdirSync(dirname(join(out,b)),{recursive:true});copyFileSync(a,join(out,b));};
cp(join(here,"index.html"),"index.html");cp(join(here,"app.js"),"app.js");
for(const f of ["thmanyahsans-Regular","thmanyahsans-Medium","thmanyahsans-Bold","thmanyahserifdisplay-Bold"])cp(join(repo,"design/prototype/fonts",f+".woff2"),"fonts/"+f+".woff2");
cp(join(repo,"design/prototype/img/suhail-star-clean.webp"),"img/star.webp");
for(const c of ["riyadh","jeddah","makkah"]){const p=join(main,"design/prototype/src-v25/hero-photos/soft",c+"-l.jpg");cp(existsSync(p)?p:join(v25,"hero-photos/soft",c+"-l.jpg"),"img/hero-"+c+".jpg");}
const {DETAILS}=await import(pathToFileURL(join(v25,"place-data.js")));
// Our reviewed fields only. Event times are demo data (allowed for the demo); no Google-stored details are copied.
const WHEN=["اليوم ٤ م – ١١ م","اليوم ٥ م – ١٢ ص","الخميس – السبت","طوال الأسبوع","اليوم من ٤ م"];
// "وين أنت؟" lists real districts only; venues and streets stay as the place's area
const HOODS={riyadh:["العليا","السليمانية","العقيق","النخيل","التعاون","المربع","الدرعية"],jeddah:["الخالدية","حراء","الشاطئ","الزهراء","السلامة","المحمدية","البلد"],makkah:["الشوقية","العوالي","الإسكان"]};
// links that return 404 on check (2026-12-06)
const BROKEN=new Set(["makkah_gurkan_sef:reserve"]);
const ALIAS={"كافد":"العقيق"};
const keep=["id","city","cat","n","en","addr","desc","about","fit","hours","web","reserve","menu","phone","gpid","items","low","high","sub"];
// natural blurbs: drop documentary phrasing ("يعلن الموقع الرسمي…", "بحسب دليل الفرع")
const tidy=t=>t&&t.replace(/يعلن الموقع الرسمي للمقهى عن /g,"").replace(/^مساحة/,"مساحة").replace(/،? ?وتوجد جلسات خارجية بحسب دليل الفرع/g," مع جلسات خارجية").replace(/ وفق الموقع/g,"").replace(/\s+\./g,".").trim();
const data=Object.values(DETAILS).map((d,i)=>{const o={};for(const k of keep)o[k]=d[k];o.about=tidy(o.about);if(BROKEN.has(d.id+":reserve"))o.reserve=null;if(o.web&&(o.web===o.reserve||o.web===o.menu))o.web=null;o.desc=tidy(o.desc);o.addr=(d.addr||"").replace(/\s*\([^)]*\)/g,"").trim();const segs=o.addr.split("،").map(x=>x.trim()).filter(Boolean);
  o.hood=segs.map(x=>ALIAS[x]||x).find(x=>(HOODS[d.city]||[]).includes(x))||null;
  o.area=o.hood||segs.find(x=>!/[0-9A-Za-z]/.test(x)&&x!=="مكة")||null;if(d.cat==="event")o.when=WHEN[i%WHEN.length];o.free=d.low===0;
  const src=join(repo,"data/images",d.id,"cover_card.webp");if(existsSync(src)){cp(src,"img/p/"+d.id+".webp");o.img="img/p/"+d.id+".webp";}return o;});
writeFileSync(join(out,"data.js"),"window.SUHAIL_DATA="+JSON.stringify(data).replace(/</g,"\u003c")+";");
console.log("built",out,data.length,"places");
