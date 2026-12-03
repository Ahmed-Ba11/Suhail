# Landmarks only: up to 4 CC/PD photos from Wikimedia Commons, >=1200px wide, with author + license.
import json, re, sys, os, time, urllib.request, urllib.parse
here = os.path.dirname(os.path.abspath(__file__))
UA = {"User-Agent": "SuhailDataBot/1.0 (hackathon; contact via repo)"}
Q = {
 "riyadh": {"Bujairi Terrace Diriyah":"Bujairi Diriyah","At-Turaif District Diriyah":"Turaif Diriyah","Kingdom Centre Riyadh":"Kingdom Centre Riyadh","National Museum of Saudi Arabia Riyadh":"National Museum of Saudi Arabia","Souq Al Zal Riyadh":"Souq al-Zal","Black Gold Museum Riyadh":"KAPSARC Riyadh"},
 "makkah": {"Abraj Al Bait Mall Makkah":"Abraj Al Bait","Clock Tower Museum Makkah":"Makkah Royal Clock Tower","Jabal Omar Walk Makkah":"Jabal Omar"},
 "jeddah": {"Historic Jeddah Al Balad":"Al-Balad Jeddah","Nassif House Al Balad Jeddah":"Naseef House","King Fahd Fountain Jeddah":"King Fahd's Fountain","Jeddah Waterfront Corniche":"Jeddah Corniche","Al Alawi Souq Al Balad Jeddah":"Al-Balad Jeddah souq","Red Sea Museum Jeddah":"Bab Al-Bunt Jeddah"},
}
def search(q):
    time.sleep(4)
    api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action":"query","format":"json","generator":"search","gsrsearch":f"{q} filetype:bitmap","gsrnamespace":6,"gsrlimit":15,"prop":"imageinfo","iiprop":"url|size|extmetadata","iiurlwidth":1600})
    pages = json.loads(urllib.request.urlopen(urllib.request.Request(api, headers=UA), timeout=30).read()).get("query", {}).get("pages", {})
    res = []
    for p in sorted(pages.values(), key=lambda p: p.get("index", 99)):
        ii = p["imageinfo"][0]; md = ii.get("extmetadata", {})
        lic = md.get("LicenseShortName", {}).get("value", "")
        if not re.search(r"CC|Public domain|PD", lic, re.I) or ii["width"] < 1200 or ii["width"] < ii["height"] * 0.9: continue
        artist = re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", "")).strip()
        res.append({"url": ii.get("thumburl") or ii["url"], "width": min(1600, ii["width"]), "height": round(ii["height"] * min(1600, ii["width"]) / ii["width"]), "source": "wikimedia", "credit": f"ويكيميديا كومنز — {artist or 'غير مذكور'}", "credit_url": ii["descriptionurl"], "license": lic})
        if len(res) == 4: break
    for i, r in enumerate(res): r["is_cover"] = i == 0
    return res
out = {}
for city, m in Q.items():
    out[city] = {k: search(v) for k, v in m.items()}
    for k, v in out[city].items(): print(city, len(v), k, flush=True)
json.dump(out, open(os.path.join(here, "photos-commons.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
