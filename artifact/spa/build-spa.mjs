// Builds the Next.js app (worktree ../artifact-next, branch claude/fix-shell-nav-0412fe) into artifact/dist as one
// hash-routed page: dist/app.html + app.js + app.css + the same public assets and place photos.
// Usage: node artifact/spa/build-spa.mjs   (from the worktree root)
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const NEXT = resolve(ROOT, "../artifact-next");
const OUT = resolve(ROOT, "artifact/dist");
const SRC = join(NEXT, "src");
const req = createRequire(join(NEXT, "package.json"));
const { build } = req("esbuild");
const postcss = req("postcss");
const tw = req("@tailwindcss/postcss"); const tailwind = tw.default || tw;

/* 1) Tailwind v4 over globals.css (it @imports tokens.css and ui.css), scanning the Next sources */
const gIn = join(SRC, "app/globals.css");
const gOut = join(SRC, "app/.globals.built.css");
const css = await postcss([tailwind({ base: NEXT })]).process(readFileSync(gIn, "utf8"), { from: gIn, to: gOut });
writeFileSync(gOut, css.css);

const exts = ["", ".ts", ".tsx", ".js", ".css", "/index.ts", "/index.tsx"];
const findFile = (p) => { for (const e of exts) { const f = p + e; if (existsSync(f) && statSync(f).isFile()) return f; } return null; };
const shim = (n) => join(HERE, "shims", n);

/* file (relative to src) → [from, to] replacements */
const PATCHES = {
  // §7 search bar: Suhail's star at the bar's start, RTL field, no timers (visualViewport events alone place the bar)
  // the category list keeps its sort and filter when you come back from a place (contract B3-L6); this tab only
  "components/screens/list/CategoryList.tsx": [
    ['const [pick, setPick] = useState<SortMode | null>(null);',
     'const kept = (() => { try { return JSON.parse(sessionStorage.getItem("suhail:list:" + cat) || "{}"); } catch { return {}; } })();\n  const [pick, setPick] = useState<SortMode | null>(kept.pick ?? null);'],
    ['const [flt, setFlt] = useState<Filter>(NO_FILTER);',
     'const [flt, setFlt] = useState<Filter>(kept.flt ?? NO_FILTER);\n  useEffect(() => { try { sessionStorage.setItem("suhail:list:" + cat, JSON.stringify({ pick, flt })); } catch { /* storage off */ } }, [cat, pick, flt]);'],
  ],
  "components/screens/home/Home.tsx": [
    // the home filter stays on home (contract B3-H1): a sheet whose choices filter the home picks
    ['import { AG, CategoryCard, Icon, IconButton, PlaceCard, SectionHeader } from "@/components/ui";',
     'import { AG, CategoryCard, Chip, Icon, IconButton, PlaceCard, SectionHeader, Sheet } from "@/components/ui";\nimport { BUDGET_CAP } from "@/lib/view/list-filter";'],
    ['  const [sheet, setSheet] = useState(false);',
     '  const [sheet, setSheet] = useState(false);\n  const [hf, setHf] = useState<{ cats: Category[]; budget: boolean }>({ cats: [], budget: false });\n  const [hfDraft, setHfDraft] = useState(hf);\n  const [hfOpen, setHfOpen] = useState(false);\n  const hfOn = hf.cats.length > 0 || hf.budget;\n  const hfPass = (d: PlaceVM, f: typeof hf) => (!f.cats.length || f.cats.includes(d.cat)) && (!f.budget || !!(d.spend && d.spend.low < BUDGET_CAP));'],
    ['  const nearby = useMemo(() => {\n',
     '  const nearby = useMemo(() => {\n    if (hfOn) return pool.filter((d) => hfPass(d, hf)).slice(0, 8);\n'],
    ['  }, [pool, live, canNear]);', '  }, [pool, live, canNear, hf]); // eslint-disable-line react-hooks/exhaustive-deps'],
    ['<SectionHeader title={canNear ? "قريب منك" : "مختارات من " + c.name}', '<SectionHeader title={hfOn ? "حسب تصفيتك" : canNear ? "قريب منك" : "مختارات من " + c.name}'],
    ['onClick={() => router.push("/list/cafe?filter=1")}', 'aria-haspopup="dialog" onClick={() => { setHfDraft(hf); setHfOpen(true); }}'],
    ['      <StartSheet open={sheet}',
     `      <Sheet open={hfOpen} onOpenChange={setHfOpen} title="تصفية">
        <div className="fsheet">
          <div className="fgrps">
            <section className="fgrp" aria-labelledby="hf-type">
              <h3 id="hf-type">النوع</h3>
              <div className="fo">{CAT_RAIL.map((k) => <Chip key={k.cat} tick on={hfDraft.cats.includes(k.cat)} onClick={() => setHfDraft((f) => ({ ...f, cats: f.cats.includes(k.cat) ? f.cats.filter((x) => x !== k.cat) : [...f.cats, k.cat] }))}>{CATS[k.cat].t}</Chip>)}</div>
            </section>
            <section className="fgrp" aria-labelledby="hf-b">
              <h3 id="hf-b">الميزانية</h3>
              <div className="fo"><Chip tick on={hfDraft.budget} onClick={() => setHfDraft((f) => ({ ...f, budget: !f.budget }))}>أقل من {BUDGET_CAP.toLocaleString("ar-SA")} ر.س للشخص</Chip></div>
            </section>
          </div>
          <div className="fgo">
            <AG className="fclr2g"><button type="button" className="fclr2" onClick={() => setHfDraft({ cats: [], budget: false })}>مسح</button></AG>
            <AG kind="primary" className="showg">
              <button type="button" className="show" onClick={() => { setHf(hfDraft); setHfOpen(false); }}>عرض النتائج ({pool.filter((d) => hfPass(d, hfDraft)).length.toLocaleString("ar-SA")})</button>
            </AG>
          </div>
        </div>
      </Sheet>
      <StartSheet open={sheet}`],
    // the request lives in the hash route (#/?q=…), so back from a place shows the same results
    ['if (push) { window.history.pushState(null, "", url); pushed.current = true; } else window.history.replaceState(null, "", url);',
     'if (push) { window.history.pushState(null, "", "#" + url); pushed.current = true; } else window.history.replaceState(null, "", "#" + url); window.dispatchEvent(new PopStateEvent("popstate"));'],
    ['<textarea ref={ta} rows={1} value={q} dir="auto"', '<img className="ask-star" src="/img/suhail-star.png" alt="" aria-hidden="true" width={22} height={22} />\n          <textarea ref={ta} rows={1} value={q} dir="rtl"'],
    ['const onBlur = () => { place("kb"); setTimeout(() => place("kb"), 320); };', 'const onBlur = () => { clearPending(); place("kb"); };'],
    ['if (view === "results" && touch && geo().kb > 0) { const t = setTimeout(() => place("kb"), 500); return () => clearTimeout(t); }', 'if (view === "results" && touch && geo().kb > 0) { place("kb"); return; }'],
    ['      sv.timer = setTimeout(() => { sv.pendingKb = false; place("view"); }, 900);', ''],
  ],
  // AVIF can't be reviewed for sharing outside the org: the WebP source alone (same photos)
  "components/screens/home/HomeParts.tsx": [['<source type="image/avif" srcSet={heroSet(c.hero, "avif")} sizes={HERO_SIZES} />', ""]],
  // the «عقل سهيل» test buttons open Suhail with the question (#/suhail?q=…)
  "components/screens/suhail/SuhailScreen.tsx": [
    ['import { useRouter } from "next/navigation";', 'import { useRouter, useSearchParams } from "next/navigation";'],
    ['  useEffect(() => { if (ready && !s.city) router.replace("/"); }, [ready, s.city]); // eslint-disable-line react-hooks/exhaustive-deps',
     `  useEffect(() => { if (ready && !s.city) router.replace("/"); }, [ready, s.city]); // eslint-disable-line react-hooks/exhaustive-deps
  const qp = useSearchParams().get("q");
  const sentQ = useRef<string | null>(null);
  useEffect(() => { if (ready && s.city && qp && sentQ.current !== qp) { sentQ.current = qp; void send(qp); } }, [ready, s.city, qp]); // eslint-disable-line react-hooks/exhaustive-deps`],
    // Suhail's empty state as in the prototype: kashida greeting, «رتّب مشوار الليلة كامل», «اقتراحات لهالوقت» as a 4-card grid
    ['<h1 id="suhT">', '<h1 id="suhT" className="sw">'],
    ['<p>أدلّك على الأنسب لك في {c.name}، وأقول لك مصدري.</p>', '<p>أدلّك على الأنسب لك في {c.name}، وأرتّب معك مشوارك.</p>'],
    ['            <div className="sh-ideas" role="group" aria-label="اقتراحات لهالوقت">\n              {timeIdeas(now, c.name).map((t) => <Chip key={t} onClick={() => void send(t)}>{t}</Chip>)}\n            </div>',
     `            <>
            <button type="button" className="sh-plan" onClick={() => void send(planAsk(now))}><b>{planTitle(now)}</b><small>محطات بالترتيب وأوقاتها، من مكانك</small></button>
            <h2 className="sh-ih">{now.getHours() >= 18 || now.getHours() < 4 ? <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg> : <Icon name="clock" />}اقتراحات لهالوقت · {bandName(now)}</h2>
            <div className="sh-grid" role="group" aria-label="اقتراحات لهالوقت">
              {cardIdeas(now).map((t) => <button type="button" key={t.q} className="sh-card" onClick={() => void send(t.q)}><Icon name={t.i} /><span>{t.q}</span></button>)}
            </div>
            </>`],
    ['export function SuhailScreen', `const bandName = (d: Date) => { const h = d.getHours(); return h >= 4 && h < 11 ? "الصبح" : h < 16 && h >= 11 ? "الظهر" : h < 18 && h >= 16 ? "العصر" : "الليل"; };
const planTitle = (d: Date) => { const h = d.getHours(); return h >= 4 && h < 11 ? "رتّب مشوار اليوم كامل" : h >= 11 && h < 16 ? "رتّب مشوار العصر كامل" : "رتّب مشوار الليلة كامل"; };
const planAsk = (d: Date) => planTitle(d).replace("رتّب", "رتّب لي") + ": محطات بالترتيب وأوقاتها من مكاني، وأضفها لمشواري";
type Idea = { q: string; i: "clock" | "spark" | "ticket" | "pin" | "globe" };
function cardIdeas(d: Date): Idea[] {
  const h = d.getHours();
  if (h >= 4 && h < 11) return [{ q: "فطور قريب يستاهل", i: "spark" }, { q: "قهوة هادية أشتغل فيها", i: "clock" }, { q: "وش الفعاليات اليوم؟", i: "ticket" }, { q: "معلم يستاهل الزيارة", i: "pin" }];
  if (h >= 11 && h < 18) return [{ q: "غدا يناسب العائلة", i: "spark" }, { q: "مكان مكيّف أقضي فيه وقت", i: "clock" }, { q: "وش الفعاليات اليوم؟", i: "ticket" }, { q: "معلم يستاهل الزيارة", i: "pin" }];
  return [{ q: "قهوة قريبة تقفل متأخر", i: "clock" }, { q: "عشا قريب من فندقك", i: "spark" }, { q: "وش الفعاليات الليلة؟", i: "ticket" }, { q: "معلم يستاهل الزيارة", i: "pin" }];
}
export function SuhailScreen`],
  ],
  // «اسألني عن المكان» answers inside the section (prototype v24): the question, «أقرا…» with the star ring, then the answer
  "components/screens/place/PlacePage.tsx": [
    ['import "@/components/blocks/place/place.css";', 'import "@/components/blocks/place/place.css";\nimport { askPlace } from "@/lib/client/suhail-client";'],
    ['  const askSuhail = (q: string) => pushInApp(router, "/?q=" + encodeURIComponent(q));',
     `  type QA = { n: number; q: string; a: string | null; fail?: boolean };
  const [qa, setQa] = useState<QA[]>([]);
  const qaN = useRef(0);
  useEffect(() => { setQa([]); }, [d.id]);
  const qaBusy = qa.some((x) => x.a === null && !x.fail);
  const askSuhail = async (_full: string, shown?: string) => {
    const q = (shown ?? _full).trim();
    if (!q || qaBusy) return;
    setAsk("");
    const n = ++qaN.current;
    setQa((l) => [...l.slice(-2), { n, q, a: null }]);
    const set = (a: string | null, fail?: boolean) => setQa((l) => l.map((x) => (x.n === n ? { ...x, a, fail } : x)));
    const r = await askPlace(d.id, q, (t) => set(t));
    if (r.ok) set(r.text || "ما أدري.");
    else set(r.why === "offline" ? "ما فيه اتصال الحين، فما أقدر أتأكد." : "سهيل مشغول شوي، جرّب بعد دقيقة.", true);
  };`],
    ['<section className="aq" aria-labelledby="aqT">', '<section className={"aq" + (qaBusy ? " busy" : "")} aria-labelledby="aqT" aria-busy={qaBusy}>'],
    ['<div><h2 id="aqT">اسألني عن المكان</h2>', '<div><h2 id="aqT" className="sw">اسألني عن المكان</h2>'],
    ['          <div className="aq-chips">',
     `          <div className="aq-log" aria-live="polite">
            {qa.map((x) => (
              <div key={x.n} className="aq-turn">
                <p className="aq-q">{x.q}</p>
                {x.a === null ? <p className="aq-work">أقرا معلومات المكان…</p>
                  : <div className="aq-a"><p>{x.a}</p>{x.fail ? <button type="button" className="aq-retry" onClick={() => { setQa((l) => l.filter((y) => y.n !== x.n)); void askSuhail(x.q); }}>حاول مرة ثانية</button> : <div className="aq-src"><span className="tag">من دليل سهيل</span></div>}</div>}
              </div>
            ))}
          </div>
          <div className="aq-chips">`],
    ['onClick={() => askSuhail(askQuery(d, q, true))}>{q}</button>', 'onClick={() => askSuhail(q)} disabled={qaBusy}>{q}</button>'],
    ['if (ask.trim()) askSuhail(askQuery(d, ask, false)); else askIn.current?.focus();', 'if (ask.trim()) void askSuhail(ask); else askIn.current?.focus();'],
  ],
};

const plugin = {
  name: "next-to-artifact",
  setup(b) {
    const map = {
      "next/navigation": shim("navigation.ts"), "next/link": shim("link.tsx"), "next/font/local": shim("misc.ts"),
      "next/headers": shim("misc.ts"), "node:fs": shim("misc.ts"), fs: shim("misc.ts"), "node:path": shim("misc.ts"), path: shim("misc.ts"),
      "server-only": shim("empty.ts"),
    };
    b.onResolve({ filter: /^(next\/(navigation|link|font\/local|headers)|node:fs|fs|node:path|path|server-only)$/ }, (a) => ({ path: map[a.path] }));
    b.onResolve({ filter: /^(react|react-dom|scheduler)(\/.*)?$/ }, (a) => ({ path: req.resolve(a.path) }));
    // the glass is computed after the screen is up (artifact/spa/AG.tsx)
    b.onResolve({ filter: /^\.\/AG$/ }, (x) => (/[\\/]components[\\/]ui$/.test(x.resolveDir) ? { path: join(HERE, "AG.tsx") } : undefined));
    b.onResolve({ filter: /^@\/lib\/client\/suhail-client$/ }, () => ({ path: join(HERE, "suhail-bridge.ts") }));
    b.onResolve({ filter: /^@\/app\/globals\.css$/ }, () => ({ path: gOut }));
    b.onResolve({ filter: /^@content\// }, (a) => ({ path: join(NEXT, "content", a.path.slice(9)) }));
    b.onResolve({ filter: /^@\// }, (a) => { const f = findFile(join(SRC, a.path.slice(2))); return f ? { path: f } : undefined; });
    // Artifact-only source patches (each must apply, or the build stops)
    b.onLoad({ filter: /[\\/]src[\\/].*\.tsx?$/ }, (a) => {
      const rel = a.path.slice(SRC.length + 1).replace(/\\/g, "/");
      const list = PATCHES[rel];
      if (!list) return undefined;
      let s = readFileSync(a.path, "utf8").replace(/\r\n/g, "\n");
      for (const [from, to] of list) { if (!s.includes(from)) throw new Error("patch did not apply in " + rel + ": " + from.slice(0, 60)); s = s.replace(from, to); }
      return { contents: s, loader: a.path.endsWith("x") ? "tsx" : "ts", resolveDir: dirname(a.path) };
    });
    b.onResolve({ filter: /^\/(img|places|hero|icons)\// }, (a) => ({ path: a.path, external: true }));
  },
};
writeFileSync(shim("empty.ts"), "export {};\n");

/* a clean dist each time (contents only: a local server may hold the folder open) */
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) rmSync(join(OUT, f), { recursive: true, force: true });
const r = await build({
  entryPoints: { app: join(HERE, "main.tsx") }, bundle: true, outdir: OUT, format: "iife", platform: "browser", target: ["safari16", "chrome110"],
  jsx: "automatic", minify: !process.env.DEBUG_BUILD, sourcemap: false, legalComments: "none", nodePaths: [join(NEXT, "node_modules")],
  loader: { ".md": "text", ".json": "json", ".woff2": "file" }, assetNames: "fonts/[name]",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_GOOGLE_MAP_ID": "undefined", "process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY": "undefined" },
  banner: { js: "var process={env:{NODE_ENV:'production'}};" },
  plugins: [plugin], logLevel: "warning", metafile: true,
});
rmSync(gOut, { force: true });

/* 2) absolute public paths → relative (the Artifact serves files beside app.html) */
for (const f of ["app.js", "app.css"]) {
  const p = join(OUT, f);
  if (!existsSync(p)) continue;
  writeFileSync(p, readFileSync(p, "utf8").replace(/(["'`(])\/(img|places|hero|icons)\//g, "$1$2/"));
}

/* 3) assets: public/ (img, hero, icons) + only the place photos the dataset names */
for (const d of ["img", "hero", "icons"]) cpSync(join(NEXT, "public", d), join(OUT, d), { recursive: true });
for (const f of readdirSync(join(OUT, "hero"))) if (f.endsWith(".avif")) rmSync(join(OUT, "hero", f)); // AVIF can't be reviewed for sharing
const data = JSON.parse(readFileSync(join(NEXT, "data/places/suhail-places.json"), "utf8"));
const imgs = [...new Set(JSON.stringify(data).match(/data\/images\/[^"]+/g))];
for (const i of imgs) { const to = join(OUT, i.replace(/^data\/images\//, "places/")); mkdirSync(dirname(to), { recursive: true }); cpSync(join(NEXT, i), to); }

/* 3b) photos at twice their largest shown size, same names: the glass uploads the photo behind it to the GPU on every
   mount, so a 1200px card photo shown at 310px cost ~1s per screen (measured). Never upscales. */
const sharp = req("sharp");
const fit = async (file, w, q) => {
  const buf = readFileSync(file);
  const m = await sharp(buf).metadata();
  if (!m.width || m.width <= w) return;
  const ext = file.split(".").pop().toLowerCase();
  let s = sharp(buf).resize({ width: w, withoutEnlargement: true });
  s = ext === "png" ? s.png({ compressionLevel: 9 }) : ext === "jpg" || ext === "jpeg" ? s.jpeg({ quality: q, mozjpeg: true }) : s.webp({ quality: q });
  writeFileSync(file, await s.toBuffer());
};
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const jobs = [];
for (const f of walk(join(OUT, "places"))) jobs.push(fit(f, /_card./.test(f) ? 640 : 800, 74));
for (const f of walk(join(OUT, "img"))) jobs.push(fit(f, /suhail-star/.test(f) ? 264 : /welcome-/.test(f) ? 1080 : 400, 76));
await Promise.all(jobs);

/* 4) fonts (local, same files as next/font) + app.html */
mkdirSync(join(OUT, "fonts"), { recursive: true });
for (const f of readdirSync(join(SRC, "app/fonts"))) cpSync(join(SRC, "app/fonts", f), join(OUT, "fonts", f));
writeFileSync(join(OUT, "app.html"), readFileSync(join(HERE, "app.html"), "utf8"));
writeFileSync(join(OUT, "index.html"), readFileSync(join(HERE, "index.html"), "utf8"));
console.log("built:", Object.keys(r.metafile.outputs).map((k) => k.split(/[\\/]/).pop()).join(", "), "· photos:", imgs.length);
