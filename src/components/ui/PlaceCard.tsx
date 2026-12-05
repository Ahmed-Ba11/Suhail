"use client";
/**
 * PlaceCard — one card anatomy (model A, V4) in named sizes only:
 *   rail     home «قريب منك», «أماكن تشبهه»: photo + Rate/Maps + «دلّني», name, type · hood, facts, optional reason
 *   compact  map rail: rail anatomy without the reason line
 *   list     category list: photo + Rate/Maps/Save, name, sub, facts, «عرض المزيد/أقل» + «التفاصيل»
 *   result   Suhail results: label over the photo, name, why, eta/spend/hood with «تقديري»
 * The body opens details; controls have their own hit areas (no nesting). onOpen gets the photo element
 * so the caller can morph it into the place page (View Transitions).
 */
import { useEffect, useId, useRef, useState } from "react";
import { tone } from "@/lib/design/adaptive-glass";
import { CATS, itemsLabel } from "@/lib/view/cats";
import { AR, spendProse } from "@/lib/view/format";
import type { LiveVM, PlaceVM } from "@/lib/view/types";
import { AG } from "./AG";
import { MapsButton, Rating, SaveButton } from "./controls";
import { FactStrip } from "./FactStrip";
import { Icon } from "./icons";

export type PlaceCardSize = "rail" | "compact" | "list" | "result";
type Props = {
  size: PlaceCardSize;
  d: PlaceVM;
  live?: LiveVM | null;
  now: Date;
  onOpen: (id: string, photo?: HTMLElement | null) => void;
  /** rail: why it is suggested · result: Suhail's reason */
  why?: string;
  /** result: «الأنسب» / «الأقرب» / «الأوفر» / «المطابق» */
  label?: string;
  saved?: boolean;
  onToggleSave?: (id: string) => void;
  /** mark the photo as a glisse backdrop (only on the visible screen) */
  backdrop?: boolean;
  priority?: boolean;
};

function Photo({ d, w, h, backdrop, priority }: { d: PlaceVM; w: number; h: number; backdrop?: boolean; priority?: boolean }) {
  const ref = useRef<HTMLImageElement>(null);
  // a photo that loaded before hydration never fires onLoad for React: tone its glass once mounted
  useEffect(() => { const i = ref.current; if (i?.complete && i.naturalWidth) tone({ currentTarget: i }); }, [d.id]);
  if (!d.img) return null;
  return (
    <img ref={ref} data-glisse-backdrop={backdrop ? "" : undefined} src={d.img.card} alt="" width={w} height={h}
      loading={priority ? "eager" : "lazy"} decoding="async" onLoad={tone} />
  );
}

export function PlaceCard(p: Props) {
  if (p.size === "list") return <ListCard {...p} />;
  if (p.size === "result") return <ResultCard {...p} />;
  return <RailCard {...p} />;
}

function RailCard({ size, d, live, now, onOpen, why, backdrop = true, priority }: Props) {
  const media = useRef<HTMLDivElement>(null);
  return (
    <article className={"hc shell" + (size === "compact" ? " compact" : "")}>
      <button type="button" className="hit" aria-label={"تفاصيل " + d.name} onClick={() => onOpen(d.id, media.current)} />
      <div className="media" data-ag-host="hc" ref={media}>
        <Photo d={d} w={298} h={186} backdrop={backdrop} priority={priority} />
        <div className="mtop"><Rating value={live?.rating} /><div className="mgrp"><MapsButton name={d.name} gpid={d.gpid} /></div></div>
        {d.nav && (
          <AG kind="photo" className="go2">
            <a href={d.nav} target="_blank" rel="noopener" aria-label={"دلّني على " + d.name}><Icon name="nav" />دلّني</a>
          </AG>
        )}
      </div>
      <div className="info-wrap">
        <div className="hd"><h3>{d.name}</h3><p>{CATS[d.cat].one} · {d.hood}</p></div>
        <FactStrip d={d} live={live} now={now} />
        {why && size === "rail" && <p className="why"><img src="/img/suhail-star-clean.webp" alt="" width={14} height={14} />{why}</p>}
      </div>
    </article>
  );
}

function ListCard({ d, live, now, onOpen, saved = false, onToggleSave, backdrop = true, priority }: Props) {
  const [x, setX] = useState(false);
  const media = useRef<HTMLDivElement>(null);
  const moreId = useId();
  const open = () => onOpen(d.id, media.current);
  return (
    <article className={"lc a shell" + (x ? " x" : "")} data-id={d.id}>
      <button type="button" className="hit" tabIndex={-1} aria-hidden="true" onClick={open} />
      <div className="media" data-ag-host="lc" ref={media}>
        <Photo d={d} w={358} h={148} backdrop={backdrop} priority={priority} />
        <div className="mtop">
          <Rating value={live?.rating} />
          <div className="mgrp">
            <MapsButton name={d.name} gpid={d.gpid} />
            {onToggleSave && <SaveButton id={d.id} name={d.name} saved={saved} onToggle={onToggleSave} />}
          </div>
        </div>
      </div>
      <div className="bd">
        <div className="ttl"><h3>{d.name}</h3></div>
        <p className="sub">{CATS[d.cat].one} · {d.hood}{d.fit[0] ? " · يناسب " + d.fit[0] : ""}</p>
        <FactStrip d={d} live={live} now={now} />
        <div className="more" id={moreId} aria-hidden={!x}>
          <div>
            {d.about && <p className="ab2">{d.about}</p>}
            {d.items.length > 0 && <p className="its"><b>{itemsLabel(d.cat)}:</b> {d.items.join("، ")}</p>}
            {d.fit.length > 1 && <p className="its"><b>يناسب:</b> {d.fit.slice(1).join("، ")}</p>}
          </div>
        </div>
        <div className="cacts">
          <AG className="det xw">
            <button type="button" aria-expanded={x} aria-controls={moreId} onClick={(e) => { e.stopPropagation(); setX((v) => !v); }}>
              {x ? "عرض أقل" : "عرض المزيد"}<Icon name="chev" />
            </button>
          </AG>
          <AG className="det pri">
            <button type="button" onClick={open} aria-label={"التفاصيل، " + d.name}>التفاصيل<Icon name="back" /></button>
          </AG>
        </div>
      </div>
    </article>
  );
}

function ResultCard({ d, live, onOpen, why, label, backdrop = false }: Props) {
  const media = useRef<HTMLDivElement>(null);
  const spend = d.spend ? spendProse(d.spend) : null;
  const uid = useId();
  // short name (label: place); the reason and the facts are its description, so they are announced too
  return (
    <button type="button" className="card press-card" onClick={() => onOpen(d.id, media.current)}
      aria-label={(label ? label + ": " : "") + d.name} aria-describedby={(why ? uid + "w " : "") + uid + "m"}>
      <div className="ph" data-ag-host="ph" ref={media}>
        <Photo d={d} w={342} h={176} backdrop={backdrop} />
        {label && <AG kind="photo" still className="lab"><span>{label}</span></AG>}
      </div>
      <div className="cb">
        <h3>{d.name}</h3>
        {why && <p className="why" id={uid + "w"}>{why}</p>}
        <div className="meta" id={uid + "m"}>
          {live?.etaMin != null && <span><Icon name="car" />{AR(Math.round(live.etaMin))} د <span className="est">تقديري</span></span>}
          {spend && <span><Icon name="wallet" />{spend} ر.س للشخص{!d.spend?.exact && <> <span className="est">تقديري</span></>}</span>}
          <span>{d.hood}</span>
        </div>
      </div>
    </button>
  );
}
