"use client";
/**
 * Home (approved hero A + search model A). One textarea from home to search to results; its position has one
 * source (visualViewport) written as a transform in rAF, never through React state. Results live in the URL
 * (?q=) so the place page's back button returns to them; Suhail answers through /api/suhail, and when it is busy
 * or offline the same request is ranked locally from our own places and the page says so.
 */
import { Button } from "glisse";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AG, CategoryCard, Icon, IconButton, PlaceCard, SectionHeader } from "@/components/ui";
import { barY, kbHeight } from "@/lib/client/bar-geometry";
import { useLive } from "@/lib/client/live";
import { pushInApp } from "@/lib/client/nav";
import { useLocation } from "@/lib/client/location";
import { update, useHydrated, useStore } from "@/lib/client/store";
import { askSuhail } from "@/lib/client/suhail-client";
import type { Category, CityId } from "@/lib/data/types";
import { cssVars } from "@/lib/design/tokens";
import { CATS } from "@/lib/view/cats";
import { cityMeta } from "@/lib/view/cities";
import { norm } from "@/lib/view/format";
import { journeyCard, nextKinds, recentVisit } from "@/lib/view/journey";
import { followSort, fromAgent, IDEAS, intent, reply, results, suggest, type Sort } from "@/lib/view/search-local";
import type { PlaceVM } from "@/lib/view/types";
import { StartSheet } from "../StartSheet";
import { FirstRun } from "../FirstRun";
import { Hero, keep, ResultsBody, Suggestions, type ResState } from "./HomeParts";
import "@/components/blocks/home/home.css";

type View = "home" | "search" | "results";
const HERO_Y = 324; // bar top inside the 392 hero: 392 - 16 - 52
const CAT_RAIL: { cat: Category; word: string; small: string; img: string }[] = [
  { cat: "cafe", word: "قهوة", small: "وحلا", img: "/img/ratio-latte.jpg" },
  { cat: "restaurant", word: "مطاعم", small: "وجلسات", img: "/img/christo-corner.jpg" },
  { cat: "event", word: "فعاليات", small: "ومعارض", img: "/img/revelation-exhibition.jpg" },
  { cat: "tourism", word: "تجارب", small: "ومعالم", img: "/img/ain-zubaida.jpg" },
];
/** longest request we keep (the store's recent list holds ≤300 characters each) */
const MAX_Q = 280;
const NEED_LOC = "أحتاج موقعك عشان أرتّبها حسب الأقرب. اسمح بالموقع من إعدادات المتصفح، وأرتّبها لك.";
/** results already shown, by city and query: the way back from a place page shows them again without asking twice (memory only) */
const SNAP = new Map<string, ResState>();

export function Home({ places }: { places: PlaceVM[] }) {
  const s = useStore();
  const ready = useHydrated();
  const router = useRouter();
  const params = useSearchParams();
  const urlQ = params.get("q");
  const cityId: CityId = s.city ?? "riyadh";
  const c = cityMeta(cityId);
  const pool = useMemo(() => places.filter((p) => p.city === cityId), [places, cityId]);
  const live = useLive(ready ? s.city : null);
  const loc = useLocation();
  const [now] = useState(() => new Date());

  const [view, setView] = useState<View>(urlQ ? "results" : "home");
  const [q, setQ] = useState("");
  const [res, setRes] = useState<ResState | null>(() => (urlQ ? SNAP.get(urlQ) ?? null : null));
  const [sheet, setSheet] = useState(false);
  const [touch, setTouch] = useState(false);

  const root = useRef<HTMLDivElement>(null), ta = useRef<HTMLTextAreaElement>(null), bar = useRef<HTMLDivElement>(null);
  const rqRef = useRef<HTMLElement>(null);
  const scr = useRef<HTMLDivElement>(null), sugg = useRef<HTMLElement>(null), sab = useRef<HTMLSpanElement>(null);
  const reqId = useRef(0);
  const st = useRef({ view: view as View, pendingKb: false, mode: null as null | "none" | "kb" | "view", raf: 0, timer: 0 as unknown as ReturnType<typeof setTimeout> });
  st.current.view = view;
  const homeView = view === "home";
  // a place recorded in خطاك within this outing (six hours): offer the stop that usually follows it
  const jr = useMemo(() => {
    if (!ready) return null;
    const v = recentVisit(s.khutak, now.getTime());
    const prev = v ? pool.find((p) => p.id === v.id) : undefined;
    const k = prev ? nextKinds(prev.cat, now)[0] : undefined;
    return prev && k ? { prev, line: journeyCard(prev, k) } : null;
  }, [ready, s.khutak, pool, now]);

  useEffect(() => { setTouch(matchMedia("(pointer: coarse)").matches); }, []);
  useEffect(() => {
    document.documentElement.dataset.homeView = view;
    return () => { delete document.documentElement.dataset.homeView; };
  }, [view]);

  /* ---- bar position: ONE source (visualViewport) → transform, written in rAF ---- */
  const geo = useCallback(() => {
    const frameH = root.current!.clientHeight, barH = bar.current!.offsetHeight, sv = st.current;
    let kb = 0, vvTop = 0, vvH = frameH;
    const vv = window.visualViewport;
    if (vv) { kb = kbHeight(window.innerHeight, vv); vvTop = vv.offsetTop; vvH = vv.height; }
    const safe = (sab.current?.offsetHeight || 0) + 10;
    return { view: sv.view, heroY: HERO_Y, scrollTop: scr.current?.scrollTop || 0, frameH, barH, kb, vvTop, vvH, safe };
  }, []);
  const apply = useCallback(() => {
    const sv = st.current;
    sv.raf = 0;
    const mode = sv.mode;
    sv.mode = null;
    if (sv.pendingKb || !bar.current || !root.current) return; // wait for the keyboard so the bar moves once, not twice
    const g = geo(), y = barY(g), b = bar.current;
    b.style.transition = mode === "none" ? "none" : mode === "kb" ? "transform var(--dur-base) var(--out)" : "";
    b.style.transform = `translate3d(0,${y}px,0)`;
    if (sugg.current) sugg.current.style.height = Math.max(0, y - 6) + "px";
    root.current.style.setProperty("--barSpace", g.frameH - y + 24 + "px");
  }, [geo]);
  const RANK = { none: 0, kb: 1, view: 2 } as const;
  const place = useCallback((mode: "none" | "kb" | "view") => {
    const sv = st.current;
    if (sv.mode == null || RANK[mode] > RANK[sv.mode]) sv.mode = mode;
    if (!sv.raf) sv.raf = requestAnimationFrame(apply);
  }, [apply]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const vv = window.visualViewport;
    const onVV = () => {
      const sv = st.current;
      if (sv.pendingKb && kbHeight(window.innerHeight, vv) > 0) { sv.pendingKb = false; clearTimeout(sv.timer); place("view"); return; }
      place("kb");
    };
    vv?.addEventListener("resize", onVV);
    vv?.addEventListener("scroll", onVV);
    const onWin = () => place("none");
    window.addEventListener("resize", onWin);
    const ro = new ResizeObserver(() => place("none"));
    if (bar.current) ro.observe(bar.current);
    place("none");
    return () => { vv?.removeEventListener("resize", onVV); vv?.removeEventListener("scroll", onVV); window.removeEventListener("resize", onWin); ro.disconnect(); };
  }, [place]);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    // leaving search with the keyboard still up: the keyboard-close event moves the bar once
    if (view === "results" && touch && geo().kb > 0) { const t = setTimeout(() => place("kb"), 500); return () => clearTimeout(t); }
    place("view");
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const t = ta.current;
    if (!t) return;
    t.style.height = ""; // back to the stylesheet's one-line height before measuring
    t.style.height = Math.min(t.scrollHeight, 112) + "px";
    if (mounted.current && !st.current.pendingKb) { st.current.mode = "none"; cancelAnimationFrame(st.current.raf); apply(); }
  }, [q, apply]);

  const clearPending = () => { const sv = st.current; sv.pendingKb = false; clearTimeout(sv.timer); };
  /* iOS 26: offsetTop may stay >0 after the keyboard closes → re-measure after blur */
  const onBlur = () => { place("kb"); setTimeout(() => place("kb"), 320); };
  const onFocus = () => {
    if (touch && st.current.view === "home" && kbHeight(window.innerHeight, window.visualViewport) === 0) {
      const sv = st.current;
      sv.pendingKb = true;
      clearTimeout(sv.timer);
      sv.timer = setTimeout(() => { sv.pendingKb = false; place("view"); }, 900);
    }
    if (st.current.view === "home") setView("search");
  };
  const focusBar = () => ta.current?.focus({ preventScroll: true });
  /** back on home: the greeting takes focus (never left on the hidden results) */
  /** back from results: the greeting takes focus once the home view is committed (an earlier frame lost it to <body>) */
  const greet = useRef(false);
  const focusGreeting = () => { greet.current = true; };
  useEffect(() => {
    if (view !== "home" || !greet.current) return;
    greet.current = false;
    const h = root.current?.querySelector<HTMLElement>(".screen h1");
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }, [view]);
  const dismissKb = () => ta.current?.blur();

  /* ---- results: the URL is the source (?q=), SNAP keeps what was already shown ---- */
  const pushed = useRef(false);
  const setUrl = (query: string | null, push: boolean) => {
    const url = query ? "/?q=" + encodeURIComponent(query) : "/";
    if (push) { window.history.pushState(null, "", url); pushed.current = true; } else window.history.replaceState(null, "", url);
  };
  const snapKey = (query: string) => cityId + "|" + query;
  const keepRes = (r: ResState) => { SNAP.set(snapKey(r.query), r); return r; };
  const canNear = pool.some((p) => live[p.id]?.etaMin != null);

  const run = useCallback(async (raw: string, sort: Sort = null, base: ResState | null = null) => {
    const query = raw.slice(0, MAX_Q);
    const id = ++reqId.current;
    clearPending();
    ta.current?.blur();
    setView("results");
    // no arrival times → never claim an order by distance; keep what is shown and say what would make it possible
    if (base && sort === "near" && !canNear) {
      setRes(keepRes({ ...base, status: "done", note: NEED_LOC, follow: null, editing: false }));
      return;
    }
    const shownQuery = base ? base.query : query;
    setRes({ query: shownQuery, status: "loading", items: [], reply: "", note: null, follow: base ? query : null, sortable: true });
    const it = intent(shownQuery, pool);
    // «أبغى أقرب / شي أرخص» re-rank the same request locally (no second question to Suhail)
    if (base && sort) {
      const items = results(it, pool, live, sort);
      if (id === reqId.current) setRes(keepRes({ ...base, status: "done", items, reply: reply(it, c.name, items.map((x) => x.lab), sort), note: null, follow: null, editing: false }));
      return;
    }
    update((x) => ({ ...x, recent: [...x.recent.filter((r) => r !== query), query] }));
    const a = await askSuhail(query, { city: cityId, visitor: s.who ? s.who === "visitor" : null });
    if (a.kind === "stale" || id !== reqId.current) return;
    if (a.kind === "reply") {
      const items = fromAgent(a.ids, pool);
      setRes(keepRes({ query, status: "done", items, reply: a.text, note: null, follow: null, sortable: it.kind !== "name" && items.length > 1 }));
      return;
    }
    const items = results(it, pool, live, null);
    setRes(keepRes({
      query, status: "done", items, follow: null, sortable: it.kind !== "name",
      reply: items.length ? reply(it, c.name, items.map((x) => x.lab), null) : "",
      note: items.length ? (a.why === "offline" ? "ما فيه اتصال الحين، فاخترت لك من دليلنا مباشرة." : "سهيل مشغول شوي، فاخترت لك من دليلنا مباشرة.") : null,
    }));
  }, [pool, live, c.name, cityId, s.who, canNear]); // eslint-disable-line react-hooks/exhaustive-deps

  // the URL decides the view: back from a place page shows the results again; back from results shows home
  useEffect(() => {
    if (urlQ) {
      // already shown or being asked (our own pushState also lands here): never ask the same thing twice
      if (res?.query === urlQ) { setView("results"); return; }
      const snap = SNAP.get(snapKey(urlQ));
      if (snap) { setRes(snap); setView("results"); return; }
      if (ready) void run(urlQ);
    } else {
      pushed.current = false; // back at "/" (our «إغلاق» or the system back gesture): the next search pushes again
      if (view === "results") {
        reqId.current++;
        setRes(null);
        setView("home");
        focusGreeting();
      }
    }
  }, [urlQ, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    const t = norm(q);
    if (!t) return;
    setQ("");
    if (view === "results" && res && res.status === "done" && !res.editing) {
      const sort = followSort(t);
      if (sort && res.sortable) { void run(t, sort, res); return; }
    }
    setUrl(t, !pushed.current && view !== "results");
    void run(t);
  };
  const pickIdea = (t: string) => { setQ(""); setUrl(t, !pushed.current && view !== "results"); void run(t); };
  const fillPhrase = (t: string) => { setQ(t + " "); focusBar(); };
  const cancel = () => {
    reqId.current++;
    clearPending();
    ta.current?.blur();
    setQ("");
    if (view === "results" && pushed.current) { pushed.current = false; window.history.back(); return; }
    if (view === "results") setUrl(null, false);
    setRes(null);
    setView("home");
    if (view === "results") focusGreeting();
  };
  const openPlace = (id: string) => { clearPending(); ta.current?.blur(); pushInApp(router, "/place/" + id); };
  const editQuery = () => { if (!res) return; setQ(res.query); setRes({ ...res, editing: true }); focusBar(); };

  // results arrived: focus their heading (screen readers hear the request; the keyboard is closed)
  useEffect(() => {
    if (view === "results" && res?.status === "done" && !res.editing) rqRef.current?.focus({ preventScroll: true });
  }, [view, res?.status, res?.editing, res?.note]); // eslint-disable-line react-hooks/exhaustive-deps

  const S = suggest(q, pool), typed = S.t;
  const nearby = useMemo(() => {
    const eats = pool.filter((d) => d.cat === "cafe" || d.cat === "restaurant");
    if (!canNear) return eats.slice(0, 5);
    return eats.filter((d) => live[d.id]?.etaMin != null).sort((a, b) => live[a.id]!.etaMin! - live[b.id]!.etaMin!).slice(0, 5);
  }, [pool, live, canNear]);
  const placeholder = view === "results" && !res?.editing ? "تابع مع سهيل: أقرب، أرخص…" : "اوصف لي طلعتك، وأنا أدلّك";
  const tall = q.length > 28 || q.includes("\n");
  const recent = [...s.recent].reverse().slice(0, 2);

  return (
    <div className="home" data-view={view} ref={root}>
      <span className="sab" ref={sab} aria-hidden="true" />
      <div className="screen" ref={scr} onScroll={() => { if (st.current.view === "home") place("none"); }}
        aria-hidden={!homeView || undefined} inert={!homeView || undefined}>
        <Hero c={c} backdrop={homeView} start={loc.source === "hood" ? loc.label : loc.source === "gps" ? "موقعك الحالي" : null} onStart={() => setSheet(true)} />
        {jr && (
          <AG className="jcard" still>
            <a href={"/journey?from=" + jr.prev.id} onClick={(e) => { e.preventDefault(); pushInApp(router, "/journey?from=" + jr.prev.id); }}>
              <span className="jt"><b>كمّل مشوارك</b><span>{jr.line}</span></span>
              <Icon name="back" />
            </a>
          </AG>
        )}
        <SectionHeader title="على ويـن اليوم؟" />
        <div className="rail">
          {CAT_RAIL.map((k) => <CategoryCard key={k.cat} word={k.word} small={k.small} label={CATS[k.cat].t} img={k.img} onOpen={() => pushInApp(router, "/list/" + k.cat)} />)}
        </div>
        <SectionHeader title={canNear ? "قريب منك" : "مختارات من " + c.name}
          note={canNear ? "الأقرب أولًا · أوقات الوصول تقديرية" : loc.status === "denied" ? "اسمح بالموقع من إعدادات Safari، أو اختر حيّك من فوق" : loc.source === "hood" && !loc.origin ? "اخترت " + loc.label + "، وأوقات الوصول تظهر لما يتوفر موقعه" : "قهوة وأكل يستاهلون مشوارك"} />
        <div className="hrail">
          {nearby.map((d, i) => <PlaceCard key={d.id} size="rail" d={d} live={live[d.id]} now={now} onOpen={openPlace} backdrop={homeView} priority={i === 0} />)}
        </div>
      </div>
      <div className="calm" onPointerDown={() => { if (view === "search") dismissKb(); }} />

      <section className="res" aria-label="نتائج سهيل" aria-hidden={view !== "results" || undefined} inert={view !== "results" || undefined}>
        {res && <>
          <div className="rhead">
            <IconButton label="رجوع للرئيسية" icon="back" onClick={cancel} />
            <div className="rq"><small>طلبك</small><b ref={rqRef} tabIndex={-1}>{res.query}</b></div>
            <button type="button" className="edit" onClick={editQuery}>تعديل</button>
          </div>
          <div className="rbody" aria-live="polite">
            <ResultsBody res={res} live={live} now={now} ideas={IDEAS[cityId]} canNear={canNear} onOpen={openPlace}
              onFollow={(t) => void run(t, t === "أبغى أقرب" ? "near" : "cheap", res)} onIdea={pickIdea} />
          </div>
        </>}
      </section>

      <section className="sugg" ref={sugg} aria-label="اقتراحات" aria-hidden={view !== "search" || undefined} inert={view !== "search" || undefined}
        onClick={(e) => { const t = e.target as HTMLElement; if (t === e.currentTarget || t.classList.contains("sheet")) dismissKb(); }}>
        <div className="sheet">
          <Suggestions typed={typed} long={S.long} places={S.places} phrases={S.phrases} ideas={IDEAS[cityId]} recent={recent} cityName={c.name}
            onIdea={pickIdea} onPlace={openPlace} onPhrase={fillPhrase} />
        </div>
      </section>

      <div className="controls" ref={bar}>
        <AG kind={homeView ? "photo" : "surface"} over={homeView ? "hero" : undefined} className="ask" data-tall={tall ? "" : undefined} onClick={focusBar}>
          <textarea ref={ta} rows={1} value={q} dir="auto" maxLength={MAX_Q} enterKeyHint="send" autoComplete="off" aria-label="اوصف لي طلعتك، وأنا أدلّك" placeholder={placeholder}
            onFocus={onFocus} onBlur={onBlur} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) { e.preventDefault(); submit(); }
              if (e.key === "Escape") cancel();
            }} />
          <span className="send" data-off={!homeView && !typed ? "" : undefined}>
            <Button variant="filled" size="lg" icon={<Icon name="arrow" />} aria-label="أرسل لسهيل" onPointerDown={homeView ? undefined : keep}
              tint={homeView ? cssVars.white : cssVars.navy} style={{ color: homeView ? cssVars.navy : cssVars.white }}
              onClick={(e) => { e.stopPropagation(); if (homeView) focusBar(); else submit(); }} />
          </span>
        </AG>
        <AG kind="photo" over="hero" className="flt">
          <button type="button" aria-label="التصفية" tabIndex={homeView ? 0 : -1} onClick={() => router.push("/list/cafe?filter=1")}><Icon name="sliders" /></button>
        </AG>
        {!homeView && <button type="button" className="cancel" onPointerDown={keep} onClick={cancel}>{view === "results" && !res?.editing ? "إغلاق" : "إلغاء"}</button>}
      </div>

      <StartSheet open={sheet} onOpenChange={setSheet} cityName={c.name} pool={pool} live={live} />
      <FirstRun onNeedStart={() => setSheet(true)} />
    </div>
  );
}
