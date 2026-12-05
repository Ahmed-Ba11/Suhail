import { describe, expect, it } from "vitest";
import { barY, kbHeight } from "@/lib/client/bar-geometry";

describe("kbHeight", () => {
  it("no visualViewport → 0", () => expect(kbHeight(800, null)).toBe(0));
  it("toolbar-size deltas are not a keyboard", () => expect(kbHeight(800, { height: 720, offsetTop: 0 })).toBe(0));
  it("keyboard height", () => expect(kbHeight(844, { height: 508, offsetTop: 0 })).toBe(336));
});

describe("barY", () => {
  const g = { heroY: 324, scrollTop: 0, frameH: 844, barH: 52, kb: 0, vvTop: 0, vvH: 844, safe: 44 };
  it("home: rides the hero and scrolls with it", () => {
    expect(barY({ ...g, view: "home", scrollTop: 100 })).toBe(224);
  });
  it("keyboard open: sits just above it", () => {
    expect(barY({ ...g, view: "search", kb: 336, vvH: 508 })).toBe(508 - 10 - 52);
  });
  it("closed keyboard ignores a stale vvTop", () => {
    expect(barY({ ...g, view: "results", vvTop: 40 })).toBe(844 - 44 - 52);
  });
});
