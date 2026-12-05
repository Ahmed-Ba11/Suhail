"use client";
/** /welcome: first run. The city is saved only on «استكشف», then the home opens (and asks about location once). */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { WelcomeFlow } from "@/components/blocks/welcome/WelcomeFlow";
import { update, useStore } from "@/lib/client/store";
import type { CityId } from "@/lib/data/types";
import { CitySheet } from "./CitySheet";

export function Welcome() {
  const stored = useStore().city;
  const router = useRouter();
  const [city, setCity] = useState<CityId>(stored ?? "riyadh");
  const [sheet, setSheet] = useState(false);
  useEffect(() => { if (stored) setCity(stored); }, [stored]);
  useEffect(() => { router.prefetch("/"); }, [router]);

  const explore = () => {
    update((s) => ({ ...s, city, seen: { ...s.seen, welcome: true } }));
    router.replace("/");
  };

  return (
    <>
      <WelcomeFlow city={city} onOpenCity={() => setSheet(true)} onExplore={explore} />
      <CitySheet open={sheet} onOpenChange={setSheet} value={city} context="welcome"
        onPick={(c) => { setCity(c); setSheet(false); }} />
    </>
  );
}
