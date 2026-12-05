"use client";
/**
 * First run (approved welcome v2, design/prototype/src-v24): navy splash → «أهلاً، أنا سهيل» → city photo welcome.
 * One star: it forms on the splash, then flies to its place in «أهلاً» while navy hands over to ivory.
 * Reduced motion: no flight, no rotation; the last word «الأنسب» shows at once. Nothing here waits on an animation to act.
 */
import { Button } from "glisse";
import { useCallback, useEffect, useRef, useState } from "react";
import { AG, Icon } from "@/components/ui";
import { tone } from "@/lib/design/adaptive-glass";
import { motion, prefersReducedMotion } from "@/lib/motion";
import { CITIES, cityMeta } from "@/lib/view/cities";
import type { CityId } from "@/lib/data/types";
import "./welcome.css";

type Stage = "splash" | "hello" | "welcome";
const WORDS = ["الأقــرب", "الأوفـــر", "الأنسـب"] as const;

export function WelcomeFlow({ city, onOpenCity, onExplore }: {
  city: CityId; onOpenCity: () => void; onExplore: () => void;
}) {
  const [stage, setStage] = useState<Stage>("splash");
  const [leaving, setLeaving] = useState<Stage | null>(null);
  const splashStar = useRef<HTMLImageElement>(null);
  const helloStar = useRef<HTMLImageElement>(null);
  const [helloStarHidden, setHelloStarHidden] = useState(false);

  const helloHead = useRef<HTMLHeadingElement>(null);
  const welcomeHead = useRef<HTMLHeadingElement>(null);

  // the chosen city's photo loads during the splash; the other two wait until the welcome shows (less data on the way in)
  useEffect(() => { const i = new Image(); i.decoding = "async"; i.src = cityMeta(city).img; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (stage !== "welcome") return;
    const t = window.setTimeout(() => CITIES.forEach((c) => { const i = new Image(); i.decoding = "async"; i.src = c.img; }), 1200);
    return () => window.clearTimeout(t);
  }, [stage]);

  // the old view goes inert, so focus moves to the new view's heading (never left on <body> or a hidden button)
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    (stage === "hello" ? helloHead : stage === "welcome" ? welcomeHead : null)?.current?.focus({ preventScroll: true });
  }, [stage]);

  /** Cross-fade with no dip: the next view is already opaque underneath; the current one fades out on top. */
  const go = useCallback((from: Stage, to: Stage) => {
    setLeaving(from);
    setStage(to);
    window.setTimeout(() => setLeaving((l) => (l === from ? null : l)), prefersReducedMotion() ? 0 : motion.dur.panel + 140);
  }, []);

  const leaveSplash = useCallback(() => {
    if (stage !== "splash") return;
    const a = splashStar.current?.getBoundingClientRect();
    const b = helloStar.current?.getBoundingClientRect();
    go("splash", "hello");
    if (prefersReducedMotion() || !a || !b || !a.width) return;
    // one star travels (shared element): a fixed copy flies from the splash spot to the hello spot, then lands
    const fly = document.createElement("img");
    fly.src = "/img/suhail-star.png";
    fly.alt = "";
    fly.className = "hl-fly";
    Object.assign(fly.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" });
    document.body.appendChild(fly);
    setHelloStarHidden(true);
    const an = fly.animate(
      [{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width})` }],
      { duration: 640, easing: motion.ease.out, fill: "forwards" },
    );
    const land = () => { setHelloStarHidden(false); fly.remove(); };
    an.onfinish = land;
    an.oncancel = land;
  }, [go, stage]);

  // the splash leaves by itself after the star forms; a tap skips it
  useEffect(() => {
    if (stage !== "splash") return;
    const t = window.setTimeout(leaveSplash, prefersReducedMotion() ? 1600 : 3000);
    const key = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); leaveSplash(); } };
    window.addEventListener("keydown", key);
    return () => { window.clearTimeout(t); window.removeEventListener("keydown", key); };
  }, [stage, leaveSplash]);

  const view = (s: Stage) => ({
    "data-on": stage === s || leaving === s ? "" : undefined,
    "data-leaving": leaving === s ? "" : undefined,
    inert: stage !== s ? true : undefined,
    "aria-hidden": stage !== s ? true : undefined,
  });

  return (
    <div className="wl-root">
      <section className="wl-view wl-welcome" aria-label="الترحيب" {...view("welcome")} data-play={stage === "welcome" ? "" : undefined}>
        <WelcomeScene city={city} headRef={welcomeHead} playing={stage === "welcome"} onOpenCity={onOpenCity} onExplore={onExplore} />
      </section>

      <section className="wl-view wl-hello" aria-label="أهلاً، أنا سهيل" {...view("hello")} data-enter={stage === "hello" ? "" : undefined}>
        <div className="hl-body">
          <div className="form">
            <span className="f-halo" />
            <img ref={helloStar} src="/img/suhail-star.png" alt="نجمة سهيل" className="f-star" width={132} height={132}
              style={helloStarHidden ? { visibility: "hidden" } : undefined} />
          </div>
          <h1 className="hl-t" ref={helloHead} tabIndex={-1}>أهلاً، أنا سهيل</h1>
          <p className="hl-s"><b>رفيق مشوارك في مدينتك</b>، أدلّك على أحلى أماكنها وأرتّب معك مشوارك من أوله لآخره.</p>
        </div>
        <div className="hl-foot">
          <Button variant="filled" className="hl-go" onClick={() => go("hello", "welcome")}>يلا نبدأ</Button>
        </div>
      </section>

      <section className="wl-view wl-splash" aria-label="سهيل" {...view("splash")} onClick={leaveSplash}>
        <div className="sp-body">
          <div className="form sp">
            <span className="f-halo" />
            <span className="f-core" />
            <img ref={splashStar} src="/img/suhail-star.png" alt="" className="f-star" width={132} height={132} />
          </div>
          <p className="sp-name">سهيل</p>
          <p className="sp-sub">رفيق مشوارك في مدينتك</p>
        </div>
      </section>
    </div>
  );
}

/** The photo welcome: city photo toned from itself, logo lockup, «سهيل يدلّك على» + rotating word, city switcher, explore. */
function WelcomeScene({ city, headRef, playing, onOpenCity, onExplore }: {
  city: CityId; headRef: React.Ref<HTMLHeadingElement>; playing: boolean; onOpenCity: () => void; onExplore: () => void;
}) {
  const c = cityMeta(city);
  const [layers, setLayers] = useState<{ id: CityId; cur: boolean }[]>([{ id: city, cur: true }]);
  const [word, setWord] = useState(-1);
  const shown = useRef<CityId>(city);
  const seq = useRef(0);

  // city swap (prototype): decode first (never a blank flash), mount the new layer transparent, then mark it current
  // two frames later so its opacity transition runs; the old layers leave once the fade is over
  useEffect(() => {
    if (shown.current === city) return;
    shown.current = city;
    const n = ++seq.current;
    const img = new Image();
    img.src = cityMeta(city).img;
    const show = () => {
      if (n !== seq.current) return;
      setLayers((ls) => [...ls.filter((l) => l.id !== city), { id: city, cur: false }]);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (n !== seq.current) return;
        setLayers((ls) => ls.map((l) => ({ ...l, cur: l.id === city })));
        window.setTimeout(() => { if (n === seq.current) setLayers((ls) => ls.filter((l) => l.cur)); }, prefersReducedMotion() ? 0 : 600);
      }));
    };
    img.decode().then(show, () => { /* failed image: keep the current photo */ });
  }, [city]);

  // «الأقرب → الأوفر → الأنسب», once, then it rests on «الأنسب»
  useEffect(() => {
    if (!playing) { setWord(-1); return; }
    if (prefersReducedMotion()) { setWord(2); return; }
    const ts = [0, 1, 2].map((i) => window.setTimeout(() => setWord(i), 800 + i * 2400));
    return () => ts.forEach(window.clearTimeout);
  }, [playing]);

  return (
    <div className="w2" data-ag-host="w2" style={{ "--tint": c.tone } as React.CSSProperties}>
      <div className="w2-stack" aria-hidden="true">
        {layers.map((l) => {
          const m = cityMeta(l.id);
          return (
            <div key={l.id} className="w2-ph" data-cur={l.cur ? "" : undefined}
              style={{ "--t": m.tone, ...(m.sky != null ? { "--skyA": m.sky } : {}), ...(m.skyEnd ? { "--skyEnd": m.skyEnd } : {}) } as React.CSSProperties}>
              <img src={m.img} alt="" style={{ objectPosition: m.pos }} fetchPriority={l.cur ? "high" : "auto"} decoding="async" data-glisse-backdrop="" onLoad={l.cur ? tone : undefined} />
            </div>
          );
        })}
      </div>
      <div className="w2-frost" aria-hidden="true" />
      <div className="w2-top">
        <span className="w2-lock" role="img" aria-label="سهيل">
          <span className="w2-star"><img src="/img/suhail-star-clean.webp" alt="" width={30} height={30} /></span>
          <span className="w2-word">سهيـــل</span>
          <svg className="w2-arc" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="w2Gold" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFE9B0" /><stop offset=".3" stopColor="#F6CD78" /><stop offset=".7" stopColor="#E0AE5A" /><stop offset="1" stopColor="#C8924A" stopOpacity=".35" />
              </linearGradient>
              <mask id="w2Draw" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="60">
                <path className="m" pathLength={1} d="M 89 15 C 84 26, 70 36, 48 37 C 28 38, 12 36, 3 31" />
              </mask>
            </defs>
            <g mask="url(#w2Draw)">
              <path className="body" fill="url(#w2Gold)" d="M 89 15 C 84.6 27, 70.5 37.9, 48 38.1 C 28 38.9, 12 36.7, 3 31 C 12 36.2, 28 37.3, 48 36.3 C 69.6 35.5, 83.6 25.4, 89 15 Z" />
              <path className="hi" d="M 84 24.6 C 76 32.6, 64 35.9, 48 36.5 C 30 37.4, 16 35.9, 7 32.6" />
            </g>
          </svg>
        </span>
      </div>
      <div className="w2-bottom">
        <h1 className="sr-only" ref={headRef} tabIndex={-1}>سهيل يدلّك على الأقرب والأوفر والأنسب</h1>
        <div className="w2-head" aria-hidden="true">
          <span className="w2-light">سهيل يدلّك على</span>
          <span className="w2-slot">
            {WORDS.map((w, i) => (
              <span key={w} className={i === 2 ? "w2-best" : undefined} data-in={word === i ? "" : undefined} data-out={word > i ? "" : undefined}>
                {w}{i === 2 && <img className="w2-glint" src="/img/suhail-star-clean.webp" alt="" data-on={word === 2 ? "" : undefined} />}
              </span>
            ))}
          </span>
        </div>
        <div className="w2-dots" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} data-on={word === i ? "" : undefined} />)}</div>
        <p className="w2-sub">مشوارك يبدأ من هنا</p>
        <div className="w2-row">
          <AG kind="photo" className="w2-btn w2-city">
            <button type="button" onClick={onOpenCity} aria-haspopup="dialog" aria-label={"المدينة: " + c.name + "، غيّرها"}>
              <Icon name="pin" /><span>{c.name}</span><Icon name="chev" />
            </button>
          </AG>
          <button type="button" className="w2-btn w2-cta press" onClick={onExplore}>
            <span>استكشف {c.name}</span><Icon name="arrow" />
          </button>
        </div>
      </div>
    </div>
  );
}
