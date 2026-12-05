import type { Category } from "../data/types";

/** Category names (prototype CATS) and the per-category ask chips (prototype ASK). */
export const CATS: Record<Category, { t: string; one: string }> = {
  cafe: { t: "قهوة وحلا", one: "كافيه" },
  restaurant: { t: "مطاعم", one: "مطعم" },
  event: { t: "فعاليات", one: "فعالية" },
  tourism: { t: "تجارب", one: "تجربة" },
  shopping: { t: "تسوّق", one: "تسوّق" },
};

export const ASK: Record<Category, string[]> = {
  cafe: ["فيه جلسات برا؟", "يناسب الشغل؟", "وش أطلب؟"],
  restaurant: ["يناسب العائلة؟", "يحتاج حجز؟", "وش أشهر طبق؟"],
  event: ["يناسب الأطفال؟", "وين أوقف؟", "كم التذكرة؟"],
  tourism: ["متى أفضل وقت؟", "كم أحتاج له؟", "يناسب الأطفال؟"],
  shopping: ["متى يزدحم؟", "وين أوقف؟", "يناسب العائلة؟"],
};

export const itemsLabel = (cat: Category) => (cat === "cafe" ? "من المنيو" : cat === "restaurant" ? "أبرز الأطباق" : "أبرز ما فيه");
