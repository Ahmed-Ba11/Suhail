"use client";
/**
 * Map (prototype v24 map, flows §2): Google's map with price pins, kind chips (multi-select), the ask bar to Suhail,
 * and a rail of compact cards kept in step with the pins: a pin brings its card, a card scrolled into place lights its pin.
 * Positions are Google's, live, held in memory only. With no map (no key, offline) the rail still works.
 */
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AG, Chip, EmptyState, Icon, PlaceCard } from "@/components/ui";
import { loadMaps, MAP_ID, type GMap, type GMaps, type GMarker } from "@/lib/client/gmaps";
import { useLive } from "@/lib/client/live";
import { pushInApp } from "@/lib/client/nav";
import { useHydrated, useStore } from "@/lib/client/store";
import type { Category } from "@/lib/data/types";
import { CATS } from "@/lib/view/cats";
import { cityMeta } from "@/lib/view/cities";
import { placesCount } from "@/lib/view/format";
import { CITY_CENTER, mapList, pinLabel, toggleCat } from "@/lib/view/map";
import type { PlaceVM } from "@/lib/view/types";
import "@/components/blocks/map/map.css";

const KINDS: Category[] = ["cafe", "restaurant", "event", "tourism"];
const MAX_Q = 280;

export function MapScreen({ places }: { places: PlaceVM[] }) {
  const s = useStore();
  const ready = useHydrated();
  const router = useRouter();
  const cityId = s.city ?? "riyadh";
  const c = cityMeta(cityId);
  const live = useLive(ready ? s.city : null);
  const [now] = useState(() => new Date());
  const [cats, setCats] = useState<Category[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [api, setApi] = useState<GMaps | null | "wait">("wait");
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<GMap | null>(null);
  const pins = useRef(new Map<string, GMarker>());
  const rail = useRef<HTMLDivElement>(null);
  /** a pin tap scrolls the rail; that scroll must not re-select while it settles */
  const quiet = useRef(0);

  const items = useMemo(() => mapList(places, cityId, cats, live), [places, cityId, cats, live]);
  const located = items.filter((d) => live[d.id]?.loc);

  useEffect(() => { if (ready && !s.city) router.replace("/"); }, [ready, s.city]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { let on = true; loadMaps().then((m) => on && setApi(m)); return () => { on = false; }; }, []);

  // the map itself, once per city
  useEffect(() => {
    if (!api || api === "wait" || !box.current || !ready) return;
    map.current = new api.Map(box.current, {
      center: CITY_CENTER[cityId], zoom: 12, mapId: MAP_ID, disableDefaultUI: true, clickableIcons: false, gestureHandling: "greedy",
    });
    const pm = pins.current;
    return () => { pm.forEach((m) => { m.map = null; }); pm.clear(); map.current = null; };
  }, [api, cityId, ready]);

  // pins follow the list; the view fits them when the set changes
  const ids = located.map((d) => d.id).join(",");
  useEffect(() => {
    const m = map.current;
    if (!m || !api || api === "wait") return;
    const keep = new Set(located.map((d) => d.id));
    pins.current.forEach((mk, id) => { if (!keep.has(id)) { mk.map = null; pins.current.delete(id); } });
    const b = new api.LatLngBounds();
    for (const d of located) {
      const pos = live[d.id]!.loc!;
      b.extend(pos);
      if (pins.current.has(d.id)) continue;
      const el = document.createElement("div");
      el.className = "pin";
      el.textContent = pinLabel(d);
      const mk = new api.AdvancedMarkerElement({ map: m, position: pos, content: el, title: d.name });
      mk.addListener("click", () => pick(d.id, true));
      pins.current.set(d.id, mk);
    }
    if (located.length > 1) m.fitBounds(b, 72);
    else if (located.length === 1) { m.setCenter(live[located[0]!.id]!.loc!); m.setZoom(15); }
  }, [ids, api]); // eslint-disable-line react-hooks/exhaustive-deps

  // the selected pin stands out
  useEffect(() => {
    pins.current.forEach((mk, id) => { mk.content.classList.toggle("on", id === sel); mk.zIndex = id === sel ? 10 : 1; });
    const p = sel ? live[sel]?.loc : null;
    if (p) map.current?.panTo(p);
  }, [sel, ids]); // eslint-disable-line react-hooks/exhaustive-deps

  function pick(id: string, fromPin: boolean) {
    setSel(id);
    if (!fromPin) return;
    quiet.current = Date.now() + 700;
    const card = rail.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`);
    card?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", inline: "center", block: "nearest" });
  }

  // a card settled in the rail's middle lights its pin
  useEffect(() => {
    const r = rail.current;
    if (!r) return;
    const io = new IntersectionObserver((es) => {
      if (Date.now() < quiet.current) return;
      const hit = es.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      const id = (hit?.target as HTMLElement | undefined)?.dataset.id;
      if (id) setSel(id);
    }, { root: r, threshold: [0.75] });
    r.querySelectorAll("[data-id]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    const t = q.trim().slice(0, MAX_Q);
    if (t) pushInApp(router, "/?q=" + encodeURIComponent(t));
  };
  const fromGoogle = items.some((d) => live[d.id]?.rating != null || live[d.id]?.openNow != null);

  return (
    <section className="mapv" aria-labelledby="mapT">
      <h1 id="mapT" className="sr-only">خريطة {c.name}</h1>
      <div className="mapc" ref={box} role="region" aria-label={"خريطة Google لـ" + c.name}>
        {api === null && (
          <p className="nomap">الخريطة ما تحمّلت الحين. الأماكن تحت تشتغل عادي.</p>
        )}
      </div>

      <div className="mtopbar">
        <AG kind="surface" className="mask">
          <form onSubmit={ask} role="search">
            <img src="/img/suhail-star-clean.webp" alt="" width={22} height={22} />
            <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={MAX_Q} enterKeyHint="search" autoComplete="off"
              aria-label="اوصف لي المكان اللي تبيه" placeholder="اوصف لي المكان اللي تبيه" />
            {q.trim() && <button className="send" aria-label="اسأل سهيل"><Icon name="up" /></button>}
          </form>
        </AG>
        <div className="rail mchips" role="group" aria-label="نوع المكان">
          {KINDS.map((k) => <Chip key={k} on={cats.includes(k)} onClick={() => { setCats((x) => toggleCat(x, k)); setSel(null); }}>{CATS[k].t}</Chip>)}
        </div>
      </div>

      <div className="mbottom">
        <div className="mmeta">
          <span className="mcount" role="status">{ready ? placesCount(items.length) : ""}</span>
          {fromGoogle && <span className="src">التقييم والدوام من خرائط Google</span>}
        </div>
        {ready && items.length === 0 ? (
          <div className="mempty">
            <EmptyState title={"ما فيه أماكن من هالنوع في " + c.name} body="جرّب نوع ثاني، أو اعرض الكل.">
              <Chip onClick={() => setCats([])}>اعرض الكل</Chip>
            </EmptyState>
          </div>
        ) : (
          <div className="hrail mrail" ref={rail}>
            {items.map((d) => (
              <div key={d.id} data-id={d.id} className={"mslot" + (d.id === sel ? " on" : "")}>
                <PlaceCard size="compact" d={d} live={live[d.id]} now={now} backdrop={false} onOpen={(id) => pushInApp(router, "/place/" + id)} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
