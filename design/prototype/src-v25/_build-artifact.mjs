// Assemble the artifact folder for app.html. Usage: node design/prototype/src-v25/_build-artifact.mjs <outDir> [mainCheckoutRoot]
// Hero photos are the user's own, git-ignored: read from <mainCheckoutRoot>/design/prototype/src-v25/hero-photos/soft/*-l.jpg. Never commit the output.
import {mkdirSync,copyFileSync,readFileSync,existsSync,rmSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
const here=dirname(fileURLToPath(import.meta.url)),repo=resolve(here,"../../..");
const out=resolve(process.argv[2]||"dist-artifact"),main=resolve(process.argv[3]||repo);
rmSync(out,{recursive:true,force:true});
const cp=(a,b)=>{mkdirSync(dirname(join(out,b)),{recursive:true});copyFileSync(a,join(out,b));};
cp(join(here,"app.html"),"index.html");cp(join(here,"app-core.js"),"app-core.js");cp(join(here,"search-data.js"),"search-data.js");cp(join(here,"place-data.js"),"place-data.js");cp(join(here,"cards-v2-preview.html"),"preview.html");cp(join(here,"sources.html"),"sources.html");cp(join(here,"cards-v2-kashida.html"),"kashida.html");cp(join(here,"app-core-v2.js"),"app-core-v2.js");
for(const f of ["react-shim","jsx-shim","react-dom-shim","react-dom-client-shim"])cp(join(here,"vendor-src",f+".js"),"vendor/"+f+".js");
for(const f of ["thmanyahsans-Regular","thmanyahsans-Medium","thmanyahsans-Bold","thmanyahserifdisplay-Bold"])cp(join(here,"../fonts",f+".woff2"),"assets/fonts/"+f+".woff2");
for(const f of ["suhail-star-clean.webp","suhail-star.png","ratio-latte.jpg","christo-corner.jpg","revelation-exhibition.jpg","ain-zubaida.jpg"])cp(join(here,"../img",f),"assets/img/"+f);
for(const c of ["riyadh","jeddah","makkah"])cp(join(main,"design/prototype/src-v25/hero-photos/soft",c+"-l.jpg"),"assets/hero-"+c+".jpg");
const ids=[...new Set([...(readFileSync(join(here,"search-data.js"),"utf8")+readFileSync(join(here,"place-data.js"),"utf8")).matchAll(/"img": ?"data\/images\/([^/"]+)\/cover_card\.webp"/g)].map(m=>m[1]))];
for(const id of ids){cp(join(repo,"data/images",id,"cover_card.webp"),"assets/places/"+id+"-card.webp");cp(join(repo,"data/images",id,"cover_full.webp"),"assets/places/"+id+"-full.webp");}
console.log("built",out,"places:",ids.length);
