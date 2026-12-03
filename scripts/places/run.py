# python scripts/places/run.py riyadh  -> resolves ids (cache), checks links, writes data/places/<city>.json
import sys, json, subprocess, os, importlib, urllib.request
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here)); sys.path.insert(0, here)
from build import row
city = sys.argv[1]; mod = importlib.import_module(city)
cache_p = os.path.join(here, f"ids-{city}.json")
cache = json.load(open(cache_p, encoding="utf8")) if os.path.exists(cache_p) else {}
todo = [r["q"] for r in mod.ROWS if r["q"] not in cache]
if todo:
    qp = os.path.join(here, "_q.json"); json.dump(todo, open(qp, "w", encoding="utf8"), ensure_ascii=False)
    res = json.loads(subprocess.run(["node", os.path.join(root, "scripts", "lookup-place-ids.mjs"), qp], capture_output=True, text=True, encoding="utf8").stdout)
    for x in res:
        if "error" not in x: cache[x["q"]] = x
    json.dump(cache, open(cache_p, "w", encoding="utf8"), ensure_ascii=False, indent=1)
ids = {}
for r in mod.ROWS:
    c = cache.get(r["q"], {}); ok = [i for i, s in zip(c.get("ids", []), c.get("status", [])) if s in ("OPERATIONAL", None)]
    ids[r["q"]] = ok[0] if ok else None
    if not ok: print("NO OPERATIONAL ID:", r["q"], c.get("status"), c.get("error"))
rows = [row(city, r, ids) for r in mod.ROWS]
ph_p = os.path.join(here, f"photos-{city}.json")
if os.path.exists(ph_p):
    ph = json.load(open(ph_p, encoding="utf8"))
    for r, src_row in zip(rows, mod.ROWS): r["photos"] = ph.get(src_row["q"], [])
# link check
urls = {s["url"] for r in rows for s in r["sources"]} | {r[k] for r in rows for k in ("official_url","menu_url","reservation_url","opened_source_url") if r[k]} | {v for r in rows for v in r["social"].values()}
bad = []
for u in sorted(urls):
    try:
        req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}, method="GET")
        code = urllib.request.urlopen(req, timeout=20).status
    except urllib.error.HTTPError as e: code = e.code
    except Exception as e: code = type(e).__name__
    if code != 200 and code not in (403, 406): bad.append((u, code))
for b in bad: print("LINK", b)
badset = {u for u, _ in bad}
from urllib.parse import urlparse
for r in rows:
    if r["official_url"] and r["official_url"] not in badset and not any(s["url"] == r["official_url"] for s in r["sources"]):
        r["sources"].append({"url": r["official_url"], "type": "official", "title": "Official website", "published_at": None, "accessed_at": "2026-12-03"})
    if r["confidence"] != "uncertain":
        doms = {urlparse(s["url"]).netloc.replace("www.", "") for s in r["sources"]}
        strong = any(s["type"] in ("official", "visitsaudi", "menu") for s in r["sources"])
        r["confidence"] = "confirmed" if strong or len(doms) >= 2 else "likely"

import curate
cm = json.load(open(os.path.join(here,"photos-commons.json"),encoding="utf8")).get(city,{})
rows, dropped = curate.apply(city, rows, mod.ROWS, ph, cm)
dp = os.path.join(root,"data","places","_dropped.json")
alld = [d for d in (json.load(open(dp,encoding="utf8")) if os.path.exists(dp) else []) if d["city"] != city] + dropped
json.dump(alld, open(dp,"w",encoding="utf8"), ensure_ascii=False, indent=1)
print("kept", len(rows), "dropped", len(dropped))
dups = [p for p in {r["place_id"] for r in rows} if p and sum(r["place_id"] == p for r in rows) > 1]
print("dup ids:", dups, "| rows:", len(rows), "| needs_review:", [r["label_ar"] for r in rows if r["needs_review"]])
json.dump(rows, open(os.path.join(root, "data", "places", f"{city}.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
