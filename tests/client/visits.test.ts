// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { clearAll, getState } from "@/lib/client/store";
import { hasVisit, recordVisit, removeVisit, setPaid } from "@/lib/client/visits";

beforeEach(async () => { await clearAll(); localStorage.clear(); });

describe("recordVisit: only what the user chose to record (privacy: خطاك)", () => {
  it("adds the place with its time, no position", () => {
    recordVisit("a", 1000);
    expect(getState().khutak).toEqual([{ id: "a", at: 1000 }]);
    expect(JSON.stringify(getState())).not.toMatch(/lat|lng/);
  });
  it("the same place twice in one outing (six hours) is one visit", () => {
    recordVisit("a", 1000);
    recordVisit("a", 1000 + 3600e3);
    expect(getState().khutak).toHaveLength(1);
    recordVisit("a", 1000 + 7 * 3600e3);
    expect(getState().khutak).toHaveLength(2);
  });
  it("hasVisit tells whether this outing already holds it", () => {
    recordVisit("a", 1000);
    expect(hasVisit("a", 1000 + 60e3)).toBe(true);
    expect(hasVisit("b", 1000)).toBe(false);
  });
});

describe("خطاك: what you paid and deleting a visit (privacy: you can erase it any time)", () => {
  it("setPaid keeps a whole amount on that visit only", () => {
    recordVisit("a", 1000); recordVisit("b", 2000);
    setPaid("a", 1000, 45.4);
    expect(getState().khutak).toEqual([{ id: "a", at: 1000, paid: 45 }, { id: "b", at: 2000 }]);
  });
  it("an amount outside 0–100000 is not kept", () => {
    recordVisit("a", 1000);
    setPaid("a", 1000, -5); setPaid("a", 1000, 1e9);
    expect(getState().khutak[0]!.paid).toBeUndefined();
  });
  it("removeVisit erases that visit", () => {
    recordVisit("a", 1000); recordVisit("b", 2000);
    removeVisit("a", 1000);
    expect(getState().khutak).toEqual([{ id: "b", at: 2000 }]);
  });
});
