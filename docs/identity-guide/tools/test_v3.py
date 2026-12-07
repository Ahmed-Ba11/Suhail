"""Behaviour tests for the V3 interactive guide.

  python docs/identity-guide/build.py --v3 && python docs/identity-guide/tools/test_v3.py
"""
import pathlib, sys
from playwright.sync_api import sync_playwright

HTML = pathlib.Path(__file__).resolve().parents[1] / 'build/suhail-identity-v3.html'
RESULTS = []


def check(name, cond):
    RESULTS.append(cond)
    print(('PASS ' if cond else 'FAIL ') + name)


def current(pg):
    return pg.evaluate("document.querySelector('#toc a[aria-current]')?.getAttribute('href')")


def top(pg, sel):
    return pg.evaluate(f"document.querySelector('{sel}').getBoundingClientRect().top")


def overflow(pg):
    return pg.evaluate('document.documentElement.scrollWidth - innerWidth')


def open_page(browser, errors, hash_='', **ctx):
    c = browser.new_context(**ctx)
    pg = c.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(HTML.as_uri() + hash_)
    pg.evaluate('document.fonts.ready')
    pg.wait_for_timeout(700)
    return pg


def desktop(p):
    b = p.chromium.launch(); errors = []
    pg = open_page(b, errors, viewport={'width': 1440, 'height': 900})
    check('index lists the 12 sections', pg.locator('#toc a[data-top]').count() == 12)
    check('sidebar is on the right', pg.evaluate("document.getElementById('side').getBoundingClientRect().right >= innerWidth - 1"))
    check('cover is current at start', current(pg) == '#cover')
    pg.click('#toc a[href="#typography"]'); pg.wait_for_timeout(900)
    check('click goes to section', -5 < top(pg, '#typography') < 120)
    check('click updates hash and current', pg.url.endswith('#typography') and current(pg) == '#typography')
    pg.click('#toc a[href="#social"]'); pg.wait_for_timeout(900)
    pg.go_back(); pg.wait_for_timeout(900)
    check('back returns to previous section', pg.url.endswith('#typography') and current(pg) == '#typography')
    pg.evaluate("document.getElementById('applications').scrollIntoView({behavior:'instant'})"); pg.wait_for_timeout(500)
    check('scroll-spy follows scrolling', current(pg) == '#applications')

    for query, target, label in [('الخطوط', '#typography', 'Arabic term'), ('النَّجمـــة', None, 'tashkeel and kashida ignored'),
                                 ('الالوان', '#colors', 'hamza variant'), ('Thmanyah', '#typography', 'English term')]:
        pg.fill('#q', query); pg.wait_for_timeout(150)
        hits = pg.locator('#results a')
        check(f'search: {label}', hits.count() > 0 and (target is None or pg.locator(f'#results a[href="{target}"]').count() > 0))
    pg.fill('#q', 'زززز'); pg.wait_for_timeout(150)
    check('search: empty state', pg.locator('#results a').count() == 0 and pg.is_visible('#noresult'))
    pg.press('#q', 'Escape')
    check('search: Escape clears', pg.input_value('#q') == '' and not pg.is_visible('#results'))
    pg.fill('#q', 'البوسترات'); pg.wait_for_timeout(150)
    pg.press('#q', 'ArrowDown'); pg.keyboard.press('Enter'); pg.wait_for_timeout(900)
    check('search: keyboard opens a result', current(pg) == '#social' and -5 < top(pg, '#social') < 200)

    y = pg.evaluate("document.getElementById('social').getBoundingClientRect().top")
    pg.click('#collapse'); pg.wait_for_timeout(500)
    check('collapse hides sidebar and sets aria-expanded', pg.get_attribute('#reopen', 'aria-expanded') == 'false' and pg.is_visible('#reopen'))
    check('collapse keeps the reading position', abs(top(pg, '#social') - y) < 140)
    pg.reload(); pg.wait_for_timeout(900)
    check('collapsed state is remembered', pg.is_visible('#reopen'))
    pg.click('#reopen'); pg.wait_for_timeout(500)
    check('reopen restores sidebar', pg.is_visible('#toc'))

    pg.click('#toc a[href="#social"]'); pg.wait_for_timeout(900)
    first = pg.locator('#social [data-zoom]').first
    first.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
    check('lightbox opens', pg.evaluate("document.getElementById('lb').open"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check('lightbox Escape returns focus', not pg.evaluate("document.getElementById('lb').open") and first.evaluate('e => e === document.activeElement'))
    check('no horizontal scroll (1440)', overflow(pg) <= 0)
    pg.set_viewport_size({'width': 1100, 'height': 800}); pg.wait_for_timeout(400)
    check('no horizontal scroll (1100)', overflow(pg) <= 0)

    deep = open_page(b, errors, '#social', viewport={'width': 1440, 'height': 900})
    check('deep link lands on section', -5 < top(deep, '#social') < 120 and current(deep) == '#social')
    check('deep-linked content is visible', deep.evaluate("getComputedStyle(document.querySelector('#social h2')).opacity") == '1')
    calm = open_page(b, errors, viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
    check('reduced motion: nothing waits to be revealed', calm.evaluate("[...document.querySelectorAll('[data-reveal]')].every(e => getComputedStyle(e).opacity === '1')"))
    check('no page errors (desktop)', not errors)
    b.close()


def mobile(p):
    b = p.webkit.launch(); errors = []
    for w in (360, 390, 430):
        pg = open_page(b, errors, viewport={'width': w, 'height': 800}, has_touch=True, is_mobile=True)
        check(f'no horizontal scroll ({w})', overflow(pg) <= 0)
        if w != 390:
            continue
        check('drawer closed at start', not pg.is_visible('#toc'))
        box = pg.locator('#menu').bounding_box()
        check('menu button is at least 44px', box['width'] >= 44 and box['height'] >= 44)
        pg.click('#menu'); pg.wait_for_timeout(400)
        check('drawer opens and locks the page', pg.is_visible('#toc') and pg.evaluate("getComputedStyle(document.documentElement).overflow") == 'hidden')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
        check('Escape closes drawer, focus back on button', not pg.is_visible('#toc') and pg.evaluate("document.activeElement.id") == 'menu')
        pg.click('#menu'); pg.wait_for_timeout(400)
        pg.click('#toc a[href="#applications"]'); pg.wait_for_timeout(900)
        check('choosing a section closes the drawer and lands below the bar', not pg.is_visible('#toc') and 0 <= top(pg, '#applications') < 120)
    check('no page errors (mobile)', not errors)
    b.close()


if __name__ == '__main__':
    if not HTML.exists():
        sys.exit(f'FAIL missing {HTML.name}: build with build.py --v3')
    with sync_playwright() as p:
        desktop(p); mobile(p)
    print(f'{sum(RESULTS)}/{len(RESULTS)} passed')
    sys.exit(0 if all(RESULTS) else 1)
