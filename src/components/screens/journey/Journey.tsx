"use client";
/**
 * «كمّل مشوارك» (prototype v24 journey, flows §7): after a place, the stop that usually follows (open now as far as we
 * know, nearest first when arrival times exist), a ready alternative with «بدّل», and «دلّني» to it. No fitting stop:
 * an honest line and the other kind instead. Opened from the place page after «دلّني», or from home / خطاك.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AG, Chip, Icon, IconButton } from "@/components/ui";
import { useLive } from "@/lib/client/live";
import { goBack, pushInApp } from "@/lib/client/nav";
import { useHydrated, useStore } from "@/lib/client/store";
import type { Category } from "@/lib/data/types";
import { CATS } from "@/lib/view/cats";
import { AR, spendProse } from "@/lib/view/format";
import { openState } from "@/lib/view/hours";
import { journeyCard, kindPhrase, nextKinds, nextStops } from "@/lib/view/journey";
import type { PlaceVM } from "@/lib/view/types";
import { WentPanel, wentOnNav, type Went } from "@/components/blocks/journey/WentPanel";
import "@/components/blocks/journey/journey.css";

export function Journey({ places }: { places: PlaceVM[] }) {
  const ready = useHydrated();
  const s = useStore();
  const router = useRouter();
  const from = useSearchParams().get("from");
  const prev = places.find((d) => d.id === from) ?? null;
  const live = useLive(ready && prev ? prev.city : null);
  const [now] = useState(() => new Date());
  const kinds = prev ? nextKinds(prev.cat, now) : [];
  const [kind, setKind] = useState<Category | null>(null);
  const k = kind ?? kinds[0] ?? null;
  const stops = useMemo(() => (prev && k ? nextStops(prev, places, live, now, k) : []), [prev, k, places, live, now]);
  // «بدّل» remembers the place chosen, not a position: live arrival times may re-sort the stops
  const [pick, setPick] = useState<string | null>(null);
  const next = stops.find((x) => x.id === pick) ?? stops[0] ?? null;
  const alt = stops.find((x) => x !== next) ?? null;
  const [went, setWent] = useState<Went>(null);
  const nowLi = useRef<HTMLButtonElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  // after «بدّل» or the other kind, focus follows the stop now shown (or the heading when none fits)
  useEffect(() => { if (moved.current) { moved.current = false; (nowLi.current ?? h1.current)?.focus(); } }, [k, pick]);
  useEffect(() => { setWent(null); }, [next?.id]);

  // a link with no place (or before any city) has nothing to continue: home
  useEffect(() => { if (ready && (!prev || !s.city)) router.replace("/"); }, [ready, prev, s.city]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!prev || !k) return (
    <section className="jr jr-lost" aria-labelledby="jrT">
      <h1 id="jrT">ما لقيت المكان</h1>
      <p className="jr-lead">نرجّعك للرئيسية…</p>
      <Link className="lnk" href="/" replace>الرئيسية</Link>
    </section>
  );

  const other = kinds.find((x) => x !== k) ?? null;
  const l = next ? live[next.id] : undefined;
  const eta = l?.etaMin != null ? AR(Math.round(l.etaMin)) + " د بالسيارة" : null;
  // Google's live open state wins over our hours when present (same rule as the place card)
  const os = next ? (l?.openNow != null ? { state: l.openNow ? "open" : "closed", label: l.openNow ? "مفتوح الحين" : "مغلق الحين" } : openState(next.hours, now)) : null;
  // the stops were chosen with Google's open state: say so
  const fromGoogle = Object.values(live).some((v) => v?.openNow != null);
  const spend = next?.spend ? spendProse(next.spend) : null;

  return (
    <section className="jr" aria-labelledby="jrT">
      <div className="jr-ph">
        {next?.img && <img src={next.img.full} alt="" width={390} height={300} decoding="async" fetchPriority="high" />}
        <div className="jr-top">
          <IconButton label="رجوع" icon="back" kind="photo" onClick={() => goBack(router, "/")} />
          <AG kind="photo" still className="jr-pill"><span>مشوارك اليوم</span></AG>
        </div>
      </div>

      <div className="jr-sheet">
        <h1 id="jrT" ref={h1} tabIndex={-1}>كمّل مشوارك</h1>
        <p className="jr-lead">{journeyCard(prev, k)}</p>

        <ol className="tl">
          <li className="stop done">
            <span className="dot" aria-hidden="true"><Icon name="tick" /></span>
            <span className="muted">{prev.name} · {CATS[prev.cat].one}</span>
            <span className="sr-only">، خلصت منه</span>
          </li>

          {next ? (
            <li className="stop now">
              <span className="dot ring" aria-hidden="true" />
              <button ref={nowLi} type="button" className="li" onClick={() => pushInApp(router, "/place/" + next.id)}>
                {next.img && <img src={next.img.card} alt="" width={72} height={72} loading="lazy" decoding="async" />}
                <span className="txt">
                  <b>{next.name}</b>
                  <span className="muted">{CATS[next.cat].one} · {next.hood}{eta ? " · " + eta : ""}</span>
                  <span className="facts">
                    {os && os.state !== "unknown" && <span>{os.label}</span>}
                    {spend && <span>{spend} ر.س للشخص{!next.spend?.exact && " (تقديري)"}</span>}
                  </span>
                </span>
              </button>
              {alt && (
                <div className="altr">
                  <span>البديل الجاهز: {alt.name}{live[alt.id]?.etaMin != null ? " · " + AR(Math.round(live[alt.id]!.etaMin!)) + " د" : ""}</span>
                  <button type="button" className="lnk" onClick={() => { moved.current = true; setPick(alt.id); }}>بدّل</button>
                </div>
              )}
            </li>
          ) : (
            <li className="stop none">
              <span className="dot dash" aria-hidden="true" />
              <p>ما لقيت {kindPhrase(k)} مفتوح الحين.{other ? ` تبي ${kindPhrase(other)} بدالها؟` : ""}</p>
              {other && <Chip onClick={() => { moved.current = true; setKind(other); setPick(null); }}>{CATS[other].t}</Chip>}
            </li>
          )}

          <li className="stop later">
            <span className="dot dash" aria-hidden="true" />
            <span className="muted">بعدها؟</span>
            <button type="button" className="lnk" onClick={() => pushInApp(router, "/?q=" + encodeURIComponent("رتّب لي باقي مشواري بعد " + (next?.name ?? prev.name)))}>
              رتّب باقي المشوار
            </button>
          </li>
        </ol>
        {fromGoogle && <p className="src">حالة الدوام من خرائط Google</p>}
      </div>

      {next && <WentPanel id={next.id} name={next.name} went={went} setWent={setWent} />}

      {next?.nav && (
        <div className="jr-dock">
          <AG kind="primary" className="ctag">
            <a className="cta" href={next.nav} target="_blank" rel="noopener" onClick={() => setWent(wentOnNav(next.id))}><Icon name="nav" />دلّني على {next.name}</a>
          </AG>
        </div>
      )}
    </section>
  );
}
