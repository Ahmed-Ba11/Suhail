# Adds a cover photo (URL + attribution only; nothing downloaded/stored) per place.
# Sources: official site og:image (credited to the venue) or Wikimedia Commons (author + license).
import json, re, sys, os, urllib.request, urllib.parse, html, importlib
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
UA = {"User-Agent": "SuhailDataBot/1.0 (hackathon research)"}
def get(u, t=20):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read().decode("utf8", "ignore")
def og(url):
    try: h = get(url)
    except Exception: return None
    m = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)', h) or re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image', h)
    if not m: return None
    u = html.unescape(m.group(1)); return urllib.parse.urljoin(url, u)
def good_img(u):
    if not u or re.search(r"logo|favicon|placeholder|linktr[.]ee|instgram|icon", u, re.I): return False
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=20)
        b = r.read(); return r.headers.get_content_type().startswith("image/") and len(b) > 40000
    except Exception: return False
def commons(q):
    api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action":"query","format":"json","generator":"search","gsrsearch":f"{q} filetype:bitmap","gsrnamespace":6,"gsrlimit":5,"prop":"imageinfo","iiprop":"url|extmetadata","iiurlwidth":1280})
    try: pages = json.loads(get(api)).get("query", {}).get("pages", {})
    except Exception: return None
    for p in sorted(pages.values(), key=lambda p: p.get("index", 99)):
        ii = p["imageinfo"][0]; md = ii.get("extmetadata", {})
        lic = md.get("LicenseShortName", {}).get("value", "")
        if not re.search(r"CC|Public domain|PD", lic, re.I): continue
        artist = re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", "")).strip()
        return {"url": ii.get("thumburl") or ii["url"], "source": "wikimedia", "credit": artist or "Wikimedia Commons", "credit_url": ii["descriptionurl"], "license": lic, "is_cover": True}
    return None
VI="https://www.visitsaudi.com/images/"
VS_IMG = {
 "https://www.visitsaudi.com/en/makkah/attractions/maki-house": VI+"maki-house.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/makkah/attractions/the-kiswa-factory-of-the-holy-kaaba-in-makkah": VI+"kisswa-factory-new-banner.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/makkah/attractions/exhibition-of-the-two-holy-mosques-architecture": VI+"exhibition-3819.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/makkah/attractions/clock-tower-museum": VI+"clock.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/makkah/attractions/revelation-exhibition": VI+"revelation-exhibition.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/riyadh/attractions/the-cultural-house": VI+"man-reading-in-the-cultural-house.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/riyadh/attractions/black-gold-museum": VI+"black-gold-museum-riyadh.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/riyadh/attractions/laysen-valley": VI+"laysen-valley-riyadh.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/riyadh/attractions/bayt-isa": VI+"bayt-isa.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/riyadh/attractions/kingdom-centre": VI+"kingdom-centre-riyadh.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/riyadh/attractions/the-national-museum-of-saudi-arabia": VI+"the-national-museum-out.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/riyadh/attractions/souq-al-zal-in-riyadh": VI+"souq-alzal-riyadh.2e16d0ba.fill-600x600.jpg",
 "https://www.visitsaudi.com/en/jeddah/attractions/red-sea-museum": VI+"red-sea-museum.2e16d0ba.fill-600x600.jpg",
}
COMMONS_Q = {
 "Bujairi Terrace Diriyah":"Diriyah Bujairi","At-Turaif District Diriyah":"At-Turaif Diriyah","Kingdom Centre Riyadh":"Kingdom Centre Riyadh",
 "National Museum of Saudi Arabia Riyadh":"National Museum Riyadh","Souq Al Zal Riyadh":"Souq Al Zal Riyadh","Laysen Valley Riyadh":"Wadi Laban Riyadh",
 "Black Gold Museum Riyadh":"King Abdullah Petroleum Studies Research Center","Clock Tower Museum Makkah":"Abraj Al Bait clock",
 "Abraj Al Bait Mall Makkah":"Abraj Al Bait","Jabal Omar Walk Makkah":"Jabal Omar Mecca","Makkah Mall":"Makkah Mall",
 "Historic Jeddah Al Balad":"Al-Balad Jeddah","Nassif House Al Balad Jeddah":"Naseef House","Red Sea Museum Jeddah":"Bab Al Bunt Jeddah",
 "King Fahd Fountain Jeddah":"King Fahd's Fountain","Jeddah Waterfront Corniche":"Jeddah Corniche","Jeddah Yacht Club Boardwalk":"Jeddah marina",
 "Red Sea Mall Jeddah":"Red Sea Mall Jeddah","Al Alawi Souq Al Balad Jeddah":"Souq Al Alawi","Historic Nights Rooftop Cafe Al Balad Jeddah":"Al-Balad Jeddah roshan",
 "Hira Cultural District Makkah":"Hira Cultural District","Bayt Isa Irqah Riyadh":"Irqah Riyadh","Beit Ziryab Al Balad Jeddah":"Al-Balad Jeddah street",
}
city = sys.argv[1]; mod = importlib.import_module(city)
out = {}
for r in mod.ROWS:
    ph = None
    if r["q"] in COMMONS_Q: ph = commons(COMMONS_Q[r["q"]])
    if not ph and r.get("off"):
        u = og(r["off"])
        if good_img(u): ph = {"url": u, "source": "official", "credit": r["name"], "credit_url": r["off"], "license": "© صاحب المكان — يُعرض مع الإسناد للموقع الرسمي", "is_cover": True}
    if not ph:
        for sr in r["src"]:
            if sr["type"] in ("visitsaudi", "official", "menu"):
                u = VS_IMG.get(sr["url"]) or og(sr["url"])
                if good_img(u):
                    who = "VisitSaudi" if sr["type"] == "visitsaudi" else sr["title"].split(" — ")[0]
                    ph = {"url": u, "source": "official", "credit": who, "credit_url": sr["url"], "license": f"© {who} — يُعرض مع الإسناد", "is_cover": True}; break
    out[r["q"]] = [ph] if ph else []
    print(("OK " if ph else "-- ") + r["q"], (ph or {}).get("source", ""))
json.dump(out, open(os.path.join(here, f"photos-{city}.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
