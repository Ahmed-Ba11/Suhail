import type { CityId } from "@/lib/data/types";

/** The three cities, as the welcome and the city sheet show them (approved welcome v2, src-v24). */
export type CityMeta = {
  id: CityId;
  name: string;
  /** welcome photo (1080w webp), its description, focal point, and the tone (r,g,b) its fades are mixed from */
  img: string;
  alt: string;
  pos: string;
  tone: string;
  /** top fade strength and end, for photos with a bright sky */
  sky?: number;
  skyEnd?: string;
  /** home hero (approved hero A, blur l): photo base path (-480/-900 .avif/.webp), focal point, and the greeting with its kashida */
  hero: string;
  heroPos: string;
  g2: string;
};

export const CITIES: readonly CityMeta[] = [
  { id: "riyadh", name: "الرياض", img: "/img/welcome-riyadh.webp", alt: "زقاق طيني في الدرعية بالرياض", pos: "center 50%", tone: "50,35,21", hero: "/hero/riyadh", heroPos: "86% 50%", g2: "نوّرت الريـاض" },
  { id: "jeddah", name: "جدة", img: "/img/welcome-jeddah.webp", alt: "رواشين البلد في جدة", pos: "center 42%", tone: "48,35,26", sky: 0.42, skyEnd: "38%", hero: "/hero/jeddah", heroPos: "50% 55%", g2: "نوّرت جـدة" },
  { id: "makkah", name: "مكة", img: "/img/welcome-makkah.webp", alt: "جبل النور في مكة", pos: "center 52%", tone: "46,36,25", hero: "/hero/makkah", heroPos: "50% 60%", g2: "نوّرت مكـة" },
];

export const cityMeta = (id: CityId | null | undefined): CityMeta => CITIES.find((c) => c.id === id) ?? CITIES[0]!;

/** hero photo sources: /hero/{city}-{480,900}.{avif,webp} (scripts/hero-images.mjs); the hero is full width up to the 900 file */
export const HERO_SIZES = "(min-width: 480px) 900px, 100vw";
export const heroSet = (base: string, ext: "avif" | "webp") => `${base}-480.${ext} 480w, ${base}-900.${ext} 900w`;
