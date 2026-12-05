"use client";
/**
 * Home's first-run guard: no city yet → the welcome. After the welcome, the location notice once; if the location
 * is then allowed, the visitor question once. Refusing anything keeps the chosen city working.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "@/components/ui";
import { requestLocation } from "@/lib/client/location";
import { getState, update, useHydrated, useStore } from "@/lib/client/store";
import { cityMeta } from "@/lib/view/cities";
import { motion, prefersReducedMotion } from "@/lib/motion";
import { LocationNotice } from "./LocationNotice";
import { VisitorDialog } from "./VisitorDialog";

export function FirstRun() {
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
    // after the home has landed, never on top of the welcome's hand-off
    const t = window.setTimeout(() => setNotice(true), prefersReducedMotion() ? 0 : motion.dur.panel);
    return () => window.clearTimeout(t);
  }, [ready, s.city, s.seen.locNotice, router]);

  const done = (allowed: boolean) => {
    if (getState().seen.locNotice) return; // one answer only (a programmatic close must not count as «مو الحين»)
    setNotice(false);
    update((x) => ({ ...x, seen: { ...x.seen, locNotice: true } }));
    if (!allowed) { toast("تكمل على " + city + " بلا أوقات وصول"); return; }
    void requestLocation().then((l) => {
      if (l.status !== "granted") { toast("تكمل على " + city + " بلا أوقات وصول"); return; }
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

