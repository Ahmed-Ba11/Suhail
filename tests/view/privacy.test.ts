import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parsePrivacy } from "@/lib/view/privacy";

const md = readFileSync("content/privacy-ar.md", "utf8");

describe("parsePrivacy: the app shows the approved text itself, never a copy", () => {
  const p = parsePrivacy(md);
  it("three lines, each with its bold lead", () => {
    expect(p.three).toHaveLength(3);
    expect(p.three[0]).toEqual([{ b: true, t: "ما أحفظ موقعك." }, { b: false, t: " أستخدمه لحظتها وأنساه." }]);
  });
  it("every question with its answer paragraphs", () => {
    expect(p.qa.map((x) => x.q)).toContain("وش يعرف سهيل عني؟");
    expect(p.qa.length).toBeGreaterThanOrEqual(8);
    const where = p.qa.find((x) => x.q === "وين تنحفظ بياناتي؟")!;
    expect(where.a.length).toBeGreaterThanOrEqual(2);
  });
  it("the promise line", () => expect(p.promise).toBe("أنا دليلك، مو رقيب عليك."));
  it("leaves the team notes out", () => expect(JSON.stringify(p)).not.toMatch(/run\.ts|Gemini|للفريق/));
});
