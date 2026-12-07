"""Builds the identity guide.

  python docs/identity-guide/tools/capture.py   # real screens from the demo (build/shots)
  python docs/identity-guide/build.py           # build/suhail-identity.html (self-contained) + pdf/suhail-identity.pdf

Source: guide.src.html + guide.css. Fonts, photos, screens and the logo files are embedded at build time only,
so none of them is committed a second time (build/ and pdf/ are git-ignored; the repo is public).
"""
import base64, io, json, pathlib, re, subprocess, sys
from html import escape
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BUILD = HERE / 'build'; BUILD.mkdir(exist_ok=True)
SHOTS = BUILD / 'shots'
KIT = 'references/logo-kit/'   # on branch main


def uri(data, mime):
    return f'data:{mime};base64,' + base64.b64encode(data).decode()


def kit(path):
    """A logo-kit file, read from branch main without touching the working tree."""
    return subprocess.run(['git', 'show', f'main:{KIT}{path}'], cwd=ROOT, capture_output=True, check=True).stdout


def encode(im, width, quality=84):
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    if im.mode in ('RGBA', 'LA', 'P'):
        im.convert('RGBA').save(buf, 'WEBP', quality=92, method=6)
        return uri(buf.getvalue(), 'image/webp')
    im.convert('RGB').save(buf, 'JPEG', quality=quality, optimize=True, progressive=True)
    return uri(buf.getvalue(), 'image/jpeg')


def lockup(name):
    return Image.open(io.BytesIO(kit(f'01_Transparent_Logos/suhail_logo_kashida_{name}_transparent.png'))).convert('RGBA')


def wordmark(name):
    """The wordmark alone, lifted pixel for pixel from the original lockup: the gold orbit pixels are left out."""
    im = lockup(name).crop((150, 250, 1360, 760))
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            gold = r > 150 and r - b > 40 and g - b > 20
            if gold:
                px[x, y] = (r, g, b, 0)
    return im.crop(im.getbbox())


CACHE = {}


def asset(spec):
    """{{a:name|width}}"""
    name, _, w = spec.partition('|')
    w = int(w) if w else 0
    if spec in CACHE:
        return CACHE[spec]
    if name == 'logo-navy':
        out = encode(lockup('navy').crop(lockup('navy').getbbox()), w or 1200)
    elif name == 'logo-ivory':
        out = encode(lockup('ivory').crop(lockup('ivory').getbbox()), w or 1200)
    elif name == 'word-navy':
        out = encode(wordmark('navy'), w or 800)
    elif name == 'word-ivory':
        out = encode(wordmark('ivory'), w or 800)
    elif name == 'star':
        out = encode(Image.open(ROOT / 'demo/img/suhail-star.png').convert('RGBA'), w)
    elif name == 'star-clean':
        out = encode(Image.open(io.BytesIO(kit('02_Star_Asset_and_Font/suhail_star_pure_clean.png'))).convert('RGBA'), w or 600)
    elif name.startswith('shot:'):
        out = encode(Image.open(SHOTS / f'{name[5:]}.png').convert('RGB'), w or 804, 86)
    else:
        p = ROOT / 'demo/img' / name
        out = encode(Image.open(p).convert('RGB'), w or 900, 82)
    CACHE[spec] = out
    return out


ICONS = {
    'signal': '<svg viewBox="0 0 18 12"><path d="M1 9h2v2H1zM6 7h2v4H6zM11 4h2v7h-2zM16 1h2v10h-2z"/></svg>',
    'batt': '<svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.4" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="19" height="8" rx="2"/><path d="M24 4v4c1.4-.5 1.4-3.5 0-4z" opacity=".45"/></svg>',
}


def phone(spec):
    """{{phone:shot|width}} — iPhone 17 (402x874pt). The status bar takes the colour of the screen's first row."""
    shot, _, w = spec.partition('|')
    w = int(w or 260)
    im = Image.open(SHOTS / f'{shot}.png').convert('RGB')
    top = im.crop((0, 0, im.width, 6)).resize((1, 1), Image.LANCZOS).getpixel((0, 0))
    bot = im.crop((0, im.height - 6, im.width, im.height)).resize((1, 1), Image.LANCZOS).getpixel((0, 0))
    lum = lambda c: .299 * c[0] + .587 * c[1] + .114 * c[2]
    # clock side of the first rows: dark or busy photos get a white clock, busy ones a scrim too
    lo, hi = im.crop((int(im.width * .06), 0, int(im.width * .24), 3)).convert('L').getextrema()
    ink = '#fff' if lo < 170 else '#1F1D1A'
    scrim = 'linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.52)),' if lo < 170 and hi > 110 else ''
    home = '#fff' if lum(bot) < 140 else '#1F1D1A'
    strip = encode(im.crop((0, 0, im.width, 3)).resize((402, 54)), 0, 90)
    key = f'shot:{shot}|{min(1206, max(603, w * 3))}'
    return (f'<div class="phone" style="--w:{w}px"><div class="ph-scr">'
            f'<div class="ph-bar" style="color:{ink};background-image:{scrim}url({strip})"><b>9:41</b><i></i><span>{ICONS["signal"]}{ICONS["batt"]}</span></div>'
            f'<img src="{asset(key)}" alt="">'
            f'<div class="ph-home" style="background:{home}"></div></div></div>')


V3 = ROOT / 'references/local/v3'   # approved posters and mockups: local only, never committed


def v3img(spec):
    """{{img:path|width|alt}} — a display-size copy of an approved image; the original is not touched."""
    path, width, alt = spec.split('|')
    im = Image.open(V3 / path).convert('RGB')
    w = min(int(width), im.width)
    h = round(im.height * w / im.width)
    return f'<img src="{encode(im, w, 86)}" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async">'


def page_html(v3=False):
    src = (HERE / ('v3.src.html' if v3 else 'guide.src.html')).read_text(encoding='utf-8')
    css = (HERE / ('v3.css' if v3 else 'guide.css')).read_text(encoding='utf-8')
    fonts = ''
    for fam, file, wt in [('TS', 'thmanyahsans-Regular', 400), ('TS', 'thmanyahsans-Medium', 500), ('TS', 'thmanyahsans-Bold', 700),
                          ('TSD', 'thmanyahserifdisplay-Bold', 700), ('TSD', 'thmanyahserifdisplay-Black', 900)]:
        data = (ROOT / f'assets/fonts/{file}.woff2').read_bytes()
        fonts += f"@font-face{{font-family:'{fam}';src:url({uri(data, 'font/woff2')}) format('woff2');font-weight:{wt};font-display:block}}\n"
    src = src.replace('/*CSS*/', fonts + css)
    if v3:
        src = src.replace('/*JS*/', (HERE / 'v3.js').read_text(encoding='utf-8'))
        src = re.sub(r'\{\{img:([^}]+)\}\}', lambda m: v3img(m.group(1)), src)
        places = json.loads((ROOT / 'data/places/suhail-places.json').read_text(encoding='utf-8'))
        places = places if isinstance(places, list) else places['places']
        by_id = {p['id']: p for p in (places.values() if isinstance(places, dict) else places)}
        # the photo's own credit line, as recorded with the place data
        src = re.sub(r'\{\{credit:([^}]+)\}\}', lambda m: escape(by_id[m.group(1)]['photos_selected'][0]['credit_ar']), src)
    src = re.sub(r'\{\{phone:([^}]+)\}\}', lambda m: phone(m.group(1)), src)
    # photos used as CSS backgrounds are declared once, as custom properties
    src = re.sub(r'\{\{a:([^}]+)\}\}', lambda m: asset(m.group(1)), src)
    assert '{{' not in src, 'unfilled placeholder'
    return src


def pdf(html_path, out):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1200, 'height': 850}, device_scale_factor=2)
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(html_path.as_uri())
        pg.evaluate('document.fonts.ready')
        pg.wait_for_timeout(800)
        pg.emulate_media(media='print')
        # layout check: nothing may spill out of its plate
        spills = pg.evaluate('''()=>[...document.querySelectorAll('.plate')].flatMap((pl,i)=>{const r=pl.getBoundingClientRect();
            return [...pl.querySelectorAll('h1,h2,h3,p,li,td,.phone,figure,button,.poster,.scene')].filter(e=>{if(e.closest('[data-bleed]'))return false;
              const b=e.getBoundingClientRect();return b.width&&(b.left<r.left-1||b.right>r.right+1||b.top<r.top-1||b.bottom>r.bottom+1)})
              .slice(0,3).map(e=>'plate '+(i+1)+': '+e.tagName+' '+(e.textContent||e.className).trim().slice(0,40))})''')
        pg.pdf(path=str(out), width='1200px', height='850px', print_background=True, prefer_css_page_size=True)
        b.close()
    print('page errors:', errors or 'none')
    print('spills:', spills or 'none')


def pdf_v3(html_path, out):
    """A4 landscape from the same page: print styles, no motion, every image loaded."""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1123, 'height': 794}, reduced_motion='reduce')
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(html_path.as_uri())
        pg.emulate_media(media='print', reduced_motion='reduce')
        pg.evaluate("""async()=>{const im=[...document.images].filter(i=>i.src);im.forEach(i=>i.loading='eager');
            await Promise.all(im.map(i=>i.decode().catch(()=>{})));await document.fonts.ready}""")
        pg.wait_for_timeout(500)
        pg.pdf(path=str(out), print_background=True, prefer_css_page_size=True)
        b.close()
    print('page errors:', errors or 'none')


def png(pdf_path, folder):
    import pymupdf
    d = pymupdf.open(pdf_path)
    folder.mkdir(exist_ok=True)
    for f in folder.glob('*.png'):
        f.unlink()
    for i, pg in enumerate(d):
        pg.get_pixmap(dpi=64).save(folder / f'p{i + 1:02d}.png')
    print('pages', len(d), 'pdf', round(pdf_path.stat().st_size / 1e6, 2), 'MB')


if __name__ == '__main__':
    if '--v3' in sys.argv:
        html = page_html(v3=True)
        (BUILD / 'suhail-identity-v3.html').write_text(html, encoding='utf-8')
        print('html', round(len(html.encode()) / 1e6, 2), 'MB')
        (HERE / 'pdf').mkdir(exist_ok=True)
        pdf_v3(BUILD / 'suhail-identity-v3.html', HERE / 'pdf/suhail-identity-v3.pdf')
        png(HERE / 'pdf/suhail-identity-v3.pdf', BUILD / 'pages-v3')
        sys.exit()
    html = page_html()
    out = BUILD / 'suhail-identity.html'
    out.write_text(html, encoding='utf-8')
    print('html', round(len(html.encode()) / 1e6, 2), 'MB')
    (HERE / 'pdf').mkdir(exist_ok=True)
    pdf(out, HERE / 'pdf/suhail-identity.pdf')
    if '--png' in sys.argv:
        import pymupdf
        d = pymupdf.open(HERE / 'pdf/suhail-identity.pdf')
        (BUILD / 'pages').mkdir(exist_ok=True)
        for f in (BUILD / 'pages').glob('*.png'):
            f.unlink()
        for i, pg in enumerate(d):
            pg.get_pixmap(dpi=80).save(BUILD / f'pages/p{i + 1:02d}.png')
        print('pages', len(d))
