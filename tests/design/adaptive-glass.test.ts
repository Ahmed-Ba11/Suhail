import { describe, expect, it } from "vitest";
import { contrast, luminance, material } from "@/lib/design/adaptive-glass";

const comp = (tintRgba: string, avg: number[]) => {
  const [r, g, b, a] = tintRgba.match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
  return avg.map((v, i) => a * [r, g, b][i]! + (1 - a) * v);
};
const INK = [31, 29, 26], WHITE = [255, 255, 255];

describe("adaptive glass material", () => {
  it("dark photo → white glyph with ≥3:1 for icons", () => {
    const avg = [40, 38, 50], m = material(avg, false);
    expect(m.glyph).toBe("#fff");
    expect(contrast(WHITE, comp(m.tint, avg))).toBeGreaterThanOrEqual(3);
  });
  it("bright photo → ink glyph with ≥4.5:1 for text", () => {
    const avg = [235, 228, 214], m = material(avg, true);
    expect(m.glyph).toBe("#1F1D1A");
    expect(contrast(INK, comp(m.tint, avg))).toBeGreaterThanOrEqual(4.5);
  });
  it("mid-grey photo still reaches 4.5:1 for text", () => {
    const avg = [128, 128, 128], m = material(avg, true);
    const g = m.light ? WHITE : INK;
    expect(contrast(g, comp(m.tint, avg))).toBeGreaterThanOrEqual(4.5);
  });
  it("luminance is 0 for black and 1 for white", () => {
    expect(luminance([0, 0, 0])).toBe(0);
    expect(luminance([255, 255, 255])).toBeCloseTo(1);
  });
});
