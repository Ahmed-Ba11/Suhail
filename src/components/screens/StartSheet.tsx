"use client";
/**
 * «وين أنت؟» (§5.3): where the trip starts, inside the explored city only. «موقعي الحين» asks the system from the
 * tap itself; a neighbourhood is the visitor's own pick (memory only, never stored). Each failure says what really
 * happened and how to fix it; nothing pretends to know a neighbourhood name the visitor did not give.
 */
import { Button } from "glisse";
import { useEffect, useId, useMemo, useState } from "react";
import { Icon, OptionList, Sheet } from "@/components/ui";
import { needsStartPick, requestLocation, setStartHood, useLocation, type LocStatus } from "@/lib/client/location";
import { filterHoods, hoodsOf } from "@/lib/view/start";
import type { LiveMap, PlaceVM } from "@/lib/view/types";

export const FAIL_COPY: Partial<Record<LocStatus, string>> = {
  denied: "ما وصلني إذن الموقع. تقدر تفعّله من إعدادات Safari، أو اختر حيّك",
  timeout: "ما قدرت أحدد موقعك في الوقت. جرّب مرة ثانية أو اختر حيّك",
  unavailable: "جوالك ما حدد موقعك. تأكد إن خدمات الموقع شغالة، أو اختر حيّك",
  insecure: "المتصفح ما يسمح بالموقع على هذا الرابط. اختر حيّك",
  unsupported: "متصفحك ما يدعم تحديد الموقع. اختر حيّك",
};

export function StartSheet({ open, onOpenChange, cityName, pool, live }: {
  open: boolean; onOpenChange: (o: boolean) => void; cityName: string; pool: PlaceVM[]; live: LiveMap;
}) {
  const loc = useLocation();
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const searchId = useId();
  const hoods = useMemo(() => hoodsOf(pool, live), [pool, live]);
  const shown = filterHoods(hoods, q);
  useEffect(() => {
    if (!open) return;
    setQ("");
    setMsg(needsStartPick(loc.status) ? FAIL_COPY[loc.status] ?? null : null);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const useMine = () => {
    // called straight from the tap: Safari shows its own prompt when it still can
    void requestLocation().then((r) => {
      if (r.status === "granted") { onOpenChange(false); return; }
      setMsg(FAIL_COPY[r.status] ?? null);
    });
  };
  const pick = (name: string) => {
    const h = hoods.find((x) => x.name === name);
    if (!h) return;
    setStartHood(h.name, h.origin);
    onOpenChange(false);
  };
  const asking = loc.status === "asking";

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="وين أنت؟" closeButton>
      <div className="sheet-body start">
        <Button variant={loc.source === "gps" ? "filled" : undefined} onClick={useMine} disabled={asking} aria-describedby={msg ? searchId + "-m" : undefined}>
          <Icon name="nav" />{asking ? "أحدد موقعك…" : "موقعي الحين"}
        </Button>
        <p className="sheet-note start-msg" id={searchId + "-m"} role="status">{msg ?? ""}</p>
        <label className="start-q" htmlFor={searchId}>
          <span className="sr-only">ابحث عن حي في {cityName}</span>
          <input id={searchId} type="search" enterKeyHint="search" autoComplete="off" value={q}
            placeholder={"ابحث عن حي في " + cityName} onChange={(e) => setQ(e.target.value)} />
        </label>
        {shown.length ? (
          <div className="start-list">
            <OptionList label={"أحياء " + cityName} value={loc.source === "hood" ? loc.label : null}
              options={shown.map((h) => ({ value: h.name, label: h.name }))}
              onChange={() => {}} onCommit={pick} />
          </div>
        ) : (
          <p className="sheet-note">{hoods.length ? "ما لقيت حي بهالاسم في " + cityName : "ما عندنا أحياء " + cityName + " بعد"}</p>
        )}
      </div>
    </Sheet>
  );
}
