import raw from "../../../data/places/suhail-places.json";
import { RawDataset } from "./raw-schema";
import { toPlace } from "./transform";
import type { CityId, Place, Similarity } from "./types";

let cache: { places: Place[]; byId: Map<string, Place>; similar: Similarity[] } | null = null;

/** Parsed, validated dataset (server-side). Throws at boot if the file breaks the schema. */
export function dataset() {
  if (cache) return cache;
  const d = RawDataset.parse(raw);
  const places = d.places.map(toPlace);
  cache = {
    places,
    byId: new Map(places.map((p) => [p.id, p])),
    similar: d.similarity_candidates.map((x) => ({
      a: x.place_a_id,
      b: x.place_b_id,
      noteAr: x.note_ar,
      approved: x.status === "approved",
    })),
  };
  return cache;
}

export const placesInCity = (city: CityId) => dataset().places.filter((p) => p.city === city);
export const getPlace = (id: string) => dataset().byId.get(id) ?? null;
