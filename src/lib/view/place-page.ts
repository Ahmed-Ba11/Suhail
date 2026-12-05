/* Place page helpers (prototype v25 PlacePage / askAbout). */
import { sortItems } from "./facts";
import { norm } from "./format";
import type { LiveMap, PlaceVM } from "./types";

/** «أماكن تشبهه»: same city and kind, nearest first when arrival times are known, at most four. */
export function similarTo(d: PlaceVM, pool: PlaceVM[], live: LiveMap): PlaceVM[] {
  const same = pool.filter((x) => x.id !== d.id && x.city === d.city && x.cat === d.cat);
  return sortItems(same, live, "near").slice(0, 4);
}

/** A question about this place becomes a Suhail request: a chip + the name, or typed text that names the place. */
export function askQuery(d: PlaceVM, text: string, chip: boolean): string {
  const t = norm(text);
  return chip ? t + " " + d.name : "عن " + d.name + ": " + t;
}
