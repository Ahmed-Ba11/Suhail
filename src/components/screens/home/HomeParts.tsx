"use client";
/** Pieces of the home screen: hero, suggestions above the bar, and the results body. State lives in Home. */
import { useEffect, useLayoutEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { AG, Chip, EmptyState, Icon, PlaceCard, Skeleton } from "@/components/ui";
import { tone } from "@/lib/design/adaptive-glass";
import { HERO_SIZES, heroSet, type CityMeta } from "@/lib/view/cities";
import { CATS } from "@/lib/view/cats";
import { why, type Ranked } from "@/lib/view/search-local";
import type { LiveMap, PlaceVM } from "@/lib/view/types";

/** keep focus in the textarea on touch/mouse down so the first tap acts (the action runs on click) */
export const keep = (e: PointerEvent | React.MouseEvent) => e.preventDefault();

/** The greeting shrinks until it fits on one line (never below 30 CSS pixels), so long city names never clip. */
function Fit({ text }: { text: string }) {
  const r = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const el = r.current;
    if (!el?.parentElement) return;
    el.style.fontSize = "";
    const max = el.parentElement.clientWidth;
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > max && fs > 30) { fs -= 1; el.style.fontSize = fs + "px"; }
  }, [text]);
  return <h1 className="g2" ref={r}>{text}</h1>;
}


/** §5.3: the pin opens «وين أنت؟» (start point in this city), never the city picker. `start` = what we know, never a guess. */
export function Hero({ c, backdrop, start, onStart }: { c: CityMeta; backdrop: boolean; start: string | null; onStart: () => void }) {
  const img = useRef<HTMLImageElement>(null);
  // the photo may finish before hydration attaches onLoad: tone the glass on it once it is there
  useEffect(() => { const i = img.current; if (i?.complete && i.naturalWidth) tone({ currentTarget: i }); }, [c.id]);
  return (
    <header className="hero" data-ag-host="hero">
      <picture key={c.id}>
        <source type="image/avif" srcSet={heroSet(c.hero, "avif")} sizes={HERO_SIZES} />
        <img ref={img} src={c.hero + "-900.webp"} srcSet={heroSet(c.hero, "webp")} sizes={HERO_SIZES} alt="" width={900} height={672}
          data-glisse-backdrop={backdrop ? "" : undefined} style={{ objectPosition: c.heroPos }}
          fetchPriority="high" decoding="async" onLoad={tone} />
      </picture>
      <div className="hin">
        <AG kind="photo" className="loc">
          <button type="button" onClick={onStart} aria-haspopup="dialog" aria-label={"نقطة الانطلاق: " + (start ?? c.name) + "، غيّرها"}>
            <Icon name="pin" />{start ?? c.name}<Icon name="chev" />
          </button>
        </AG>
        <div className="copy">
          <span className="hi">أهلًا،</span>
          <Fit text={c.g2} />
          <p className="tag">وين ما تبي تروح، سهيل يدلّك.</p>
        </div>
      </div>
    </header>
  );
}

const Mark = ({ s, q }: { s: string; q: string }) => {
  const i = q ? s.indexOf(q) : -1;
  return i < 0 ? <>{s}</> : <>{s.slice(0, i)}<span className="hl">{q}</span>{s.slice(i + q.length)}</>;
};
const Opt = ({ onPick, children, label }: { onPick: () => void; children: ReactNode; label?: string }) => (
  <button type="button" className="it" aria-label={label} onPointerDown={keep} onMouseDown={keep} onClick={onPick}>{children}</button>
);

export function Suggestions({ typed, long, places, phrases, ideas, recent, cityName, onIdea, onPlace, onPhrase }: {
  typed: string; long: boolean; places: PlaceVM[]; phrases: string[]; ideas: string[]; recent: string[]; cityName: string;
  onIdea: (s: string) => void; onPlace: (id: string) => void; onPhrase: (s: string) => void;
}) {
  if (!typed) {
    return (
      <>
        <p className="gt">جرّب تسأل سهيل في {cityName}</p>
        <div className="grp">{ideas.map((s) => <Opt key={s} onPick={() => onIdea(s)}><Icon name="spark" />{s}</Opt>)}</div>
        {recent.length > 0 && <>
          <p className="gt">آخر طلباتك</p>
          <div className="grp">{recent.map((s) => <Opt key={s} onPick={() => onIdea(s)}><Icon name="clock" />{s}</Opt>)}</div>
        </>}
      </>
    );
  }
  if (long) return <p className="hint">اكتب طلبك مثل ما تقوله لصاحبك، واضغط إرسال وسهيل يفهمه.</p>;
  return (
    <>
      {places.length > 0 && <>
        <p className="gt">أماكن</p>
        <div className="grp">{places.map((p) => (
          <Opt key={p.id} onPick={() => onPlace(p.id)}>
            {p.img ? <img className="th" src={p.img.card} alt="" width={40} height={40} loading="lazy" decoding="async" /> : <Icon name="pin" />}
            <span><Mark s={p.name} q={typed} /><small>{CATS[p.cat].one} · {p.hood}</small></span>
          </Opt>
        ))}</div>
      </>}
      {phrases.length > 0 && <>
        <p className="gt">إكمال</p>
        <div className="grp">{phrases.map((s) => (
          <Opt key={s} label={"إكمال: " + s} onPick={() => onPhrase(s)}>
            <Icon name="search" /><span><Mark s={s} q={typed} /></span><Icon name="up" />
          </Opt>
        ))}</div>
      </>}
      {!places.length && !phrases.length && <p className="hint">اضغط إرسال وسهيل يدوّر لك.</p>}
    </>
  );
}

export type ResState = {
  query: string;
  status: "loading" | "done";
  items: Ranked[];
  reply: string;
  /** Suhail busy/offline: the line that says these come straight from our guide */
  note: string | null;
  follow: string | null;
  sortable: boolean;
  editing?: boolean;
};

export function ResultsBody({ res, live, now, ideas, canNear, onOpen, onFollow, onIdea }: {
  res: ResState; live: LiveMap; now: Date; ideas: string[]; canNear: boolean;
  onOpen: (id: string) => void; onFollow: (s: "أبغى أقرب" | "شي أرخص") => void; onIdea: (s: string) => void;
}) {
  if (res.status === "loading") {
    return (
      <>
        <p className="say wait" role="status"><img src="/img/suhail-star-clean.webp" alt="" />
          {res.follow ? `أطبّق «${res.follow}» على طلبك…` : "سهيل يقرأ طلبك ويختار لك…"}</p>
        <div className="cards"><Skeleton /><Skeleton /></div>
      </>
    );
  }
  if (!res.items.length && !res.reply) {
    return (
      <EmptyState title="ما لقيت شي يطابق طلبك" body="جرّب تختصر الوصف أو تغيّر النوع.">
        <div className="fups">{ideas.slice(0, 2).map((s) => <Chip key={s} onClick={() => onIdea(s)}>{s}</Chip>)}</div>
      </EmptyState>
    );
  }
  const follows = (["أبغى أقرب", "شي أرخص"] as const).filter((s) => s === "شي أرخص" || canNear);
  return (
    <>
      {res.reply && <p className="say"><img src="/img/suhail-star-clean.webp" alt="" />{res.reply}</p>}
      {res.note && <p className="say-note">{res.note}</p>}
      <div className="cards">
        {res.items.map((r, i) => (
          <div key={r.d.id} style={{ "--i": i } as React.CSSProperties}>
            <PlaceCard size="result" d={r.d} live={live[r.d.id]} now={now} label={r.lab ?? undefined} why={why(r.d, r.lab)} onOpen={onOpen} />
          </div>
        ))}
      </div>
      {res.sortable && res.items.length > 1 && (
        <div className="fups">{follows.map((s) => <Chip key={s} onPointerDown={keep} onClick={() => onFollow(s)}>{s}</Chip>)}</div>
      )}
    </>
  );
}
