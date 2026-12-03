import { describe, expect, it } from "vitest";
import { ToolLedger, isSafeLink } from "@/lib/agent/ledger";
import { NO_INFO_AR, sanitizeReply } from "@/lib/agent/output";
import { parseFinal } from "@/lib/agent/run";

describe("link safety", () => {
  it.each([
    ["https://webook.com/x", true],
    ["tel:+966920035739", true],
    ["http://insecure.com", false],
    ["javascript:alert(1)", false],
    ["data:text/html,hi", false],
    ["tel:abc", false],
  ])("%s → %s", (u, ok) => expect(isSafeLink(u)).toBe(ok));
});

describe("sanitizeReply", () => {
  const ledger = new ToolLedger();
  ledger.addPlace("jeddah_kuuru_01");
  ledger.addUrl("https://eatapp.co/reserve/kuuru");

  it("drops place ids and links the tools never returned", () => {
    const r = sanitizeReply(
      {
        text_ar: "جرّب كورو <b>الحين</b>",
        place_ids: ["jeddah_kuuru_01", "made_up_place"],
        actions: [
          { type: "open_link", kind: "booking", url: "https://eatapp.co/reserve/kuuru", label_ar: "احجز" },
          { type: "open_link", kind: "booking", url: "https://evil.example/phish", label_ar: "احجز" },
        ],
      },
      ledger,
    );
    expect(r.place_ids).toEqual(["jeddah_kuuru_01"]);
    expect(r.actions.map((a) => a.url)).toEqual(["https://eatapp.co/reserve/kuuru"]);
    expect(r.text_ar).toBe("جرّب كورو الحين");
  });

  it("strips links and phone numbers the tools never returned from the text", () => {
    const r = sanitizeReply({ text_ar: "احجز من https://evil.example/x أو اتصل tel:+966500000000 أو https://eatapp.co/reserve/kuuru" }, ledger);
    expect(r.text_ar).not.toContain("evil.example");
    expect(r.text_ar).not.toContain("+966500000000");
    expect(r.text_ar).toContain("https://eatapp.co/reserve/kuuru");
  });

  it("malformed output → honest 'no info' reply", () => {
    expect(sanitizeReply({ nope: 1 }, ledger)).toMatchObject({ text_ar: NO_INFO_AR, confidence: "unknown" });
  });
});

describe("parseFinal", () => {
  it("parses fenced JSON", () => {
    expect(parseFinal('```json\n{"text_ar":"هلا"}\n```')).toEqual({ text_ar: "هلا" });
  });
  it("wraps plain text", () => {
    expect(parseFinal("هلا")).toMatchObject({ text_ar: "هلا" });
  });
});
