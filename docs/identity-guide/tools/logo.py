"""Builds the vector logo set. Geometry on a 96u grid; wordmark outlined from Thmanyah Serif Display Bold (kashida x3)."""
import pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import RecordingPen
ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / 'docs/identity-guide/logo'; OUT.mkdir(exist_ok=True)
NAVY, GOLD, GOLD_L, IVORY = '#1D1F42', '#EBA838', '#F8CB6E', '#F4EFE6'

# ---- the star: one quadrant mirrored four times. Same silhouette ratio as the approved 3D star (waist = .34 of the half-width) ----
STAR = ('M43.8 5.6C45.2 1.4 50.8 1.4 52.2 5.6C57 27 69 39 90.4 43.8C94.6 45.2 94.6 50.8 90.4 52.2'
        'C69 57 57 69 52.2 90.4C50.8 94.6 45.2 94.6 43.8 90.4C39 69 27 57 5.6 52.2C1.4 50.8 1.4 45.2 5.6 43.8C27 39 39 27 43.8 5.6Z')
# micro cut (<=32px): thicker waist, blunter tips
STAR_S = ('M42 8C43.5 1 52.5 1 54 8C58 28 68 38 88 42C95 43.5 95 52.5 88 54C68 58 58 68 54 88C52.5 95 43.5 95 42 88'
          'C38 68 28 58 8 54C1 52.5 1 43.5 8 42C28 38 38 28 42 8Z')
CORE = 'M48 35.5Q52.4 43.6 60.5 48Q52.4 52.4 48 60.5Q43.6 52.4 35.5 48Q43.6 43.6 48 35.5Z'
CORE_S = 'M48 30L66 48L48 66L30 48Z'
BACK = 'M-43 0A43 17 0 0 1 43 0'
FRONT = 'M43 0A43 17 0 0 1 -43 0'

def mark(star=NAVY, core=GOLD, ring=GOLD, orbit=True, small=False, gap=None, uid='m'):
    """gap = background colour, cut around the front arc so the ring reads as passing in front."""
    s = ''
    if orbit:
        s += f'<g transform="translate(48 48) rotate(29)"><path d="{BACK}" fill="none" stroke="{ring}" stroke-width="2.4" stroke-linecap="round"/></g>'
    s += f'<path d="{STAR_S if small else STAR}" fill="{star}"/><path d="{CORE_S if small else CORE}" fill="{core}"/>'
    if orbit:
        g = f'<g transform="translate(48 48) rotate(29)">'
        if gap: s += g + f'<path d="{FRONT}" fill="none" stroke="{gap}" stroke-width="6.4" stroke-linecap="butt" pathLength="100" stroke-dasharray="76 100" stroke-dashoffset="-12"/></g>'
        s += g + f'<path d="{FRONT}" fill="none" stroke="{ring}" stroke-width="2.4" stroke-linecap="round"/></g>'
    return s

# ---- wordmark ----
f = TTFont(str(ROOT / 'assets/fonts/thmanyahserifdisplay-Bold.woff2'))
cmap, gs = f.getBestCmap(), f.getGlyphSet()
GL = ['uniFEB3', 'uniFEEC', 'uniFEF4', 'uni0640', 'uni0640', 'uni0640', 'uniFEDE']  # logical order, right to left

def contours(g):
    r = RecordingPen(); gs[g].draw(r); cur, out = [], []
    for op in r.value:
        cur.append(op)
        if op[0] in ('closePath', 'endPath'): out.append(cur); cur = []
    return out

def replay(ops, pen):
    for n, a in ops: getattr(pen, n)(*a)

body, dots = [], []
x, ymin, ymax = 0, 1e9, -1e9
for g in reversed(GL):
    cs = contours(g)
    for i, c in enumerate(cs):
        pen = SVGPathPen(gs); replay(c, pen)
        bp = BoundsPen(gs); replay(c, bp); b = bp.bounds
        d = (x, pen.getCommands())
        (dots if g == 'uniFEF4' and b[3] < 0 else body).append(d)
        ymin, ymax = min(ymin, b[1]), max(ymax, b[3])
    x += gs[g].width
W = x
assert dots, 'yeh dots not found'

def word(ink=NAVY, dot=GOLD):
    p = lambda lst, col: ''.join(f'<path transform="translate({dx} {ymax}) scale(1 -1)" d="{d}" fill="{col}"/>' for dx, d in lst)
    return p(body, ink) + p(dots, dot)
WH = ymax - ymin

def svg(inner, vb, extra=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" {extra}>{inner}</svg>'

def horizontal(ink=NAVY, dot=GOLD, star=NAVY, core=GOLD, ring=GOLD, gap=None):
    # star on the right (reading starts there). Star height = ascender height of the lam; gap = half a star.
    sw = WH * .86; k = sw / 96; g = sw * .30
    return svg(f'<g>{word(ink, dot)}</g><g transform="translate({W+g:.1f} {(WH-sw)/2:.1f}) scale({k:.4f})">{mark(star, core, ring, gap=gap)}</g>',
               f'0 0 {W+g+sw:.0f} {WH:.0f}')

def stacked(ink=NAVY, dot=GOLD, star=NAVY, core=GOLD, ring=GOLD, gap=None):
    sw = W * .46; k = sw / 96; g = WH * .22
    return svg(f'<g transform="translate({(W-sw)/2:.1f} 0) scale({k:.4f})">{mark(star, core, ring, gap=gap)}</g><g transform="translate(0 {sw+g:.1f})">{word(ink, dot)}</g>',
               f'0 0 {W} {sw+g+WH:.0f}')

def wordonly(ink=NAVY, dot=GOLD): return svg(word(ink, dot), f'0 0 {W} {WH:.0f}')

def icon(bg=f'url(#bg)', star=IVORY, core=GOLD, ring=GOLD, orbit=True, small=False, radius=23, uid='i'):
    k = (.74 if orbit else .70) if not small else .84
    d = f'<defs><linearGradient id="{uid}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2E5C"/><stop offset="1" stop-color="#17193A"/></linearGradient></defs>'
    bg = f'url(#{uid}bg)' if bg == 'url(#bg)' else bg
    t = 48 * (1 - k)
    return svg(d + f'<rect width="96" height="96" rx="{radius*.96:.1f}" fill="{bg}"/><g transform="translate({t:.2f} {t:.2f}) scale({k})">{mark(star, core, ring, orbit=orbit, small=small, gap="#23264C" if orbit else None)}</g>', '0 0 96 96')

if __name__ == '__main__':
    files = {
        'suhail-mark.svg': svg(mark(gap=IVORY), '0 0 96 96'),
        'suhail-mark-flat.svg': svg(mark(orbit=False), '0 0 96 96'),
        'suhail-mark-mono.svg': svg(mark(NAVY, IVORY, NAVY, orbit=False), '0 0 96 96'),
        'suhail-lockup-horizontal.svg': horizontal(gap=IVORY),
        'suhail-lockup-horizontal-ivory.svg': horizontal(IVORY, GOLD, IVORY, GOLD, gap='#1D1F42'),
        'suhail-lockup-stacked.svg': stacked(gap=IVORY),
        'suhail-wordmark.svg': wordonly(),
        'suhail-app-icon.svg': icon(),
        'suhail-favicon.svg': icon(orbit=False, small=True, uid='f'),
    }
    for n, s in files.items(): (OUT / n).write_text(s, encoding='utf-8')
    print('ok', len(files), 'W', W, 'H', WH)
