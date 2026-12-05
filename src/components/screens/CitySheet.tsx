"use client";
/**
 * City sheet: «وين مشوارك؟» on the welcome, «اختر مدينة» in the app. Rows with the city photo. Arrows browse;
 * a tap (or Enter/Space) picks, and the sheet closes after the star lands (prototype: 200ms; instant with reduced motion).
 */
import { useEffect, useRef, useState } from "react";
import { OptionList, Sheet } from "@/components/ui";
import type { CityId } from "@/lib/data/types";
import { motion } from "@/lib/motion";
import { CITIES } from "@/lib/view/cities";

export function CitySheet({ open, onOpenChange, value, onPick, context }: {
  open: boolean; onOpenChange: (o: boolean) => void; value: CityId; onPick: (c: CityId) => void; context: "welcome" | "app";
}) {
  const [sel, setSel] = useState<CityId>(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => { if (open) setSel(value); }, [open, value]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const commit = (c: CityId) => {
    clearTimeout(timer.current);
    const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => onPick(c), reduce ? 0 : motion.dur.fast);
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={context === "welcome" ? "وين مشوارك؟" : "اختر مدينة"} closeButton>
      <div className="sheet-body">
        <OptionList label="المدن" tall value={sel}
          options={CITIES.map((c) => ({ value: c.id, label: c.name, img: c.img }))}
          onChange={(v) => setSel(v as CityId)} onCommit={(v) => commit(v as CityId)} />
        <p className="sheet-note">مدن أكثر قريباً.</p>
      </div>
    </Sheet>
  );
}
