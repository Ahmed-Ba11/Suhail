"""WCAG AA check on the rendered guide: real pixels behind every text run (photos and gradients included).

  python docs/identity-guide/build.py && python docs/identity-guide/tools/contrast.py

Each plate is shot with its text hidden; the text colour is blended over those pixels and the
5th-percentile ratio is compared with 4.5:1 (3:1 for large text). Text inside screenshots is not checked.
Exit code 1 if anything fails.
"""
import io, pathlib, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright

V3 = '--v3' in sys.argv   # the interactive guide: its sections stand in for the plates
HTML = pathlib.Path(__file__).resolve().parents[1] / ('build/suhail-identity-v3.html' if V3 else 'build/suhail-identity.html')

COLLECT = '''(pl)=>{const o=pl.getBoundingClientRect(),out=[],w=document.createTreeWalker(pl,NodeFilter.SHOW_TEXT);
 while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!n.textContent.trim()||e.closest('style,script,:disabled'))continue;  // WCAG exempts disabled controls
  const s=getComputedStyle(e);if(s.visibility==='hidden')continue;
  let op=1;for(let a=e;a&&a!==pl;a=a.parentElement)op*=+getComputedStyle(a).opacity;
  const r=document.createRange();r.selectNodeContents(n);
  const rects=[...r.getClientRects()].filter(b=>b.width>1&&b.height>1).map(b=>[b.left-o.left,b.top-o.top,b.right-o.left,b.bottom-o.top]);
  if(rects.length&&op>0)out.push({t:n.textContent.trim().slice(0,40),c:e instanceof SVGElement?s.fill:s.color,op,
   size:parseFloat(s.fontSize),weight:+s.fontWeight,rects})}
 return out}'''
HIDE = '*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important}svg text{fill:transparent!important}'


def lum(c):
    f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    r, g, b = (f(x / 255) for x in c)
    return .2126 * r + .7152 * g + .0722 * b


def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + .05) / (y + .05)


def main():
    fails, total = [], 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1440 if V3 else 1200, 'height': 850}, reduced_motion='reduce')
        pg.goto(HTML.as_uri())
        pg.evaluate('document.fonts.ready')
        if V3:
            pg.add_style_tag(content='#side,#reopen,#bar{display:none!important}')
            pg.evaluate("async()=>{const im=[...document.images].filter(i=>i.src);im.forEach(i=>i.loading='eager');await Promise.all(im.map(i=>i.decode().catch(()=>{})))}")
        else:
            pg.emulate_media(media='print')
        pg.wait_for_timeout(800)
        plates = pg.query_selector_all('main > section' if V3 else '.plate')
        runs = [pl.evaluate(COLLECT) for pl in plates]
        pg.add_style_tag(content=HIDE)
        for i, (pl, items) in enumerate(zip(plates, runs), 1):
            pl.scroll_into_view_if_needed()
            im = Image.open(io.BytesIO(pl.screenshot(animations='disabled'))).convert('RGB')
            for it in items:
                nums = [float(v) for v in re.findall(r'-?[\d.]+(?:e-?\d+)?', it['c'].replace('color(srgb', '('))]
                if it['c'].startswith('color(srgb'):  # color-mix() computes to 0–1 channels
                    nums[:3] = [v * 255 for v in nums[:3]]
                fg, alpha = nums[:3], (nums[3] if len(nums) > 3 else 1) * it['op']
                ratios = []
                for x0, y0, x1, y1 in it['rects']:
                    box = (max(0, int(x0)), max(0, int(y0 + (y1 - y0) * .2)), min(im.width, int(x1)), min(im.height, int(y1 - (y1 - y0) * .2)))
                    if box[2] > box[0] and box[3] > box[1]:
                        for bg in im.crop(box).get_flattened_data():
                            ratios.append(ratio([f * alpha + g * (1 - alpha) for f, g in zip(fg, bg)], bg))
                if not ratios:
                    continue
                total += 1
                got = sorted(ratios)[len(ratios) // 20]
                large = it['size'] >= 24 or (it['size'] >= 18.66 and it['weight'] >= 700)
                need = 3 if large else 4.5
                if got < need:
                    fails.append(f"p{i:02d}  {got:4.2f} < {need}  {it['size']:.0f}px {it['c']}  {it['t']}")
        b.close()
    print('\n'.join(fails))
    print(f'{len(fails)} failing of {total} text runs')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
