"use client";
/** City sheet: «وين مشوارك؟» on the welcome, «اختر مدينة» in the app. Rows with the city photo; choosing closes it. */
import { OptionList, Sheet } from "@/components/ui";
import type { CityId } from "@/lib/data/types";
import { CITIES } from "@/lib/view/cities";

export function CitySheet({ open, onOpenChange, value, onPick, context }: {
  open: boolean; onOpenChange: (o: boolean) => void; value: CityId; onPick: (c: CityId) => void; context: "welcome" | "app";
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={context === "welcome" ? "وين مشوارك؟" : "اختر مدينة"} closeButton>
      <div className="sheet-body">
        <OptionList label="المدن" tall value={value}
          options={CITIES.map((c) => ({ value: c.id, label: c.name, img: c.img }))}
          onChange={(v) => onPick(v as CityId)} />
        <p className="sheet-note">مدن أكثر قريباً.</p>
      </div>
    </Sheet>
  );
}
