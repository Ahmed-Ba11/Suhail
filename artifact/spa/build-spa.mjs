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
  "components/screens/home/Home.tsx": [
    // the request lives in the hash route (#/?q=…), so back from a place shows the same results
    ['if (push) { window.history.pushState(null, "", url); pushed.current = true; } else window.history.replaceState(null, "", url);',
     'if (push) { window.history.pushState(null, "", "#" + url); pushed.current = true; } else window.history.replaceState(null, "", "#" + url); window.dispatchEvent(new PopStateEvent("popstate"));'],
    ['<textarea ref={ta} rows={1} value={q} dir="auto"', '<span className="ask-star" aria-hidden="true"><Icon name="spark" /></span>\n          <textarea ref={ta} rows={1} value={q} dir="rtl"'],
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
    b.onResolve({ filter: /^@\/lib\/client\/suhail-client$/ }, () => ({ path: join(HERE, "suhail-bridge.ts") }));
    b.onResolve({ filter: /^@\/app\/globals\.css$/ }, () => ({ path: gOut }));
    b.onResolve({ filter: /^@content\// }, (a) => ({ path: join(NEXT, "content", a.path.slice(9)) }));
    b.onResolve({ filter: /^@\// }, (a) => { const f = findFile(join(SRC, a.path.slice(2))); return f ? { path: f } : undefined; });
    // Artifact-only source patches (each must apply, or the build stops)
    b.onLoad({ filter: /[\\/]src[\\/].*\.tsx?$/ }, (a) => {
      const rel = a.path.slice(SRC.length + 1).replace(/\\/g, "/");
      const list = PATCHES[rel];
      if (!list) return undefined;
      let s = readFileSync(a.path, "utf8");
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
  jsx: "automatic", minify: true, sourcemap: false, legalComments: "none", nodePaths: [join(NEXT, "node_modules")],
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

/* 4) fonts (local, same files as next/font) + app.html */
mkdirSync(join(OUT, "fonts"), { recursive: true });
for (const f of readdirSync(join(SRC, "app/fonts"))) cpSync(join(SRC, "app/fonts", f), join(OUT, "fonts", f));
writeFileSync(join(OUT, "app.html"), readFileSync(join(HERE, "app.html"), "utf8"));
writeFileSync(join(OUT, "index.html"), readFileSync(join(HERE, "index.html"), "utf8"));
console.log("built:", Object.keys(r.metafile.outputs).map((k) => k.split(/[\\/]/).pop()).join(", "), "· photos:", imgs.length);
