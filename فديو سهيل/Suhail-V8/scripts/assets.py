import sys
from pathlib import Path
from PIL import Image,ImageOps
S=Path(sys.argv[1]);P=S/'prod/production';O=Path('public')
def scr(src,name,mirror=False):
    im=Image.open(src).convert('RGB');k=im.width/393
    top=round(53*k)
    W=Image.new('RGB',(im.width,im.height+top));W.paste(im,(0,top))
    if mirror:W.paste(ImageOps.flip(im.crop((0,0,im.width,top))),(0,0))
    else:W.paste(im.crop((0,0,im.width,1)).resize((im.width,top)),(0,0))
    W.resize((1179,round(1179*W.height/W.width)),Image.LANCZOS).save(O/'screens'/(name+'.webp'),quality=95,method=4)
L=P/'lossless/safe';T=P/'takes/safe'
for n in 'answered begin choosecity continued day home hello past reply route save amount added6'.split():scr(L/f'{n}.png',n)
scr(L/'detail.png','detail',True)
for n in 'choose mood confirm'.split():scr(T/f'{n}.jpg',n)
scr(T/'preview/017.jpg','guide');scr(T/'sky/182.jpg','sky');scr(T/'sky/060.jpg','sky60');scr(T/'sky/120.jpg','sky120')
R=S/'cap/lossless/safe';scr(R/'results.png','results')
for i in range(21):
    f=L/f'ask6type/{i:03d}.png'
    if not f.exists():f=T/f'ask6type/{i:03d}.jpg'
    if i in(20,21):scr(f,'typed')
k=5
def crop(im,x,y,w,h):return im.crop((round(x*k),round(y*k),round((x+w)*k),round((y+h)*k)))
r1=Image.open(R/'results.png').convert('RGB');r2=Image.open(R/'results2.png').convert('RGB')
crop(r1,16,214,359.5,291).save(O/'cards/a.png')
b=Image.new('RGB',(round(359.5*k),291*k));b.paste(crop(r1,16,519,359.5,240),(0,0));
b.paste(crop(r2,16,405.5-291+200,359.5,91),(0,200*k));b.save(O/'cards/b.png')
crop(r2,16,419,359.5,291).save(O/'cards/c.png')
for n,src,box in [('place','answered',(19,198,354,329)),('ask','reply',(19,183,355,427)),('added','save',(19,300,356,156)),('amount','amount',(0,478,393,321)),('confirm','confirm',(0,524,393,275))]:
    f=L/f'{src}.png'
    if not f.exists():f=T/f'{src}.jpg'
    im=Image.open(f).convert('RGB');im=im.resize((1965,round(im.height*1965/im.width)),Image.LANCZOS)
    crop(im,*box).save(O/f'cards/{n}.png')
for n in ('night','old'):Image.open(P/f'plates/{n}.png').save(O/f'plates/{n}.png')
for n in ('logo','star','doc-2','doc-3','doc-4'):Image.open(P/f'art/{n}.png').save(O/f'plates/{n}.png')
fs=sorted((O/'cards').glob('*.png'));W=Image.new('RGB',(len(fs)*370,420),'#f0f')
for i,f in enumerate(fs):
    im=Image.open(f);im.thumbnail((360,410));W.paste(im,(i*370,0))
W.save(S/'cards.png')
