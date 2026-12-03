import { describe, expect, it } from "vitest";
import { dataset } from "@/lib/data/places";
import { placeRow } from "@/lib/data/rows";

describe("import rows", () => {
  const rows = dataset().places.map(placeRow);
  it("68 unique ids", () => {
    expect(rows).toHaveLength(68);
    expect(new Set(rows.map((r) => r.id)).size).toBe(68);
  });
  it("stores no Google content beyond place_id", () => {
    const banned = ["rating", "user_rating_count", "opening_hours", "formatted_address", "google_name", "google_match_name"];
    for (const r of rows) for (const b of banned) expect(r).not.toHaveProperty(b);
  });
  it("never stores archived review observations", () => {
    expect(JSON.stringify(rows)).not.toContain("unverified_or_archived_observations");
  });
});
