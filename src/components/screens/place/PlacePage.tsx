"use client";
/**
 * Place page (prototype v25 PlacePage, V4 §7): photo → name, kind · area → about → the three decision facts → fit →
 * «اسألني عن المكان» → visitors → practical info → similar places; «دلّني» and call/menu sit in the dock.
 * Everything shown is our own reviewed data; rating and open-now come live from Google and say so.
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AG, FactStrip, Icon, IconButton, MapsButton, PlaceCard, SaveButton, type IconName } from "@/components/ui";
import { useLive } from "@/lib/client/live";
import { tone } from "@/lib/design/adaptive-glass";
import { goBack, pushInApp } from "@/lib/client/nav";
import { update, useHydrated, useStore } from "@/lib/client/store";
import { hasVisit, recordVisit } from "@/lib/client/visits";
import { ASK, CATS, itemsLabel } from "@/lib/view/cats";
import { cityMeta } from "@/lib/view/cities";
import { actions, simReason, type ActionKey } from "@/lib/view/facts";
import { hoursView } from "@/lib/view/hours";
import { askQuery, similarTo } from "@/lib/view/place-page";
import type { PlaceVM } from "@/lib/view/types";
import "@/components/blocks/place/place.css";

const ICON: Record<ActionKey, IconName> = { call: "phone", menu: "menu", web: "globe", reserve: "ticket" };

export function PlacePage({ d, pool }: { d: PlaceVM; pool: PlaceVM[] }) {
  const s = useStore();
  const ready = useHydrated();
  const router = useRouter();
  const live = useLive(ready ? d.city : null);
  const [now] = useState(() => new Date());
  const [week, setWeek] = useState(false);
  const [ask, setAsk] = useState("");
  const askIn = useRef<HTMLInputElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const city = cityMeta(d.city).name;
  // after «دلّني»: ask whether they went (خطاك holds only what the user records), then offer the next stop
  const [went, setWent] = useState<null | "ask" | "done">(null);
  useEffect(() => { setWent(null); }, [d.id]);
  const onNav = () => setWent(hasVisit(d.id) ? "done" : "ask");

  // a new place (opened from «أماكن تشبهه»): start at its top, focus its name
  useEffect(() => { window.scrollTo(0, 0); h1.current?.focus({ preventScroll: true }); }, [d.id]);
  // the photo may finish before hydration attaches onLoad: tone the glass on it once it is there
  useEffect(() => { const i = photo.current; if (i?.complete && i.naturalWidth) tone({ currentTarget: i }); }, [d.id]);

  const l = live[d.id];
  const hv = hoursView(d.hours, now);
  const lines = hv?.lines ?? [];
  const links = actions(d).filter((a) => a.k === "web" || a.k === "reserve");
  const dockActs = actions(d).filter((a) => a.k === "call" || a.k === "menu");
  const similar = similarTo(d, pool, live);
  const canNear = similar.some((x) => live[x.id]?.etaMin != null);
  const saved = s.saved.includes(d.id);
  const toggleSave = (id: string) => update((x) => ({ ...x, saved: x.saved.includes(id) ? x.saved.filter((v) => v !== id) : [...x.saved, id] }));
  const askSuhail = (q: string) => pushInApp(router, "/?q=" + encodeURIComponent(q));
  const fromGoogle = l?.rating != null || l?.openNow != null;
  // the similar cards show Google ratings too: they carry their own attribution
  const simGoogle = similar.some((x) => live[x.id]?.rating != null);

  return (
    <article className="place" aria-labelledby="pname" data-ag-host="place">
      <div className="pedge" aria-hidden="true" />
      <div className="back"><IconButton label="رجوع" icon="back" kind="photo" onClick={() => goBack(router, "/")} /></div>
      <div className="psave">
        <MapsButton name={d.name} gpid={d.gpid} />
        <SaveButton id={d.id} name={d.name} saved={saved} onToggle={toggleSave} />
      </div>
      <div className="gal">
        {d.img && <img ref={photo} data-glisse-backdrop="" src={d.img.full} alt={"صورة " + d.name} width={390} height={300} decoding="async" fetchPriority="high" onLoad={tone} />}
        {d.img?.credit && (
          <small className="cred">
            {d.img.creditUrl ? <a href={d.img.creditUrl} target="_blank" rel="noopener noreferrer">{d.img.credit}</a> : d.img.credit}
          </small>
        )}
      </div>

      <div className="pb">
        <section className="ptop">
          <h1 id="pname" ref={h1} tabIndex={-1}>{d.name}</h1>
          <p className="addr">{CATS[d.cat].one} · {d.hood}، {city}</p>
          {(d.about || d.desc) && <p className="about">{d.about || d.desc}</p>}
        </section>

        <section className="facts" aria-label="قبل ما تطلع">
          <FactStrip d={d} live={l} now={now} />
          {fromGoogle && <p className="src">حالة الدوام والتقييم من خرائط Google</p>}
        </section>

        {(d.fit.length > 0 || d.items.length > 0) && (
          <section className="fitp">
            {d.fit.length > 0 && <p><b>يناسب:</b> {d.fit.join("، ")}</p>}
            {d.items.length > 0 && <p><b>{itemsLabel(d.cat)}:</b> {d.items.join("، ")}</p>}
          </section>
        )}

        <section className="aq" aria-labelledby="aqT">
          <div className="aq-head">
            <span className="aq-orb"><img src="/img/suhail-star.png" alt="" width={52} height={52} /></span>
            <div><h2 id="aqT">اسألني عن المكان</h2><p>أقرا المراجعات وأدوّر لك، وأقول لك مصدري.</p></div>
          </div>
          <div className="aq-chips">
            {ASK[d.cat].map((q) => <button key={q} type="button" className="chip" onClick={() => askSuhail(askQuery(d, q, true))}>{q}</button>)}
          </div>
          <form className="aq-in" onSubmit={(e) => { e.preventDefault(); if (ask.trim()) askSuhail(askQuery(d, ask, false)); else askIn.current?.focus(); }}>
            <input ref={askIn} aria-label="سؤالك عن المكان" placeholder="اكتب سؤالك…" autoComplete="off" maxLength={160} enterKeyHint="send"
              value={ask} onChange={(e) => setAsk(e.target.value)} />
            <button className="send" aria-label="أرسل"><Icon name="up" /></button>
          </form>
        </section>

        {(d.pos.length > 0 || d.neg.length > 0) && (
          <section className="vox" aria-labelledby="voxT">
            <h2 id="voxT">وش يقول الزوار</h2>
            <dl className="voxc">
              {d.pos.length > 0 && <div><dt>يمدحون</dt><dd>{d.pos.join("، ")}</dd></div>}
              {d.neg.length > 0 && <div><dt>ينتقدون</dt><dd>{d.neg.join("، ")}</dd></div>}
            </dl>
          </section>
        )}

        {(hv || links.length > 0) && (
          <section className="prac2" aria-labelledby="pracT">
            <h2 id="pracT">معلومات المكان</h2>
            {hv && (
              <dl>
                <div className="hrow">
                  <dt>{hv.label}</dt>
                  <dd><span className="hv">{hv.value}</span>
                    {lines.length > 0 && <span id="wk" className="wk" hidden={!week}>{lines.map((x) => <span key={x}>{x}</span>)}</span>}
                    {lines.length > 0 && (
                      <AG className="copyg">
                        <button type="button" className="copy2" aria-expanded={week} aria-controls="wk" onClick={() => setWeek((w) => !w)}>{week ? "إخفاء" : "الأسبوع"}</button>
                      </AG>
                    )}
                  </dd>
                </div>
              </dl>
            )}
            {links.length > 0 && (
              <div className="lk">
                {links.map((a) => (
                  <AG className="lkg" key={a.k}>
                    <a href={a.href} target="_blank" rel="noopener"><Icon name={ICON[a.k]} />{a.k === "web" ? "الموقع الرسمي" : a.label}</a>
                  </AG>
                ))}
              </div>
            )}
          </section>
        )}

        {similar.length > 0 && (
          <section className="sim" aria-labelledby="simT">
            <h2 id="simT">أماكن تشبهه{" "}<small>{CATS[d.cat].t} في {city}{canNear ? "، الأقرب أولًا" : ""}</small></h2>
            <div className="hrail">
              {similar.map((x) => (
                <PlaceCard key={x.id} size="rail" d={x} live={live[x.id]} now={now} why={simReason(d, x)} onOpen={(id) => pushInApp(router, "/place/" + id)} />
              ))}
            </div>
            {simGoogle && <p className="src">التقييم من خرائط Google</p>}
          </section>
        )}
      </div>

      {went && (
        <AG className="went" still>
          <div role="group" aria-labelledby="wentT">
            {went === "ask" ? (
              <>
                <p id="wentT">رحت لـ{d.name}؟</p>
                <div className="went-b">
                  <button type="button" className="wb pri" onClick={() => { recordVisit(d.id); setWent("done"); }}>سجّله في خطاك</button>
                  <button type="button" className="wb" onClick={() => setWent(null)}>ما رحت</button>
                </div>
              </>
            ) : (
              <>
                <p id="wentT" role="status">في خطاك. وش بعده؟</p>
                <div className="went-b">
                  <a className="wb pri" href={"/journey?from=" + d.id} onClick={(e) => { e.preventDefault(); pushInApp(router, "/journey?from=" + d.id); }}>كمّل مشوارك</a>
                  <button type="button" className="wb" onClick={() => setWent(null)}>لاحقًا</button>
                </div>
              </>
            )}
          </div>
        </AG>
      )}

      {(d.nav || dockActs.length > 0) && (
        <div className="dock">
          {d.nav && (
            <AG kind="primary" className="ctag">
              <a className="cta" href={d.nav} target="_blank" rel="noopener" onClick={onNav}><Icon name="nav" />دلّني</a>
            </AG>
          )}
          {dockActs.map((a) => (
            <AG className="mini" key={a.k}>
              <a href={a.href} target={a.k === "call" ? undefined : "_blank"} rel="noopener" aria-label={a.label}><Icon name={ICON[a.k]} /></a>
            </AG>
          ))}
        </div>
      )}
    </article>
  );
}
