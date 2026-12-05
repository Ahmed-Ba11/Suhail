"use client";
/**
 * «كمّل مشوارك» (prototype v24 journey, flows §7): after a place, the stop that usually follows (open now as far as we
 * know, nearest first when arrival times exist), a ready alternative with «بدّل», and «دلّني» to it. No fitting stop:
 * an honest line and the other kind instead. Opened from the place page after «دلّني», or from home / خطاك.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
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
  const [swap, setSwap] = useState(false);
  const next = stops[swap ? 1 : 0] ?? null;
  const alt = stops[swap ? 0 : 1] ?? null;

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
  const os = next ? openState(next.hours, now) : null;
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
        <h1 id="jrT">كمّل مشوارك</h1>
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
              <button type="button" className="li" onClick={() => pushInApp(router, "/place/" + next.id)}>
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
                  <button type="button" className="lnk" onClick={() => setSwap((v) => !v)}>بدّل</button>
                </div>
              )}
            </li>
          ) : (
            <li className="stop none" role="status">
              <span className="dot dash" aria-hidden="true" />
              <p>ما لقيت {kindPhrase(k)} مفتوح الحين.{other ? ` تبي ${kindPhrase(other)} بدالها؟` : ""}</p>
              {other && <Chip onClick={() => { setKind(other); setSwap(false); }}>{CATS[other].t}</Chip>}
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
      </div>

      {next?.nav && (
        <div className="jr-dock">
          <AG kind="primary" className="ctag">
            <a className="cta" href={next.nav} target="_blank" rel="noopener"><Icon name="nav" />دلّني على {next.name}</a>
          </AG>
        </div>
      )}
    </section>
  );
}
