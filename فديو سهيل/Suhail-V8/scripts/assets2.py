import sys
from pathlib import Path
from PIL import Image

P = Path(sys.argv[1]) / 'prod/production'
L = P / 'lossless/safe'
k = 5


def c(n, s, b):
    im = Image.open(L / f'{s}.png').convert('RGB')
    x, y, w, h = b
    im.crop((int(x * k), int(y * k), int((x + w) * k), int((y + h) * k))).save(f'public/cards/{n}.png')


c('ask', 'reply', (19, 183, 355, 254))
c('map', 'route', (0, 146, 393, 216))
c('stops', 'begin', (16, 408, 361, 306))
c('trip', 'day', (16, 80, 361, 318))
Path('public/sky').mkdir(exist_ok=True)
fs = [x for x in sorted((P / 'takes/safe/sky').glob('*.jpg')) if int(x.stem) >= 50]
for i, x in enumerate(fs):
    im = Image.open(x).convert('RGB')
    W = Image.new('RGB', (1179, 2556))
    W.paste(im, (0, 159))
    W.paste(im.crop((0, 0, 1179, 1)).resize((1179, 159)), (0, 0))
    W.resize((864, 1873), Image.LANCZOS).save(f'public/sky/{i:03d}.webp', quality=90)
print('sky frames', len(fs))
W = Image.new('RGB', (1500, 420), '#ccc')
for i, n in enumerate(['ask', 'map', 'stops', 'trip']):
    q = Image.open(f'public/cards/{n}.png')
    q.thumbnail((365, 410))
    W.paste(q, (i * 375, 0))
W.save(sys.argv[1] + '/cards.png')
