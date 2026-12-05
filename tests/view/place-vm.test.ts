import { describe, expect, it } from "vitest";
import { dataset } from "@/lib/data/places";
import type { Place, SpendView } from "@/lib/data/types";
import { spendVM, toPlaceVM } from "@/lib/view/place-vm";

const sv = (s: Partial<SpendView> & { mode: SpendView["mode"] }) => s as SpendView;

describe("spendVM", () => {
  it("uncertain or variable → hidden", () => {
    expect(spendVM(sv({ mode: "uncertain" }))).toBeNull();
    expect(spendVM(sv({ mode: "variable" }))).toBeNull();
  });
  it("archived range/ticket → hidden (check before display)", () => {
    expect(spendVM(sv({ mode: "range", low: 80, high: 120, archived: true }))).toBeNull();
    expect(spendVM(sv({ mode: "ticket", fromSar: 50, archived: true }))).toBeNull();
  });
  it("range → estimate, ticket_official → exact", () => {
    expect(spendVM(sv({ mode: "range", low: 100, high: 140, archived: false }))).toEqual({ low: 100, high: 140, exact: false });
    expect(spendVM(sv({ mode: "ticket", fromSar: 50, archived: false, kind: "ticket_official" }))).toEqual({ low: 50, high: null, exact: true });
    expect(spendVM(sv({ mode: "ticket", fromSar: 50, archived: false, kind: "ticket_indicative" }))).toEqual({ low: 50, high: null, exact: false });
  });
});

describe("toPlaceVM over the real dataset", () => {
  const all = dataset().places.map(toPlaceVM);
  it("maps every place with a unique id, a name and a card image", () => {
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    for (const p of all) {
      expect(p.name.length).toBeGreaterThan(0);
      expect(p.img?.card).toMatch(/^\/places\/[^/]+\/.+\.webp$/);
    }
  });
  it("every photo carries its credit; a credit link is http(s) only", () => {
    for (const p of all) {
      expect(p.img?.credit?.length).toBeGreaterThan(0);
      if (p.img?.creditUrl) expect(p.img.creditUrl).toMatch(/^https?:\/\//);
    }
  });
  it("«دلّني» opens Google directions from the place_id, else our own real link, else nothing", () => {
    const raw = dataset().places[0]!;
    expect(toPlaceVM({ ...raw, googlePlaceId: "ChIJ1" }).nav).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=.+&destination_place_id=ChIJ1&travelmode=driving$/);
    expect(toPlaceVM({ ...raw, googlePlaceId: null, navigationUrl: "javascript:alert(1)" }).nav).toBeNull();
    expect(toPlaceVM({ ...raw, googlePlaceId: null, navigationUrl: "https://maps.example.com/x" }).nav).toBeNull();
    for (const p of all) if (p.nav) expect(p.nav).toMatch(/^https:\/\//);
  });
  it("carries no Google details (only place_id)", () => {
    const keys = Object.keys(all[0]!);
    expect(keys).not.toContain("rating");
    expect(keys).not.toContain("location");
  });
  it("hood is the first part of the branch address", () => {
    const p = dataset().places.find((x) => x.branchAddressAr?.includes("،")) as Place;
    expect(toPlaceVM(p).hood).toBe(p.branchAddressAr!.split("،")[0]!.trim());
  });
});
