# Collects high-res photos from each place's OFFICIAL pages (official site, VisitSaudi, operator pages).
# Stores URLs + attribution only; image bytes are measured in memory and never written to the repo.
import json, re, sys, os, io, html, urllib.request, urllib.parse, importlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageStat
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36"}
BAD = re.compile(r"logo|favicon|icon|sprite|placeholder|avatar|badge|flag|payment|visa|mada|apple-pay|linktr|instgram|whatsapp|qr|map", re.I)
def fetch(u, t=25):
    r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t); return r.read(), r.headers.get_content_type(), r.geturl()
def candidates(page):
    try: b, ct, final = fetch(page)
    except Exception: return []
    if "html" not in ct: return []
    h = b.decode("utf8", "ignore"); out = []
    for m in re.finditer(r'<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\'][^>]+content=["\']([^"\']+)', h): out.append(m.group(1))
    for m in re.finditer(r'(?:src|data-src|data-lazy-src|href)=["\']([^"\']+\.(?:jpe?g|png|webp)(?:\?[^"\']*)?)["\']', h, re.I): out.append(m.group(1))
    for m in re.finditer(r'srcset=["\']([^"\']+)["\']', h):
        parts = [p.strip().split(" ")[0] for p in m.group(1).split(",") if p.strip()]
        if parts: out.append(parts[-1])
    seen, res = set(), []
    for u in out:
        u = urllib.parse.urljoin(final, html.unescape(u))
        if u.startswith("http") and u not in seen and not BAD.search(u): seen.add(u); res.append(u)
    return res[:40]
def measure(u):
    try:
        b, ct, _ = fetch(u)
        if not ct.startswith("image/") or len(b) < 50000: return None
        im = Image.open(io.BytesIO(b)); w, hgt = im.size
        if w < 1000 or not (0.45 <= w / hgt <= 2.4): return None
        L = ImageStat.Stat(im.convert("L").resize((64, 64))).mean[0]
        if L < 55 or L > 235: return None
        return {"url": u, "width": w, "height": hgt, "bytes": len(b)}
    except Exception: return None
def place_photos(name, pages):
    found = []
    for pg, label in pages:
        cands = candidates(pg)
        with ThreadPoolExecutor(8) as ex:
            for m in ex.map(measure, cands):
                if m and all(m["url"] != f["url"] for f in found):
                    m.update({"source": "official", "credit": label, "credit_url": pg}); found.append(m)
        if len(found) >= 5: break
    found.sort(key=lambda f: -f["width"] * f["height"])
    found = found[:5]
    for i, f in enumerate(found): f["is_cover"] = i == 0; f["license"] = "© المصدر — يُعرض مع الإسناد"
    return found
if __name__ == "__main__":
    city = sys.argv[1]; mod = importlib.import_module(city)
    extra = getattr(mod, "PHOTO_PAGES", {})
    out = {}
    for r in mod.ROWS:
        pages = []
        if r.get("off"): pages.append((r["off"], f"الموقع الرسمي لـ{r['name']}"))
        for p in extra.get(r["q"], []): pages.append(p)
        for s in r["src"]:
            if s["type"] in ("official", "menu", "visitsaudi") and s["url"] != r.get("off"):
                pages.append((s["url"], "VisitSaudi — الموقع الرسمي للسياحة" if s["type"] == "visitsaudi" else s["title"].split(" — ")[0]))
        out[r["q"]] = place_photos(r["name"], pages) if pages else []
        print(len(out[r["q"]]), r["q"], flush=True)
    json.dump(out, open(os.path.join(here, f"photos-{city}.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
