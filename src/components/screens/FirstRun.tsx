"use client";
/**
 * Home's first-run guard: no city yet → the welcome. After the welcome, the location notice once; if the location
 * is then allowed, the visitor question once. Refusing anything keeps the chosen city working.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "@/components/ui";
import { needsStartPick, requestLocation } from "@/lib/client/location";
import { getState, update, useHydrated, useStore } from "@/lib/client/store";
import { cityMeta } from "@/lib/view/cities";
import { motion, prefersReducedMotion } from "@/lib/motion";
import { LocationNotice } from "./LocationNotice";
import { VisitorDialog } from "./VisitorDialog";

export function FirstRun({ onNeedStart }: { onNeedStart: () => void }) {
  const s = useStore();
  const ready = useHydrated();
  const router = useRouter();
  const [notice, setNotice] = useState(false);
  const [who, setWho] = useState(false);
  const city = cityMeta(s.city).name;

  useEffect(() => {
    if (!ready) return;
    if (!s.city) { router.replace("/welcome"); return; }
    if (s.seen.locNotice) return;
    let off = false;
    // after the home has landed, never on top of the welcome's hand-off
    const t = window.setTimeout(async () => {
      // already allowed (an earlier visit, a browser setting): no need to ask, go straight to the visitor question
      const granted = await navigator.permissions?.query({ name: "geolocation" }).then((p) => p.state === "granted", () => false);
      if (off) return;
      if (granted) done(true);
      else setNotice(true);
    }, prefersReducedMotion() ? 0 : motion.dur.panel);
    return () => { off = true; window.clearTimeout(t); };
  }, [ready, s.city, s.seen.locNotice, router]); // eslint-disable-line react-hooks/exhaustive-deps

  const later = "تمام، أدلّك في " + city + ". أوقات الوصول تظهر لما تسمح بالموقع";
  const done = (allowed: boolean) => {
    if (getState().seen.locNotice) return; // one answer only (a programmatic close must not count as «مو الحين»)
    setNotice(false);
    update((x) => ({ ...x, seen: { ...x.seen, locNotice: true } }));
    if (!allowed) { toast(later); return; }
    void requestLocation().then((l) => {
      // §5.2/§5.3: a real failure opens «وين أنت؟» with what happened; never a fake success
      if (l.status !== "granted") { if (needsStartPick(l.status)) onNeedStart(); else toast(later); return; }
      const now = getState();
      if (!now.who && !now.seen.who) setWho(true);
    });
  };

  const answer = (w: "visitor" | "local" | null) => {
    if (getState().seen.who) return;
    setWho(false);
    update((x) => ({ ...x, who: w ?? x.who, seen: { ...x.seen, who: true } }));
    if (w === "visitor") toast("أبشر، أبدأ لك بأشهر أماكن " + city);
    if (w === "local") toast("أبشر، أقترح لك الجديد قبل المشهور");
  };

  return (
    <>
      <LocationNotice open={notice} onAllow={() => done(true)} onLater={() => done(false)} />
      <VisitorDialog open={who} city={city} onAnswer={answer} />
    </>
  );
}

