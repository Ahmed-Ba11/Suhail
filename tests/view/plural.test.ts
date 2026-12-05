import { describe, expect, it } from "vitest";
import { placesCount } from "@/lib/view/format";

describe("placesCount (Arabic number agreement)", () => {
  it("follows the counted-noun rules", () => {
    expect(placesCount(0)).toBe("ما فيه أماكن");
    expect(placesCount(1)).toBe("مكان واحد");
    expect(placesCount(2)).toBe("مكانان");
    expect(placesCount(3)).toBe("٣ أماكن");
    expect(placesCount(10)).toBe("١٠ أماكن");
    expect(placesCount(11)).toBe("١١ مكانًا");
    expect(placesCount(24)).toBe("٢٤ مكانًا");
    expect(placesCount(100)).toBe("١٠٠ مكان");
  });
});
