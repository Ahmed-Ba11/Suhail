"use client";
/**
 * Category list (prototype v25, list model A): the chosen city's places of one category, one sort control,
 * one filter sheet (type · open now · budget) with a live count. «الأقرب» exists only when arrival times are
 * known (location granted); unknown spend or hours never pass a filter. Saved places stay on the device.
 */
import { SegmentedControl } from "glisse";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AG, Chip, IconButton, Icon, PlaceCard, Sheet, Skeleton } from "@/components/ui";
import { useLive } from "@/lib/client/live";
import { goBack, pushInApp } from "@/lib/client/nav";
import { update, useHydrated, useStore } from "@/lib/client/store";
import type { Category } from "@/lib/data/types";
import { CATS } from "@/lib/view/cats";
import { cityMeta } from "@/lib/view/cities";
import { sortItems, sortOpts } from "@/lib/view/facts";
import { AR, placesCount } from "@/lib/view/format";
import { activeCount, BUDGET_CAP, effective, filterAvail, filterLabel, NO_FILTER, passes, type Filter } from "@/lib/view/list-filter";
import type { PlaceVM, SortMode } from "@/lib/view/types";
import "@/components/blocks/list/list.css";

export function CategoryList({ cat, places }: { cat: Category; places: PlaceVM[] }) {
  const s = useStore();
  const ready = useHydrated();
  const router = useRouter();
  const params = useSearchParams();
  const cityId = s.city ?? "riyadh";
  const c = cityMeta(cityId);
  const live = useLive(ready ? s.city : null);
  const [now] = useState(() => new Date());

  const catItems = useMemo(() => places.filter((d) => d.city === cityId && d.cat === cat), [places, cityId, cat]);
  const canNear = catItems.some((d) => live[d.id]?.etaMin != null);
  const opts = useMemo(
    () => sortOpts(catItems.map((d) => live[d.id]?.rating)).filter((o) => o.value !== "near" || canNear),
    [catItems, live, canNear],
  );
  const [pick, setPick] = useState<SortMode | null>(null);
  const sort: SortMode = pick && opts.some((o) => o.value === pick) ? pick : canNear ? "near" : "cheap";

  const [flt, setFlt] = useState<Filter>(NO_FILTER);
  const [draft, setDraft] = useState<Filter>(NO_FILTER);
  const [open, setOpen] = useState(false);
  const ftb = useRef<HTMLButtonElement>(null);
  const avail = useMemo(() => filterAvail(catItems, live, now), [catItems, live, now]);
  const sorted = useMemo(() => sortItems(catItems, live, sort), [catItems, live, sort]);
  const on = effective(flt, avail);
  const items = sorted.filter((d) => passes(d, live[d.id], now, on));
  const nAct = activeCount(on);
  // a deep link before any city was chosen: the first run picks one (never a silent «الرياض»)
  useEffect(() => { if (ready && !s.city) router.replace("/"); }, [ready, s.city]); // eslint-disable-line react-hooks/exhaustive-deps
  const draftCount = catItems.filter((d) => passes(d, live[d.id], now, draft)).length;

  const openFilter = () => { setDraft(flt); setOpen(true); };
  useEffect(() => { if (params.get("filter") === "1") openFilter(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /** the sheet gives focus back to the filter button once it has closed */
  const backToFilter = () => {
    let n = 0;
    const go = () => { if (document.querySelector("dialog[open]") && n++ < 90) { requestAnimationFrame(go); return; } ftb.current?.focus({ preventScroll: true }); };
    requestAnimationFrame(go);
  };
  const clear = () => { setFlt(NO_FILTER); backToFilter(); };
  const toggleSave = (id: string) => update((x) => ({ ...x, saved: x.saved.includes(id) ? x.saved.filter((v) => v !== id) : [...x.saved, id] }));
  const openPlace = (id: string) => pushInApp(router, "/place/" + id);
  const toggleType = (t: string) => setDraft((f) => ({ ...f, type: f.type.includes(t) ? f.type.filter((x) => x !== t) : [...f.type, t] }));
  const timeBudget = avail.hasOpen && avail.hasBudget ? "الوقت والميزانية" : avail.hasOpen ? "الوقت" : "الميزانية";

  return (
    <div className="list">
      <header className="lhead">
        <div className="lrow">
          <IconButton label="رجوع" icon="back" onClick={() => goBack(router, "/")} />
          <h1 tabIndex={-1}>{CATS[cat].t}{ready && s.city && <small>{placesCount(items.length)} في {c.name}</small>}</h1>
        </div>
        <div className="tools">
          {opts.length > 1 && (
            <div className="segw" dir="ltr">
              <SegmentedControl aria-label="الترتيب" size="lg" value={sort} onValueChange={(v) => setPick(v as SortMode)} items={opts} />
            </div>
          )}
          <AG className="ftb">
            <button type="button" ref={ftb} aria-label={filterLabel(nAct)} onClick={openFilter}>
              <Icon name="sliders" />{nAct > 0 && <b aria-hidden="true">{AR(nAct)}</b>}
            </button>
          </AG>
          {nAct > 0 && <AG className="fclrg"><button type="button" className="fclr" onClick={clear}>امسح التصفية</button></AG>}
        </div>
      </header>

      {ready && s.city ? <div className="lbody">
        {items.map((d, i) => (
          <PlaceCard key={d.id} size="list" d={d} live={live[d.id]} now={now} onOpen={openPlace}
            saved={s.saved.includes(d.id)} onToggleSave={toggleSave} priority={i === 0} />
        ))}
        {items.length === 0 && (
          <div className="lempty" role="status">
            <h2>{catItems.length ? "ما فيه أماكن بهالتصفية" : "ما عندنا أماكن هنا بعد"}</h2>
            <p>{catItems.length ? "خفّف الاختيارات وتطلع لك أماكن أكثر." : "نضيف أماكن جديدة باستمرار، وسهيل يدلّك على طلعتك."}</p>
            {nAct > 0 && <AG className="fclrg"><button type="button" className="fclr" onClick={clear}>امسح التصفية</button></AG>}
            {!catItems.length && <AG className="fclrg"><button type="button" className="fclr" onClick={() => pushInApp(router, "/suhail")}>اسأل سهيل</button></AG>}
          </div>
        )}
      </div> : <div className="lbody" aria-busy="true"><Skeleton /><Skeleton /></div>}

      <Sheet open={open} onOpenChange={(o) => { setOpen(o); if (!o) backToFilter(); }} title="تصفية">
        <div className="fsheet">
          <div className="fgrps">
            {avail.types.length > 0 && (
              <section className="fgrp" aria-labelledby="f-type">
                <h3 id="f-type">النوع</h3>
                <div className="fo">{avail.types.map((t) => <Chip key={t} tick on={draft.type.includes(t)} onClick={() => toggleType(t)}>{t}</Chip>)}</div>
              </section>
            )}
            {(avail.hasOpen || avail.hasBudget) && (
              <section className="fgrp" aria-labelledby="f-tb">
                <h3 id="f-tb">{timeBudget}</h3>
                <div className="fo">
                  {avail.hasOpen && <Chip tick on={draft.open} onClick={() => setDraft((f) => ({ ...f, open: !f.open }))}>مفتوح الحين</Chip>}
                  {avail.hasBudget && <Chip tick on={draft.budget} onClick={() => setDraft((f) => ({ ...f, budget: !f.budget }))}>أقل من {AR(BUDGET_CAP)} ر.س للشخص</Chip>}
                </div>
              </section>
            )}
          </div>
          <div className="fgo">
            <AG className="fclr2g"><button type="button" className="fclr2" onClick={() => setDraft(NO_FILTER)}>مسح</button></AG>
            <AG kind="primary" className="showg">
              <button type="button" className="show" onClick={() => { setFlt(draft); setOpen(false); backToFilter(); }}>عرض النتائج ({AR(draftCount)})</button>
            </AG>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
