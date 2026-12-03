# Builds data/places/<city>.json from compact editorial rows (our own wording) + resolved place_ids.
import json, sys, datetime
TODAY = "2026-12-03"
def src(url, typ, title, pub):
    return {"url": url, "type": typ, "title": title, "published_at": pub, "accessed_at": TODAY}
def row(city, r, ids):
    pid = ids.get(r["q"])
    out = {
      "place_id": pid, "city_id": city, "category": r["cat"], "label_ar": r["name"], "district_ar": r["dist"],
      "highlights": r.get("hl", []), "signature_ar": r["sig"], "vibes": r["vibes"], "vibe_notes_ar": r.get("vn", ""),
      "editorial_ar": r["ed"], "price_min": r.get("pmin"), "price_max": r.get("pmax"),
      "price_basis": r.get("pb") if r.get("pmin") is not None else None, "menu_url": r.get("menu"), "menu_checked_at": TODAY if r.get("menu") else None,
      "reservation": r.get("res"), "reservation_url": r.get("resurl"), "official_url": r.get("off"),
      "social": r.get("soc", {}), "is_new": r.get("new", False), "opened_on": r.get("opened"), "opened_source_url": r.get("opensrc"),
      "hidden_gem": r.get("gem", False), "best_time_ar": r.get("bt"), "confidence": r.get("conf", "auto"),
      "praise_ar": r.get("pr", []), "critique_ar": r.get("cr", []), "reviews_as_of": r.get("rao"),
      "photos": r.get("ph", []), "sources": r["src"], "verified_at": TODAY + "T00:00:00Z",
      "needs_review": False, "demo_hero": bool(r.get("hero")), "status": "draft",
    }
    reasons = []
    if not pid: reasons.append("place_id غير محسوم")
    if r.get("multi"): reasons.append("تعدد نتائج place_id")
    if r.get("conf") == "uncertain": reasons.append(r.get("why", "معلومة غير مؤكدة"))
    if reasons: out["needs_review"] = True; out["review_reason"] = "؛ ".join(reasons)
    return out
