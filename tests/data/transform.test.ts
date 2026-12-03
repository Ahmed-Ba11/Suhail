import { describe, expect, it } from "vitest";
import { eventStatus, toEventInfo, toQA, toReviewView, toSpendView } from "@/lib/data/transform";
import type { RawSpend } from "@/lib/data/raw-schema";

const spend = (o: Partial<RawSpend>): RawSpend =>
  ({ kind: "estimated_basket", display_policy: "show_with_explicit_qualification", source_ids: ["s1"], low_sar: 20, high_sar: 40, ...o }) as RawSpend;

describe("toSpendView (V2 §6)", () => {
  it("shows a comparable estimated basket as a qualified range", () => {
    const v = toSpendView(spend({ comparable_full_visit: true }));
    expect(v).toMatchObject({ mode: "range", low: 20, high: 40, comparable: true, archived: false });
  });
  it.each(["branch_uncertain", "unknown", "conflicting"])("hides numbers for %s", (kind) => {
    expect(toSpendView(spend({ kind, display_policy: "hide_numeric_pending_verification" })).mode).toBe("uncertain");
  });
  it("archived baskets are shown qualified but never comparable", () => {
    const v = toSpendView(spend({ kind: "archived_basket", comparable_full_visit: true }));
    expect(v).toMatchObject({ mode: "range", archived: true, comparable: false });
  });
  it("variable visit cost shows text, not zero", () => {
    const v = toSpendView(spend({ kind: "variable_visit_cost", display_policy: "show_variable_cost_text", low_sar: null }));
    expect(v.mode).toBe("variable");
  });
  it("reported visit has no upper bound and is not comparable", () => {
    const v = toSpendView(spend({ kind: "reported_visit", low_sar: 200, high_sar: 300 }));
    expect(v).toMatchObject({ mode: "range", low: 200, high: null, comparable: false });
  });
  it("ticket with null price → uncertain, never 0", () => {
    expect(toSpendView(spend({ kind: "ticket_price", low_sar: null, representative_sar: null })).mode).toBe("uncertain");
  });
  it("free ticket (0) stays 0 as a ticket, not a spend", () => {
    expect(toSpendView(spend({ kind: "ticket_official", low_sar: 0 }))).toMatchObject({ mode: "ticket", fromSar: 0 });
  });
});

describe("toReviewView (V2 §5)", () => {
  const base = { positives: [], negatives: [], positive_evidence: [], negative_evidence: [] };
  it("hides archived/unverified observations", () => {
    expect(toReviewView({ ...base, status: "archived_or_unverified" })).toEqual({ mode: "hidden", reason: "archived_or_unverified" });
  });
  it("marks limited evidence and does not invent negatives", () => {
    const v = toReviewView({ ...base, status: "limited_evidence", positives: ["قهوة ممتازة"], positive_evidence: [{ text_ar: "قهوة ممتازة", source_ids: ["s1"] }] });
    expect(v).toEqual({ mode: "shown", limited: true, positives: [{ textAr: "قهوة ممتازة", sourceIds: ["s1"] }], negatives: [] });
  });
});

describe("toQA", () => {
  it("drops banned topics", () => {
    const q = toQA([
      { question_ar: "يناسب حفلة عيد الميلاد؟", answer_ar: "نعم", status: "x", source_ids: [] },
      { question_ar: "يناسب مين؟", answer_ar: "العائلات", status: "analytical", source_ids: [] },
    ]);
    expect(q.map((x) => x.questionAr)).toEqual(["يناسب مين؟"]);
  });
});

describe("eventStatus", () => {
  const today = "2026-12-03";
  it("ended event is ended", () => {
    expect(eventStatus(toEventInfo({ start_date: "2026-10-01", end_date: "2026-11-30" })!, today)).toBe("ended");
  });
  it("conflicting dates are unconfirmed, not guessed", () => {
    expect(eventStatus(toEventInfo({ publication_status: "conflicting", date_candidates: [["a", "b"], ["c", "d"]] })!, today)).toBe("unconfirmed");
  });
  it("supports the alternate start/end schema", () => {
    expect(eventStatus(toEventInfo({ start: "2026-12-17", end: "2026-12-19" })!, today)).toBe("upcoming");
  });
  it("permanent experiences", () => {
    expect(eventStatus(toEventInfo({ status: "ongoing_permanent_experience" })!, today)).toBe("permanent");
  });
  it("malformed dates are treated as unknown, not compared as text", () => {
    expect(toEventInfo({ start_date: "2026-12", end_date: "٢٠٢٦-١٢-٣١" })).toMatchObject({ startDate: null, endDate: null });
  });
  it("no dates at all → unconfirmed", () => {
    expect(eventStatus(toEventInfo({})!, today)).toBe("unconfirmed");
  });
});
