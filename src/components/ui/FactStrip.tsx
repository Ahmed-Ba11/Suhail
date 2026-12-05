import { factCells } from "@/lib/view/facts";
import type { LiveVM, PlaceVM } from "@/lib/view/types";

/** The 3 decision facts, same order everywhere: arrival · spend · hours. Only what we can back; nothing → no strip. */
export function FactStrip({ d, live, now }: { d: PlaceVM; live?: LiveVM | null; now: Date }) {
  const c = factCells(d, live, now);
  if (!c.length) return null;
  return (
    <div className="info">
      {c.map((f) => (
        <span key={f.key}>
          <b className={f.key === "hours" && f.state ? "st " + f.state : undefined}>
            {f.value}{f.key === "spend" && <> <span className="cur">ر.س</span></>}
          </b>
          {f.label && <small>{f.label}</small>}
        </span>
      ))}
    </div>
  );
}
