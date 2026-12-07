"""Checks only what the full V3 guide added on top of the approved prototype (test_v3.py).

  python docs/identity-guide/build.py --v3 && python docs/identity-guide/tools/test_v3_full.py
"""
import sys
import pymupdf
from test_v3 import HTML, RESULTS, check, open_page, overflow, top
from playwright.sync_api import sync_playwright

LOADED = """async()=>{const im=[...document.images].filter(i=>i.src);im.forEach(i=>i.loading='eager');
  await Promise.all(im.map(i=>i.decode().catch(()=>{})));return im.filter(i=>!i.naturalWidth).length}"""

with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    pg = open_page(b, errors, viewport={'width': 1440, 'height': 900})
    check('no unfinished sections', pg.locator('.todo').count() == 0)
    check('every image loads', pg.evaluate(LOADED) == 0)
    check('print contents page is hidden on screen', not pg.is_visible('.toc-print'))
    check('no horizontal scroll (1440)', overflow(pg) <= 0)
    pg.click('#toc a[href="#logo"]'); pg.wait_for_timeout(900)
    link = pg.locator('#toc .subs a[href="#logo-misuse"]')
    check('current section shows its topics', link.is_visible() and not pg.locator('#toc .subs a[href="#ui-grid"]').is_visible())
    link.click(); pg.wait_for_timeout(1200)
    check('topic link lands on the topic and is marked', -5 < top(pg, '#logo-misuse') < 120 and pg.url.endswith('#logo-misuse')
          and 'on' in (link.get_attribute('class') or ''))
    pg.click('#toc a[href="#ui"]'); pg.wait_for_timeout(900)
    pg.locator('[data-play]').first.click()
    check('motion demo plays', pg.locator('.track.go').count() == 1)
    deep = open_page(b, errors, '#ui-grid', viewport={'width': 1440, 'height': 900})
    check('deep link to a topic', -5 < top(deep, '#ui-grid') < 120)
    check('no page errors (desktop)', not errors)
    b.close()

    w = p.webkit.launch(); errors = []
    for width in (360, 390, 430, 1100):
        pg = open_page(w, errors, viewport={'width': width, 'height': 800})
        pg.evaluate(LOADED)
        check(f'WebKit: full content has no horizontal scroll ({width})', overflow(pg) <= 0)
    check('no page errors (WebKit)', not errors)
    w.close()

doc = pymupdf.open(HTML.parents[1] / 'pdf/suhail-identity-v3.pdf')
check('PDF is A4 landscape throughout', all(abs(x.rect.width - 842) < 2 and abs(x.rect.height - 595) < 2 for x in doc))
print(f'{sum(RESULTS)}/{len(RESULTS)} passed')
sys.exit(0 if all(RESULTS) else 1)
