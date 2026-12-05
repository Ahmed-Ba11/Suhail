import { describe, expect, it } from "vitest";
import { checked, host, placeSources, sourceType, spendTrust } from "@/lib/view/sources";

describe("sources page helpers", () => {
  it("shows a site by its host; refuses non-web links", () => {
    expect(host("https://www.visitsaudi.com/ar/x?y=1")).toBe("visitsaudi.com");
    expect(host("javascript:alert(1)")).toBeNull();
    expect(host("not a url")).toBeNull();
  });
  it("dates in Arabic digits, nothing for odd values", () => {
    expect(checked("2026-11-08T10:00:00Z")).toBe("٢٠٢٦/١١/٨");
    expect(checked(null)).toBeNull();
    expect(checked("soon")).toBeNull();
  });
  it("names source kinds plainly", () => {
    expect(sourceType("official")).toBe("الموقع الرسمي");
    expect(sourceType("weird")).toBe("مصدر");
  });
  it("says how far a cost can be trusted", () => {
    expect(spendTrust({ mode: "range", low: 30, high: 60, qualifierAr: "", comparable: true, archived: false, sourceIds: [] })).toMatch(/تقديري/);
    expect(spendTrust({ mode: "ticket", fromSar: 50, qualifierAr: "", archived: false, sourceIds: [] })).toMatch(/مؤكد/);
    expect(spendTrust({ mode: "uncertain", textAr: "التكلفة غير مؤكدة", sourceIds: [] })).toMatch(/ما نعرضه/);
  });
  it("keeps one row per site and kind, drops bad links, newest check first", () => {
    const s = placeSources({ sources: [
      { id: "1", url: "https://a.com/1", type: "article", usageStatus: null, checkedAt: "2026-10-01" },
      { id: "2", url: "https://a.com/2", type: "article", usageStatus: null, checkedAt: "2026-09-01" },
      { id: "3", url: "ftp://b.com", type: "news", usageStatus: null, checkedAt: null },
      { id: "4", url: "https://c.com", type: "official", usageStatus: null, checkedAt: "2026-11-01" },
    ] });
    expect(s.map((x) => x.id)).toEqual(["4", "1"]);
  });
});
