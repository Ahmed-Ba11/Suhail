// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { backupText, restoreBackup } from "@/lib/client/backup";
import { clearAll, getState, update } from "@/lib/client/store";

beforeEach(async () => { await clearAll(); localStorage.clear(); });

describe("«احفظ نسخة من خطاك»: a file you carry to a new phone", () => {
  it("holds خطاك and saved places only, never the city, a position or searches", () => {
    update((s) => ({ ...s, city: "riyadh", saved: ["x"], khutak: [{ id: "a", at: 1, paid: 40 }], recent: ["قهوة"] }));
    const b = JSON.parse(backupText(5));
    expect(b).toEqual({ app: "suhail", v: 1, savedAt: 5, saved: ["x"], khutak: [{ id: "a", at: 1, paid: 40 }] });
  });
});

describe("restoreBackup: checked before anything is kept", () => {
  it("adds visits and saved places it doesn't have, in time order", () => {
    update((s) => ({ ...s, saved: ["x"], khutak: [{ id: "a", at: 10 }] }));
    const r = restoreBackup(JSON.stringify({ app: "suhail", v: 1, saved: ["x", "y"], khutak: [{ id: "a", at: 10 }, { id: "b", at: 5, paid: 30 }] }));
    expect(r).toEqual({ ok: true, added: 1 });
    expect(getState().khutak).toEqual([{ id: "b", at: 5, paid: 30 }, { id: "a", at: 10 }]);
    expect(getState().saved).toEqual(["x", "y"]);
  });
  it("refuses another app's file, broken JSON, or a huge file, and keeps nothing", () => {
    expect(restoreBackup("{nope")).toEqual({ ok: false });
    expect(restoreBackup(JSON.stringify({ app: "other", khutak: [{ id: "a", at: 1 }] }))).toEqual({ ok: false });
    expect(restoreBackup("x".repeat(2_000_001))).toEqual({ ok: false });
    expect(getState().khutak).toEqual([]);
  });
  it("drops what doesn't fit the schema: positions, odd amounts, odd ids", () => {
    const r = restoreBackup(JSON.stringify({ app: "suhail", v: 1, saved: [7, "ok"], khutak: [{ id: "a", at: 1, lat: 24.7, lng: 46.6 }, { id: 5, at: 2 }, { id: "c", at: 3, paid: -9 }] }));
    expect(r).toEqual({ ok: true, added: 2 });
    expect(getState().khutak).toEqual([{ id: "a", at: 1 }, { id: "c", at: 3 }]);
    expect(getState().saved).toEqual(["ok"]);
    expect(localStorage.getItem("suhail:v1")).not.toMatch(/lat|lng/);
  });
});
