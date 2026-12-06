# D1 single dataset: real places (design/prototype/src-v25/place-data.js DETAILS) converted into v24's AGP/X schema.
import json, pathlib, re
from PIL import Image
here = pathlib.Path(__file__).parent.parent
repo = here.parent
CAT = {'cafe': 'كافيه', 'restaurant': 'مطعم', 'event': 'فعالية', 'tourism': 'معلم'}

def mins(i):
    s = 0
    for c in i: s = (s * 31 + ord(c)) % 997
    return 4 + s % 15

def load():
    t = (repo / 'design/prototype/src-v25/place-data.js').read_text(encoding='utf-8')
    return json.loads(t[t.index('{'):].rstrip().rstrip(';'))

def images(D):
    out = here / 'img'
    for k in D:
        dst = out / f'p-{k}.jpg'
        if dst.exists(): continue
        src = repo / 'data/images' / k / 'cover_full.webp'
        if not src.exists(): src = repo / 'data/images' / k / 'cover_card.webp'
        im = Image.open(src).convert('RGB')
        if im.width > 900: im = im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS)
        im.save(dst, 'JPEG', quality=76, optimize=True, progressive=True)

def js():
    D = load(); images(D)
    agp, x = {}, {}
    for k, p in D.items():
        agp[k] = {'n': p['n'], 'img': 'p-' + k, 'type': (p.get('sub') or [CAT[p['cat']]])[0], 't': mins(k),
                  'p': round(p['low']) if p.get('low') is not None and p.get('spendStatus') != 'unknown' else 0,
                  'open': 'الدوام غير مؤكد', 'conf': 'تقديري'}
        same = sorted([q for q in D.values() if q['id'] != k and q['city'] == p['city'] and q['cat'] == p['cat']], key=lambda q: mins(q['id']))[:3]
        x[k] = {'real': 1, 'city': p['city'], 'cat': p['cat'], 'en': p.get('en') or '', 'sub': p.get('sub') or [], 'd': p['addr'].split('،')[0].strip(),
                'r': p.get('rating'), 'rc': None, 'book': 'احجز' if p.get('reserve') else None, 'menu': 1 if p.get('menu') else 0,
                'menuUrl': p.get('menu'), 'reserveUrl': p.get('reserve'), 'tel': p.get('phone'), 'web': p.get('web'), 'ig': None,
                'addr': p['addr'], 'hours': p.get('hours'), 'feats': p.get('fit') or [], 'like': '، '.join(p.get('pos') or []),
                'dis': '، '.join(p.get('neg') or []), 'visit': None, 'vc': 0,
                'sim': [[q['id'], 'نفس النوع في ' + q['addr'].split('،')[0].strip()] for q in same],
                'nav': p.get('nav'), 'gpid': p.get('gpid'), 'about': p.get('about'), 'desc': p.get('desc'), 'items': p.get('items') or [],
                'low': p.get('low'), 'high': p.get('high'), 'spendStatus': p.get('spendStatus'), 'pos': p.get('pos') or [], 'neg': p.get('neg') or [],
                'reviewNote': p.get('reviewNote'), 'reviewHost': p.get('reviewHost'), 'reviewSrc': p.get('reviewSrc'), 'checked': p.get('checked')}
    return 'Object.assign(AGP,' + json.dumps(agp, ensure_ascii=False) + ');Object.assign(X,' + json.dumps(x, ensure_ascii=False) + ');\n'

if __name__ == '__main__':
    s = js(); print(len(s))
