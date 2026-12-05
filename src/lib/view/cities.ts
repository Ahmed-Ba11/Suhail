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
};

export const CITIES: readonly CityMeta[] = [
  { id: "riyadh", name: "الرياض", img: "/img/welcome-riyadh.webp", alt: "زقاق طيني في الدرعية بالرياض", pos: "center 50%", tone: "50,35,21" },
  { id: "jeddah", name: "جدة", img: "/img/welcome-jeddah.webp", alt: "رواشين البلد في جدة", pos: "center 42%", tone: "48,35,26", sky: 0.42, skyEnd: "38%" },
  { id: "makkah", name: "مكة", img: "/img/welcome-makkah.webp", alt: "جبل النور في مكة", pos: "center 52%", tone: "46,36,25" },
];

export const cityMeta = (id: CityId | null | undefined): CityMeta => CITIES.find((c) => c.id === id) ?? CITIES[0]!;
