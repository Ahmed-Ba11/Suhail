/**
 * Zod schema for data/places/suhail-places.json (V2 snapshot).
 * Permissive on fields we do not use; strict on the fields the app reads.
 * Source of field rules: data/places/Suhail-All-Cities-Data-Agent-Prompt-V2.md
 */
import { z } from "zod";

export const CITY_IDS = ["jeddah", "riyadh", "makkah"] as const;
export const CATEGORIES = ["restaurant", "cafe", "event", "shopping", "tourism"] as const;

const str = z.string();
const nstr = z.string().nullable().optional();
const nnum = z.number().nullable().optional();

export const RawSource = z
  .object({
    id: str,
    url: str,
    type: nstr,
    usage_status: nstr,
    checked_at: nstr,
    last_consulted_date: nstr,
  })
  .passthrough();

export const RawSpend = z
  .object({
    kind: str,
    status: nstr,
    low_sar: nnum,
    high_sar: nnum,
    representative_sar: nnum,
    basis: nstr,
    source_ids: z.array(str).default([]),
    comparable_full_visit: z.boolean().nullable().optional(),
    display_policy: str,
    checked_at: nstr,
  })
  .passthrough();

const RawEvidence = z
  .object({ text_ar: str, source_ids: z.array(str).default([]), evidence_type: nstr })
  .passthrough();

export const RawReviewSummary = z
  .object({
    status: z.enum(["limited_evidence", "archived_or_unverified", "not_available", "verified_pattern"]).or(str),
    positives: z.array(str).default([]),
    negatives: z.array(str).default([]),
    positive_evidence: z.array(RawEvidence).default([]),
    negative_evidence: z.array(RawEvidence).default([]),
  })
  .passthrough();

export const RawPhoto = z
  .object({
    photo_id: str,
    role: z.enum(["cover", "exterior", "detail"]),
    card: str,
    full: str,
    source_page_url: nstr,
    credit_ar: str,
    license: nstr,
    rights_status: nstr,
    width: nnum,
    height: nnum,
  })
  .passthrough();

export const RawPlace = z
  .object({
    id: str,
    city_id: z.enum(CITY_IDS),
    actual_city: str,
    category: z.enum(CATEGORIES),
    name_ar: str,
    name_en: nstr,
    branch_address: nstr,
    card_description_ar: str,
    overview_ar: str,
    official_website: nstr,
    menu_url: nstr,
    visit_url: nstr,
    navigation_url: nstr,
    opening_hours: nstr,
    public_contact: nstr,
    sources: z.array(RawSource),
    spend_estimate: RawSpend,
    review_summary: RawReviewSummary,
    audience_fit_details: z.array(
      z.object({ audience_ar: str, reason_ar: str, status: nstr, source_ids: z.array(str).default([]) }).passthrough(),
    ),
    qa_ready_v2: z.array(
      z.object({ question_ar: str, answer_ar: str, status: str, source_ids: z.array(str).default([]) }).passthrough(),
    ),
    amenities: z.record(z.string(), z.string().nullable()).nullable().optional(),
    restaurant_reservation: z
      .object({ status: nstr, url: nstr, policy: nstr })
      .passthrough()
      .nullable()
      .optional(),
    event_details: z.record(z.string(), z.unknown()).nullable().optional(),
    subcategories: z.array(str).default([]),
    menu_items: z.array(z.object({ name: str }).passthrough()).nullable().optional(),
    google_place_id: nstr,
    google_business_status: nstr,
    photos_selected: z.array(RawPhoto),
    publish_status: str,
  })
  .passthrough();

export const RawSimilarity = z
  .object({ place_a_id: str, place_b_id: str, note_ar: str, status: str })
  .passthrough();

export const RawDataset = z
  .object({
    metadata: z.object({ snapshot_date: str, timezone: str }).passthrough(),
    places: z.array(RawPlace),
    similarity_candidates: z.array(RawSimilarity).default([]),
  })
  .passthrough();

export type RawPlace = z.infer<typeof RawPlace>;
export type RawSpend = z.infer<typeof RawSpend>;
export type RawReviewSummary = z.infer<typeof RawReviewSummary>;
export type RawDataset = z.infer<typeof RawDataset>;
