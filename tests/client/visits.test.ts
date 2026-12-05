// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { clearAll, getState } from "@/lib/client/store";
import { hasVisit, recordVisit } from "@/lib/client/visits";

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
