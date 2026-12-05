import { describe, expect, it } from "vitest";
import { fitKashida, joints, stretch } from "@/lib/view/kashida";

describe("joints: where a kashida may go (between two connected letters only)", () => {
  it("مطاعم: after م and ط and ع, never after ا (it does not join forward)", () => {
    expect(joints("مطاعم")).toEqual([1, 2, 4]);
  });
  it("قهوة: after ق and ه, not after و", () => {
    expect(joints("قهوة")).toEqual([1, 2]);
  });
  it("never splits lam-alef (لا stays one ligature)", () => {
    expect(joints("حلا")).toEqual([1]);
  });
  it("ignores existing tatweel and spaces", () => {
    expect(joints("مطاعـم")).toEqual([1, 2, 4]);
    expect(joints("قهوة وحلا")).toEqual([1, 2, 7]);
  });
  it("a word with no joints has none", () => {
    expect(joints("ورد")).toEqual([]);
  });
});

describe("stretch: n tatweels at the joint nearest the middle", () => {
  it("مطاعم → after ط", () => {
    expect(stretch("مطاعم", 3)).toBe("مطـــاعم");
  });
  it("قهوة → after ه", () => {
    expect(stretch("قهوة", 2)).toBe("قهــوة");
  });
  it("0 is the plain word, and an old tatweel is dropped", () => {
    expect(stretch("مطاعـم", 0)).toBe("مطاعم");
  });
  it("no joint: the word as is", () => {
    expect(stretch("ورد", 4)).toBe("ورد");
  });
});

describe("fitKashida: the most tatweels whose measured width still fits", () => {
  // fake measure: every character is 10 wide, tatweel 7
  const measure = (s: string) => [...s].reduce((w, ch) => w + (ch === "ـ" ? 7 : 10), 0);
  it("fills up to the width and not past it", () => {
    // مطاعم = 50; room 80 → (80-50)/7 = 4
    expect(fitKashida("مطاعم", 80, measure)).toBe(4);
  });
  it("0 when the plain word already fills or overflows", () => {
    expect(fitKashida("مطاعم", 50, measure)).toBe(0);
    expect(fitKashida("مطاعم", 30, measure)).toBe(0);
  });
  it("0 for a word with no joints", () => {
    expect(fitKashida("ورد", 200, measure)).toBe(0);
  });
  it("is capped so a wide card never draws an absurd line", () => {
    expect(fitKashida("مطاعم", 10_000, measure)).toBeLessThanOrEqual(40);
  });
});
