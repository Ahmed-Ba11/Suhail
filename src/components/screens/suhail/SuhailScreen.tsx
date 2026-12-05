"use client";
/**
 * Suhail (prototype v24 agent, flows §11): a conversation. Greeting and starters by the hour; each answer is a short
 * line with small place cards that open the place page; when Suhail is busy or offline the answer comes from our own
 * places and says so. The conversation lives in memory only (privacy): leaving the screen ends it.
 */
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AG, Chip, Icon, IconButton, PlaceCard } from "@/components/ui";
import { useLive } from "@/lib/client/live";
import { goBack, pushInApp } from "@/lib/client/nav";
import { useHydrated, useStore } from "@/lib/client/store";
import { askSuhail } from "@/lib/client/suhail-client";
import { cityMeta } from "@/lib/view/cities";
import { norm } from "@/lib/view/format";
import { greeting, timeIdeas, turnFrom, type Turn } from "@/lib/view/suhail-chat";
import type { PlaceVM } from "@/lib/view/types";
import "@/components/blocks/suhail/suhail.css";

const MAX_Q = 280;
type Msg = { id: number; q: string; a: Turn | null };

export function SuhailScreen({ places }: { places: PlaceVM[] }) {
  const s = useStore();
  const ready = useHydrated();
  const router = useRouter();
  const cityId = s.city ?? "riyadh";
  const c = cityMeta(cityId);
  const live = useLive(ready ? s.city : null);
  const pool = useMemo(() => places.filter((d) => d.city === cityId), [places, cityId]);
  const [now] = useState(() => new Date());
  const [q, setQ] = useState("");
  const [log, setLog] = useState<Msg[]>([]);
  const seq = useRef(0);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const busy = log.some((m) => !m.a);
  const scroller = useRef<HTMLDivElement>(null);
  // the answer is built from what is current when it arrives (live data may land during the wait)
  const latest = useRef({ pool, live, city: c.name });
  latest.current = { pool, live, city: c.name };

  useEffect(() => { if (ready && !s.city) router.replace("/"); }, [ready, s.city]); // eslint-disable-line react-hooks/exhaustive-deps
  // follow the talk only when the reader is already at its end (never yank someone reading an earlier answer)
  const atEnd = useRef(true);
  useEffect(() => {
    if (!atEnd.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    end.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [log]);
  const onScroll = () => { const el = scroller.current; if (el) atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; };

  // iOS keeps 100dvh under the keyboard: lift the input by what the visual viewport loses
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const set = () => document.documentElement.style.setProperty("--kb", Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px");
    set();
    vv.addEventListener("resize", set);
    vv.addEventListener("scroll", set);
    return () => { vv.removeEventListener("resize", set); vv.removeEventListener("scroll", set); document.documentElement.style.removeProperty("--kb"); };
  }, []);

  async function send(raw: string) {
    const t = norm(raw).slice(0, MAX_Q);
    // focus stays in the input (a tapped starter disappears with the intro)
    input.current?.focus({ preventScroll: true });
    if (!t || busy) return; // one question at a time: a second one waits, it never erases the first
    setQ("");
    atEnd.current = true;
    const id = ++seq.current;
    setLog((l) => [...l, { id, q: t, a: null }]);
    // the talk is not written anywhere: memory only (privacy promise)
    const a = await askSuhail(t, { city: cityId, visitor: s.who ? s.who === "visitor" : null });
    const turn: Turn = a.kind === "stale"
      ? { text: "", items: [], note: "تركت هذا وجاوبتك على الأحدث." }
      : turnFrom(a, t, latest.current.pool, latest.current.live, latest.current.city);
    setLog((l) => l.map((m) => (m.id === id ? { ...m, a: turn } : m)));
  }

  const status = busy ? "أدوّر لك…" : log.length ? "جاوبتك، تبي شي ثاني؟" : "جاهز يساعدك";

  return (
    <section className="suh" aria-labelledby="suhT" data-ready={ready || undefined}>
      <AG kind="surface" className="sh-head">
        <div>
          <IconButton label="رجوع" icon="back" onClick={() => goBack(router, "/")} />
          <span className={"sh-orb" + (busy ? " think" : "")} aria-hidden="true"><img src="/img/suhail-star.png" alt="" width={34} height={34} /></span>
          <span className="sh-id"><b>سهيل</b><span role="status" aria-live="polite">{status}</span></span>
        </div>
      </AG>

      <div className="sh-scroll" ref={scroller} onScroll={onScroll}>
        <div className={"sh-intro" + (log.length ? " talk" : "")}>
          <span className="sh-star" aria-hidden="true"><img src="/img/suhail-star.png" alt="" width={76} height={76} /></span>
          {/* the hour is the phone's: greeting and starters only once on the client (the server clock is UTC) */}
          <h1 id="suhT">{ready ? greeting(now) + "، " : ""}وش في بالك؟</h1>
          <p>أدلّك على الأنسب لك في {c.name}، وأقول لك مصدري.</p>
          {ready && log.length === 0 && (
            <div className="sh-ideas" role="group" aria-label="اقتراحات لهالوقت">
              {timeIdeas(now, c.name).map((t) => <Chip key={t} onClick={() => void send(t)}>{t}</Chip>)}
            </div>
          )}
        </div>

        <ol className="sh-log" aria-label="المحادثة" aria-live="polite" aria-relevant="additions text">
          {log.map((m) => (
            <li key={m.id}>
              <p className="me">{m.q}</p>
              {m.a ? (
                <div className="su">
                  <img src="/img/suhail-star-clean.webp" alt="" width={22} height={22} />
                  <div>
                    {m.a.text && <p>{m.a.text}</p>}
                    {m.a.note && <p className="note">{m.a.note}</p>}
                  </div>
                </div>
              ) : (
                <p className="su wait"><img src="/img/suhail-star-clean.webp" alt="" width={22} height={22} />أدوّر لك في دليل {c.name}…</p>
              )}
              {m.a && m.a.items.length > 0 && (
                <div className="hrail sh-cards">
                  {m.a.items.map((d) => (
                    <PlaceCard key={d.id} size="compact" d={d} live={live[d.id]} now={now} backdrop={false} onOpen={(id) => pushInApp(router, "/place/" + id)} />
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
        <div ref={end} className="sh-end" />
      </div>

      <AG kind="surface" className="sh-in">
        <form onSubmit={(e) => { e.preventDefault(); void send(q); }}>
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} maxLength={MAX_Q} enterKeyHint="send" autoComplete="off"
            aria-label="اكتب طلبك" placeholder="اسأل سهيل عن أي مكان…" />
          <button className="sbtn" aria-label="أرسل" aria-disabled={busy || undefined} data-off={q.trim() && !busy ? undefined : ""}><Icon name="arrow" /></button>
        </form>
      </AG>
    </section>
  );
}
