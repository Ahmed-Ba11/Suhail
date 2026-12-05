/* Category list filter (prototype v25 «تصفية»): type · open now · budget. A place passes only on what we can back —
   unknown spend or unknown hours never count as «أقل من …» or «مفتوح الحين». */
import { factCells, typeOf, typeOpts } from "./facts";
import { AR } from "./format";
import type { LiveMap, LiveVM, PlaceVM } from "./types";

export type Filter = { type: string[]; budget: boolean; open: boolean };
export const NO_FILTER: Filter = Object.freeze({ type: [], budget: false, open: false }) as Filter;
/** «أقل من ١٠٠ ر.س للشخص» */
export const BUDGET_CAP = 100;

const cells = (d: PlaceVM, live: LiveVM | null | undefined, now: Date) => factCells(d, live, now);

export function passes(d: PlaceVM, live: LiveVM | null | undefined, now: Date, f: Filter): boolean {
  if (f.type.length && !typeOf(d).some((t) => f.type.includes(t))) return false;
  if (f.budget && !(d.spend && d.spend.low < BUDGET_CAP)) return false;
  if (f.open && !cells(d, live, now).some((c) => c.key === "hours" && c.state === "open")) return false;
  return true;
}

export function activeCount(f: Filter): number {
  return f.type.length + (f.budget ? 1 : 0) + (f.open ? 1 : 0);
}

/** Drop choices the list can no longer answer (city switched, live data changed): no badge without a chip to undo it. */
export function effective(f: Filter, a: { types: string[]; hasOpen: boolean; hasBudget: boolean }): Filter {
  return { type: f.type.filter((t) => a.types.includes(t)), budget: f.budget && a.hasBudget, open: f.open && a.hasOpen };
}

/** The filter button's name: «تصفية، خيار واحد مفعّل» … */
export function filterLabel(n: number): string {
  if (n <= 0) return "تصفية";
  if (n === 1) return "تصفية، خيار واحد مفعّل";
  if (n === 2) return "تصفية، خياران مفعّلان";
  return "تصفية، " + AR(n) + " خيارات مفعّلة";
}

/** Which groups the sheet offers: only those some place in the list can answer. */
export function filterAvail(items: PlaceVM[], live: LiveMap, now: Date): { types: string[]; hasOpen: boolean; hasBudget: boolean } {
  return {
    types: typeOpts(items),
    hasBudget: items.some((d) => d.spend != null),
    hasOpen: items.some((d) => cells(d, live[d.id], now).some((c) => c.key === "hours")),
  };
}
