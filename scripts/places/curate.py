"""Manual photo curation after visual review (2026-12-03).
KEEP[city][query] = list of ("P"|"C"|"V", index-or-url). P = photos-<city>.json, C = photos-commons.json,
V = VisitSaudi official banner URL. First kept photo is the cover. Places with no kept photo are dropped."""
VS = "https://www.visitsaudi.com/content/dam/wvs/destinations/"
KEEP = {
 "riyadh": {
  "Camel Step Coffee Roasters Hittin Riyadh": [("P",1)],
  "Chipotle Sidra Mall Riyadh": [("P",0)],
  "L'ETO Cafe Tahlia Riyadh": [("P",0)],
  "Najd Village restaurant Riyadh": [("P",0)],
  "Berenjak VIA Riyadh": [("P",3),("P",4)],
  "Ziba Persian restaurant Hittin Riyadh": [("P",0),("P",1)],
  "Laysen Valley Riyadh": [("P",0)],
  "Bayt Isa Irqah Riyadh": [("P",1),("P",0),("P",2),("P",3)],
  "At-Turaif District Diriyah": [("C",0),("C",1),("C",2),("C",3)],
  "Kingdom Centre Riyadh": [("C",0),("C",1)],
  "National Museum of Saudi Arabia Riyadh": [("C",0)],
  "Souq Al Zal Riyadh": [("C",0)],
  "Black Gold Museum Riyadh": [("C",0),("C",1)],
 },
 "makkah": {
  "Camel Step Jabal Omar Makkah": [("P",1)],
  "Cafe Moment Clock Tower Makkah": [("P",0)],
  "ALBAIK Al Aziziyah Makkah": [("P",0)],
  "The Oasis restaurant Hyatt Regency Makkah": [("P",0)],
  "Abraj Al Bait Mall Makkah": [("C",3)],
  "Maki House Makkah": [("V",VS+"makkah/maki-house-restaurant.jpg"),("V",VS+"makkah/maki-house.jpg"),("V",VS+"makkah/maki-house-makkah.jpg")],
 },
 "jeddah": {
  "Camel Step Roasters An Nahdah Jeddah": [("P",1)],
  "Toby's Estate Westfield Jeddah": [("P",0)],
  "Eataly Jeddah Vibes Al Andalus": [("P",0),("P",2)],
  "Historic Jeddah Al Balad": [("C",1),("C",0),("C",2)],
  "Nassif House Al Balad Jeddah": [("C",3),("C",1),("C",2)],
  "King Fahd Fountain Jeddah": [("C",2),("C",1)],
  "Jeddah Waterfront Corniche": [("C",3),("C",1)],
  "The Lucky Llama Jeddah": [("V",VS+"jeddah/lucky-lama.jpg"),("V",VS+"jeddah/lucky-lama-four.jpg"),("V",VS+"jeddah/lucky-lama-three.jpg"),("V",VS+"jeddah/lucky-lama-two.jpg")],
  "Sushiah restaurant Jeddah": [("V",VS+"jeddah/sushiah-interior.jpg"),("V",VS+"jeddah/sushiah-restaurant-two.jpg")],
  "The Good Butcher Jeddah": [("V",VS+"jeddah/the-good-butcher-out.jpg"),("V",VS+"jeddah/the-good-butcher-meat.jpg"),("V",VS+"jeddah/the-good-butcher-jeddah.jpg")],
  "San Carlo Cicchetti Jeddah": [("V",VS+"jeddah/san-carlo-cicchetti.jpg")],
 },
}

def _vs(url):
    import urllib.request, io
    from PIL import Image
    b = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
    w, h = Image.open(io.BytesIO(b)).size
    return {"url": url, "width": w, "height": h, "bytes": len(b), "source": "visitsaudi",
            "credit": "VisitSaudi — الموقع الرسمي للسياحة", "credit_url": "https://www.visitsaudi.com",
            "is_cover": False, "license": "© المصدر — يُعرض مع الإسناد"}

def apply(city, rows, src_rows, ph, cm):
    keep, dropped = [], []
    for r, s in zip(rows, src_rows):
        sel = KEEP.get(city, {}).get(s["q"])
        photos = []
        for kind, ix in sel or []:
            p = dict(_vs(ix) if kind == "V" else (ph if kind == "P" else cm).get(s["q"], [])[ix]); photos.append(p)
        for i, p in enumerate(photos): p["is_cover"] = i == 0
        r["photos"] = photos
        why = []
        if not photos: why.append("لا صورة رسمية/مرخّصة جيدة بعد المراجعة البصرية")
        if r["confidence"] != "confirmed": why.append("المعلومات غير مؤكدة من مصدرين/مصدر رسمي")
        if why: dropped.append({"city": city, "label_ar": r["label_ar"], "query": s["q"], "reasons": why})
        else: keep.append(r)
    return keep, dropped
