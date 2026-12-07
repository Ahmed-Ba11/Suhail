"""Review shots (desktop and 390 phone) and a short navigation recording of the V3 prototype.
Output goes to references/local/v3/review (local only)."""
import pathlib, shutil
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parents[1]
HTML = HERE / 'build/suhail-identity-v3.html'
OUT = HERE.parents[1] / 'references/local/v3/review'
IDS = ['cover', 'story', 'typography', 'logo', 'screens', 'applications', 'social']


def settle(pg):
    pg.evaluate("document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('in'));document.querySelectorAll('img').forEach(i=>i.loading='eager')")
    pg.wait_for_timeout(900)


with sync_playwright() as p:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, engine, size, extra in [('desktop', p.chromium, (1440, 900), {}), ('mobile', p.webkit, (390, 844), {'is_mobile': True, 'has_touch': True, 'device_scale_factor': 2})]:
        b = engine.launch()
        pg = b.new_page(viewport={'width': size[0], 'height': size[1]}, **extra)
        pg.goto(HTML.as_uri()); pg.evaluate('document.fonts.ready'); settle(pg)
        for s in IDS:
            pg.evaluate(f"document.getElementById('{s}').scrollIntoView({{behavior:'instant'}})"); pg.wait_for_timeout(700)
            pg.screenshot(path=str(OUT / f'{name}-{s}.png'))
        if name == 'desktop':
            pg.evaluate("document.getElementById('story').scrollIntoView({behavior:'instant'});scrollBy(0,1100)"); pg.wait_for_timeout(700)
            pg.screenshot(path=str(OUT / 'desktop-story-journey.png'))
            pg.fill('#q', 'النجمة'); pg.wait_for_timeout(300)
            pg.screenshot(path=str(OUT / 'desktop-search.png'))
        else:
            pg.click('#menu'); pg.wait_for_timeout(500)
            pg.screenshot(path=str(OUT / 'mobile-drawer.png'))
        b.close()

    b = p.chromium.launch()
    c = b.new_context(viewport={'width': 1280, 'height': 800}, record_video_dir=str(OUT / 'video'), record_video_size={'width': 1280, 'height': 800})
    pg = c.new_page()
    pg.goto(HTML.as_uri()); pg.wait_for_timeout(2200)
    for s in ['story', 'typography', 'screens']:
        pg.click(f'#toc a[href="#{s}"]'); pg.wait_for_timeout(1600)
    pg.mouse.move(500, 500)
    for _ in range(8):
        pg.mouse.wheel(0, 320); pg.wait_for_timeout(220)
    pg.type('#q', 'البوسترات', delay=90); pg.wait_for_timeout(800)
    pg.click('#results a'); pg.wait_for_timeout(1600)
    pg.locator('#social [data-zoom]').first.click(); pg.wait_for_timeout(1400)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(600)
    pg.click('#collapse'); pg.wait_for_timeout(1200)
    pg.click('#reopen'); pg.wait_for_timeout(1000)
    video = pg.video
    c.close()
    shutil.copy(video.path(), OUT / 'navigation.webm')
    b.close()
print('saved to', OUT)
