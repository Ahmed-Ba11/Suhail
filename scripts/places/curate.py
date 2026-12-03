"""Manual photo curation after visual review (2026-12-03).
KEEP[city][query] = list of ("P"|"C"|"V", index-or-url). P = photos-<city>.json, C = photos-commons.json,
V = VisitSaudi official banner URL. First kept photo is the cover. Places with no kept photo are dropped."""
VS = "https://www.visitsaudi.com/content/dam/wvs/destinations/"
KEEP = {
 "riyadh": {
  "Camel Step Coffee Roasters Hittin Riyadh": [],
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
  "Camel Step Jabal Omar Makkah": [],
  "Cafe Moment Clock Tower Makkah": [("P",0),("D","https://discovermakkah.sa/getContentAsset/8ffd4be0-4943-47a7-bb9c-7afbab27712d/cc721195-df8f-4799-b974-5ade63036cab/CafeMoment3-6d3ei1bq.webp?language=ar","https://discovermakkah.sa/activities/restaurants-and-cafes/momo-cafe")],
  "ALBAIK Al Aziziyah Makkah": [("P",0)],
  "The Oasis restaurant Hyatt Regency Makkah": [("P",0),("D","https://discovermakkah.sa/getContentAsset/a3908106-8fb4-4a44-8bf0-12d51dc45a64/cc721195-df8f-4799-b974-5ade63036cab/TheOasisRestaurant1-sn2tc9vc.webp?language=ar","https://discovermakkah.sa/activities/restaurants-and-cafes/oasis-restaurant")],
  "Abraj Al Bait Mall Makkah": [("C",3)],
  "Al Bayt restaurant Makkah": [("D", "https://discovermakkah.sa/getContentAsset/da0cce3d-8c2b-4e08-a6fd-fba5468f7f57/cc721195-df8f-4799-b974-5ade63036cab/AlBayt-k1uxq7j5.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/albayt-restaurant"), ("D", "https://discovermakkah.sa/getContentAsset/378fb5ec-787b-4e8c-a8ff-6d3dcd506cb8/cc721195-df8f-4799-b974-5ade63036cab/AlBayt-9gj10jlb.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/albayt-restaurant")],
  "Al Majlis restaurant Makkah": [("D", "https://discovermakkah.sa/getContentAsset/0d34dd2c-6fe0-4e4b-8b08-8a762be5561b/cc721195-df8f-4799-b974-5ade63036cab/Al-MajlisRestaurant1-g96mevp4.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/al-majlis-restaurant")],
  "Al Diyafa restaurant Makkah": [("D", "https://discovermakkah.sa/getContentAsset/fa830318-873b-4741-b448-53cec11d971f/cc721195-df8f-4799-b974-5ade63036cab/Al-DiyafaRestaurant1-i62pxyu2.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/aldiyafa-restaurant"), ("D", "https://discovermakkah.sa/getContentAsset/5767b854-bddf-45a4-be13-4d3ba9287daa/cc721195-df8f-4799-b974-5ade63036cab/AlDiyafaAllDayDining-ab0rk8ps.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/aldiyafa-restaurant")],
  "Raffles Creamery Makkah": [("O","https://m.ahstatic.com/is/image/accorhotels/AJA_P_6324-65?qlt=82&dpr=off&wid=3000","https://www.raffles.com/makkah/dining/the-creamery/","الموقع الرسمي لفندق رافلز مكة"),("O","https://m.ahstatic.com/is/image/accorhotels/AJA_P_6360-88?qlt=82&dpr=off&wid=1600","https://www.raffles.com/makkah/dining/the-creamery/","الموقع الرسمي لفندق رافلز مكة"),("D", "https://discovermakkah.sa/getContentAsset/532e8cec-cf4b-455c-813c-4d8ca8eae5b4/cc721195-df8f-4799-b974-5ade63036cab/Image00008_c713414959-fw4krqht.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/raffles-creamery-cafe")],
  "Benedict restaurant Makkah": [("D", "https://discovermakkah.sa/getContentAsset/11f476f9-12bc-468b-b338-7b1c87b2b295/cc721195-df8f-4799-b974-5ade63036cab/Benedict-restaurant-interior-r0afn3md.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/b-e-n-e-d-i-c-t"), ("D", "https://discovermakkah.sa/getContentAsset/1f672bdc-9993-43bd-8a2d-6cd6999a609c/cc721195-df8f-4799-b974-5ade63036cab/Benedict-croissant-avocado-pujfam04.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/b-e-n-e-d-i-c-t")],
  "Christo cafe Makkah": [("D", "https://discovermakkah.sa/getContentAsset/ecd93e80-9c77-4f13-9fcb-df6d031e18a3/cc721195-df8f-4799-b974-5ade63036cab/CHRISTOMine-tlnefwka.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/christo")],
  "Al Shorfa Restaurant Clock Tower Makkah": [("D", "https://discovermakkah.sa/getContentAsset/2e1010a2-af35-49de-b6a1-450aeb9fddcc/cc721195-df8f-4799-b974-5ade63036cab/Al-ShorfaRestaurant2-muqhbn0p.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/alshurfa-restaurant"), ("D", "https://discovermakkah.sa/getContentAsset/a577a472-45a1-46da-b44b-b5d5f1c454cf/cc721195-df8f-4799-b974-5ade63036cab/Alsorfa-02ad88t2.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/alshurfa-restaurant")],
  "Mama Ghazzel Makkah": [("D", "https://discovermakkah.sa/getContentAsset/796cf487-a053-43f3-a914-a08eaf1274b4/cc721195-df8f-4799-b974-5ade63036cab/Arabic-heritage-decor-1or5n8x0.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/mama-ghazil-restaurant"), ("D", "https://discovermakkah.sa/getContentAsset/328dbdb2-b965-4bf8-909f-da816446b6bb/cc721195-df8f-4799-b974-5ade63036cab/Saudi-traditional-banquet-lig9zo15.webp?language=ar", "https://discovermakkah.sa/activities/restaurants-and-cafes/mama-ghazil-restaurant")],

  "Maki House Makkah": [("V",VS+"makkah/maki-house-restaurant.jpg"),("V",VS+"makkah/maki-house.jpg"),("V",VS+"makkah/maki-house-makkah.jpg")],
 },
 "jeddah": {
  "Camel Step Roasters An Nahdah Jeddah": [],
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
        for kind, ix, *pg in sel or []:
            if kind == "O":
                p = _vs(ix); p.update(source="official", credit=pg[1], credit_url=pg[0])
            elif kind == "D":
                p = _vs(ix); p.update(source="official", credit="اكتشف مكة — الهيئة الملكية لمدينة مكة المكرمة والمشاعر المقدسة", credit_url=pg[0])
            else: p = dict(_vs(ix) if kind == "V" else (ph if kind == "P" else cm).get(s["q"], [])[ix])
            photos.append(p)
        # quality bar (2026-12-03): no small images; product shots removed above
        photos = [p for p in photos if max(p["width"], p["height"]) >= 1200 and min(p["width"], p["height"]) >= 600]
        for i, p in enumerate(photos): p["is_cover"] = i == 0
        r["photos"] = photos
        why = []
        if not photos: why.append("بلا صورة جيدة")
        if r["confidence"] != "confirmed": why.append("المعلومات غير مؤكدة من مصدرين/مصدر رسمي")
        if why: dropped.append({"city": city, "label_ar": r["label_ar"], "query": s["q"], "reasons": why})
        else: keep.append(r)
    return keep, dropped
