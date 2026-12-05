"use client";
/**
 * خطاك (flows §9, prototype v24 khutak): the places the user recorded in this city, one card per day (newest open),
 * each with its time and what was paid, or «سجّل المبلغ». Everything here stays on the phone and can be deleted
 * (privacy promise). «وش بعده؟» continues from a visit in this outing; «ختام الرحلة» calls `onSummaryPress`.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AG, Icon } from "@/components/ui";
import { pushInApp } from "@/lib/client/nav";
import { update, useHydrated, useStore } from "@/lib/client/store";
import { removeVisit, setPaid } from "@/lib/client/visits";
import { CATS } from "@/lib/view/cats";
import { cityMeta } from "@/lib/view/cities";
import { journeyCard, nextKinds, recentVisit } from "@/lib/view/journey";
import { dayKey, khutakDays, khutakLine, paidChoices, riyal, type KhutakDay, type KhutakItem, type Visit } from "@/lib/view/khutak";
import type { PlaceVM } from "@/lib/view/types";
import "@/components/blocks/khutak/khutak.css";

const vkey = (v: Visit) => v.id + "@" + v.at;

export function Khutak({ places, onSummaryPress }: { places: PlaceVM[]; onSummaryPress?: (days: KhutakDay[]) => void }) {
  const ready = useHydrated();
  const s = useStore();
  const router = useRouter();
  const [now] = useState(() => Date.now());
  const city = s.city ?? "riyadh";
  const days = ready ? khutakDays(s.khutak, places, city, now) : [];
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [editing, setEditing] = useState<string | null>(null);
  const [removed, setRemoved] = useState<{ v: Visit; name: string } | null>(null);
  const [said, setSaidRaw] = useState("");
  // the same sentence twice in a row must still be announced: alternate an invisible trailing mark
  const setSaid = (t: string) => setSaidRaw((o) => (o === t ? t + "\u200b" : t));
  const h1 = useRef<HTMLHeadingElement>(null);
  // after a save or an undo the control that had focus is gone: focus the place's row instead
  const focusTo = useRef<string | null>(null);
  useEffect(() => {
    const k = focusTo.current;
    if (!k) return;
    focusTo.current = null;
    document.querySelector<HTMLElement>(`[data-k="${CSS.escape(k)}"]`)?.focus();
  });

  // the newest day starts open; days that no longer exist are dropped, and when none is left open the newest opens
  const keys = days.map((d) => d.key).join(",");
  useEffect(() => {
    if (!keys) return;
    const live = keys.split(",");
    setOpen((o) => { const kept = [...o].filter((k) => live.includes(k)); return new Set(kept.length ? kept : [live[0]!]); });
  }, [keys]);

  const rv = ready ? recentVisit(s.khutak, now) : null;
  const prev = rv ? places.find((p) => p.id === rv.id && p.city === city) : undefined;
  const nk = prev ? nextKinds(prev.cat, new Date(now))[0] : undefined;
  const go = (href: string) => pushInApp(router, href);

  const toggle = (k: string) => setOpen((o) => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const pay = (it: KhutakItem, amount: number) => {
    setPaid(it.visit.id, it.visit.at, amount);
    setEditing(null);
    focusTo.current = vkey(it.visit);
    setSaid(`سجّلت ${riyal(amount)} في ${it.place.name}.`);
  };
  const remove = (it: KhutakItem) => {
    removeVisit(it.visit.id, it.visit.at);
    if (editing === vkey(it.visit)) setEditing(null);
    setRemoved({ v: it.visit, name: it.place.name });
    setSaid(`حذفت ${it.place.name} من خطاك.`);
    h1.current?.focus();
  };
  const undo = () => {
    if (!removed) return;
    const v = removed.v;
    update((x) => ({ ...x, khutak: [...x.khutak, v].sort((a, b) => a.at - b.at) }));
    focusTo.current = vkey(v);
    setOpen((o) => new Set([...o, dayKey(v.at)]));
    setSaid(`رجّعت ${removed.name}.`);
    setRemoved(null);
  };

  return (
    <section className="kh" aria-labelledby="khT" data-ready={ready || undefined}>
      <header className="kh-head">
        <h1 id="khT" ref={h1} tabIndex={-1}>خطاك في {cityMeta(city).name}</h1>
        {days.length > 0 && <p>{khutakLine(days)}</p>}
      </header>
      <p className="sr-only" aria-live="polite">{said}</p>

      {removed && (
        <AG className="kh-undo" still>
          <div><span>حذفت {removed.name}.</span><button type="button" className="lnk" onClick={undo}>تراجع</button></div>
        </AG>
      )}

      {prev && nk && (
        <AG className="jcard" still>
          <a href={"/journey?from=" + prev.id} onClick={(e) => { e.preventDefault(); go("/journey?from=" + prev.id); }}>
            <span className="jt"><b>وش بعده؟</b><span>{journeyCard(prev, nk)}</span></span>
            <Icon name="back" />
          </a>
        </AG>
      )}

      {ready && days.length === 0 && (
        <div className="kh-empty">
          <img src="/img/suhail-star.png" alt="" width={48} height={48} />
          <h2>لسا ما بدأت</h2>
          <p>أول ما تقول «دلّني» وتسجّل المكان، يبدأ خطاك. يبقى على جوالك وتقدر تمسحه متى ما بغيت.</p>
          <Link className="wb pri" href="/">دوّر على مكان</Link>
        </div>
      )}

      <ol className="days">
        {days.map((d) => {
          const isOpen = open.has(d.key);
          const cover = d.items.find((i) => i.place.img)?.place.img;
          return (
            <li key={d.key} className={"day" + (isOpen ? " open" : "")}>
              <h2>
                <button type="button" className="day-hero" aria-expanded={isOpen} aria-controls={"d-" + d.key} onClick={() => toggle(d.key)}>
                  {cover && <img src={cover.card} alt="" loading="lazy" decoding="async" />}
                  <span className="day-top"><span className="day-tag">{d.tag}</span><span className="day-chev" aria-hidden="true"><Icon name="chev" /></span></span>
                  <span className="day-word">{d.word}</span>
                </button>
              </h2>
              <div id={"d-" + d.key} className="day-list" hidden={!isOpen}>
                <ul>
                  {d.items.map((it) => {
                    const k = vkey(it.visit);
                    return (
                      <li key={k} className="kli">
                        <button type="button" className="kli-main" data-k={k} onClick={() => go("/place/" + it.place.id)}>
                          {it.place.img && <img src={it.place.img.card} alt="" width={56} height={56} loading="lazy" decoding="async" />}
                          <span className="txt">
                            <b>{it.place.name}</b>
                            <span className="muted">{it.time} · {CATS[it.place.cat].one}</span>
                            {it.visit.paid != null && <span className="paid">{riyal(it.visit.paid)} للشخص</span>}
                          </span>
                        </button>
                        <div className="kli-acts">
                          {it.visit.paid == null && editing !== k && <button type="button" className="wb" onClick={() => setEditing(k)}>سجّل المبلغ</button>}
                          <button type="button" className="kli-del" aria-label={"احذف " + it.place.name + " من خطاك"} onClick={() => remove(it)}><Icon name="trash" /></button>
                        </div>
                        {editing === k && <PaidPicker it={it} onPay={pay} onCancel={() => setEditing(null)} />}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>

      {onSummaryPress && days.length > 0 && (
        <button type="button" className="wb kh-sum" onClick={() => onSummaryPress(days)}>ختام الرحلة</button>
      )}
    </section>
  );
}

/** «كم دفعت تقريبًا؟»: three likely amounts from the place's range, or another number */
function PaidPicker({ it, onPay, onCancel }: { it: KhutakItem; onPay: (it: KhutakItem, n: number) => void; onCancel: () => void }) {
  const [other, setOther] = useState(false);
  const [val, setVal] = useState("");
  const [err, setErr] = useState(false);
  const box = useRef<HTMLFieldSetElement>(null);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { box.current?.querySelector("button")?.focus(); }, []);
  useEffect(() => { if (other) inp.current?.focus(); }, [other]);
  const id = "pp-" + it.visit.id + it.visit.at;
  const submit = () => {
    const n = Number(val.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).trim());
    if (!val.trim() || !Number.isFinite(n) || n < 0 || n > 100000) { setErr(true); inp.current?.focus(); return; }
    onPay(it, n);
  };
  return (
    <fieldset className="pp" ref={box}>
      <legend>كم دفعت تقريبًا للشخص في {it.place.name}؟</legend>
      {!other ? (
        <div className="went-b">
          {paidChoices(it.place.spend).map((n) => <button key={n} type="button" className="wb" onClick={() => onPay(it, n)}>{riyal(n)}</button>)}
          <button type="button" className="wb" onClick={() => setOther(true)}>مبلغ ثاني</button>
          <button type="button" className="lnk" onClick={onCancel}>بعدين</button>
        </div>
      ) : (
        <form className="pp-in" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <label htmlFor={id}>المبلغ بالريال</label>
          <input id={id} ref={inp} inputMode="numeric" autoComplete="off" enterKeyHint="done" placeholder="٧٥" value={val}
            aria-invalid={err || undefined} aria-describedby={err ? id + "-e" : undefined} onChange={(e) => { setVal(e.target.value); setErr(false); }} />
          <button className="wb pri">سجّل</button>
          {err && <p id={id + "-e"} className="pp-err" role="alert">اكتب رقم من ٠ إلى ١٠٠٠٠٠.</p>}
        </form>
      )}
      <p className="pp-note">المبلغ ينحفظ في خطاك على جوالك بس.</p>
    </fieldset>
  );
}
