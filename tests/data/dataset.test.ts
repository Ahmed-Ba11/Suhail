import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import raw from "../../data/places/suhail-places.json";
import { RawDataset } from "@/lib/data/raw-schema";
import { dataset } from "@/lib/data/places";

const root = join(__dirname, "..", "..");

describe("suhail-places.json", () => {
  const d = RawDataset.parse(raw);

  it("has 68 records with unique ids and unique Google place_ids for non-event places", () => {
    expect(d.places).toHaveLength(68);
    expect(new Set(d.places.map((p) => p.id)).size).toBe(68);
    // Events may share their venue's place_id (e.g. an exhibition at Hayy Jameel); other places may not.
    const gids = d.places.filter((p) => p.category !== "event").map((p) => p.google_place_id).filter(Boolean);
    expect(new Set(gids).size).toBe(gids.length);
  });

  it("every selected photo has both files on disk", () => {
    const missing = d.places.flatMap((p) =>
      p.photos_selected.flatMap((ph) => [ph.card, ph.full]).filter((f) => !existsSync(join(root, f))),
    );
    expect(missing).toEqual([]);
  });

  it("every place has a cover photo", () => {
    expect(d.places.filter((p) => !p.photos_selected.some((ph) => ph.role === "cover")).map((p) => p.id)).toEqual([]);
  });

  it("every referenced source id exists in the place's sources", () => {
    const broken: string[] = [];
    for (const p of d.places) {
      const ids = new Set(p.sources.map((s) => s.id));
      const refs = [
        ...p.spend_estimate.source_ids,
        ...p.qa_ready_v2.flatMap((q) => q.source_ids),
        ...p.audience_fit_details.flatMap((a) => a.source_ids),
        ...p.review_summary.positive_evidence.flatMap((e) => e.source_ids),
        ...p.review_summary.negative_evidence.flatMap((e) => e.source_ids),
      ];
      for (const r of refs) if (!ids.has(r)) broken.push(`${p.id}:${r}`);
    }
    expect(broken).toEqual([]);
  });

  it("similarity candidates point to existing places", () => {
    const ids = new Set(d.places.map((p) => p.id));
    for (const s of d.similarity_candidates) {
      expect(ids.has(s.place_a_id)).toBe(true);
      expect(ids.has(s.place_b_id)).toBe(true);
    }
  });

  it("Diriyah keeps its actual city while grouped under Riyadh", () => {
    const dir = dataset().places.filter((p) => p.actualCityAr === "الدرعية");
    expect(dir.length).toBeGreaterThan(0);
    expect(dir.every((p) => p.city === "riyadh")).toBe(true);
  });
});
