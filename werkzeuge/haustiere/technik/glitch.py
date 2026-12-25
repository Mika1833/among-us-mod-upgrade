"""Glitch, der Pixel-Käfer: Raster 36x28 zu je 8 Bildpunkten. Aufruf: python3 technik/glitch.py, danach python3 packen.py.
Schreibt Glitch.png in Signalfarben (siehe Farbbild.cs) und GlitchFest.png mit allem, was seine Farbe behält."""
import os,random
from PIL import Image,ImageDraw
O=os.path.dirname(os.path.abspath(__file__))+'/';W,H=36,28
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
# F und S sind die Farben, die im Spiel gesetzt werden, HL und B daraus gemischt
SIGNAL=dict(K='#0f1a24',P='#22344a',PS='#17253a',L='#4d6b8c',F='#ff0000',S='#0000ff',HL='#738c00',B='#0009a6')
BLAU=dict(K='#0b1a45',P='#1f5fe0',PS='#1747b0',L='#7fb0ff',F='#5f97f5',S='#2c62cf',HL='#a9ccff',B='#1c4197')
AUS=dict(K='#14161b',P='#2a2d35',PS='#1e2027',L='#4a4e59',F='#7d828e',S='#555a66',HL='#9aa0ad',B='#3a3e48')
CODE=[[(0,3,'#ff7ab6'),(4,4,'#ffd34f')],[(2,5,'#6fe3ff'),(8,2,'#ffffff')],[(2,2,'#ffb35c'),(5,5,'#8be04e')],[(4,4,'#c79bff'),(9,2,'#ffd34f')],[(0,2,'#ff7ab6')],[(1,6,'#6fe3ff')]]
def bug(C,beine=((0,0),)*5,b=0,auge='an',code=0,zeig='code',cursor=0,ant=0,lade=0,rueck=0):
    g={}
    def p(x,y,c):
        if 0<=x<W and 0<=y<H: g[x,y]=hx(C.get(c,c))
    # Beine: drei vorn, zwei hinten dunkler; (Schritt, Hub)
    for i,(x,f) in enumerate(((10,'B'),(17,'B'),(6,'S'),(13,'S'),(20,'S'))):
        d,h=beine[i]
        for y in range(19+b,24-h): p(x+(d if y>21 else d//2),y,f);p(x+1+(d if y>21 else d//2),y,f)
        p(x+2+d,23-h,f)
    # Kopf
    for y in range(11,22):
        r={11:(23,29),12:(22,30),20:(22,30),21:(23,29)}.get(y,(21,31))
        for x in range(r[0],r[1]+1): p(x,y+b,'S' if y>19 else 'F')
    for x,y in((24,12),(25,12),(23,13)): p(x,y+b,'HL')
    # Fühler
    for x,y in((24,10),(23,9),(23,8),(22+ant,7),(28,10),(29,9),(29,8),(30+ant,7)): p(x,y+b,'S')
    for x in(22+ant,30+ant): p(x,6+b,'#ffd34f');p(x+(-1 if x<26 else 1),6+b,'#ffd34f')
    # Panzer
    pz=set()
    for y in range(8,21):
        for x in range(3,23):
            if ((x-13)/9.1)**2+((y-20.5)/12.4)**2<=1: pz.add((x,y));p(x,y+b,'PS' if y>18 else 'P')
    for x,y in((6,13),(7,12),(8,11)): p(x,y+b,'L')
    for x in range(4,22):
        if (x,20) in pz: p(x,20+b,'S')
    if zeig=='code':
        for z in range(4):
            for a,l,f in CODE[(z+code)%6]:
                for x in range(a,a+l):
                    if (8+x-(z>1),11+2*z) in pz: p(8+x-(z>1),11+2*z+b,f)
        if cursor: p(18,17+b,'#ffffff');p(18,18+b,'#ffffff')
    if zeig=='traurig':
        for x,y in((9,12),(9,13),(9,16),(9,17),(10,12),(10,13),(10,16),(10,17),(15,11),(14,12),(13,13),(13,14),(13,15),(13,16),(14,17),(15,18),(14,11.5),(14,13)):
            if y==int(y) and (x,y)!=(14,13): p(x,int(y)+b,'#ffffff')
    if zeig=='lade':
        for x in range(7,19): p(x,14+b,'#dfe6ee');p(x,17+b,'#dfe6ee')
        for y in(15,16):
            p(7,y+b,'#dfe6ee');p(18,y+b,'#dfe6ee')
            for x in range(8,8+lade): p(x,y+b,'#8be04e')
    # Augen und Mund
    k='#0f1a24'
    for x in(23,28):
        if auge=='an':
            for y in(14,15,16):
                for q in(0,1): p(x+q,y+b,k)
            p(x+1,14+b,'#ffffff')
        elif auge=='hell':
            for y in range(13,18):
                for q in((-1,0,1) if x<26 else (0,1,2)): p(x+q,y+b,'#ffffff')
            for y in(14,15,16):
                for q in(0,1): p(x+q+(x>26),y+b,k)
        elif auge=='zu':
            for q in(0,1): p(x+q,16+b,k)
        elif auge=='froh':
            for q,y in((-1,16),(0,15),(1,15),(2,16)): p(x+q,y+b,k)
        elif auge=='weit':
            for y in range(13,18):
                for q in((-1,0,1) if x<26 else (0,1,2)): p(x+q,y+b,'#ffffff')
            p(x,15+b,k);p(x+1,15+b,k);p(x,16+b,k);p(x+1,16+b,k)
        elif auge=='x':
            for q,y in((0,14),(2,14),(1,15),(0,16),(2,16)): p(x+q-(x<26),y+b,k)
    if auge=='weit' or auge=='x': p(25,19+b,k);p(26,19+b,k);p(27,19+b,k)
    elif auge!='zu':
        for x,y in((24,18),(25,19),(26,19),(27,19),(28,18)): p(x,y+b,k)
    if rueck: # auf dem Rücken, Beine in der Luft
        m=max(y for _,y in g);g={(x,m-y+(24-m)-1+0):c for (x,y),c in g.items()}
        u=max(y for _,y in g);g={(x,y+23-u):c for (x,y),c in g.items()}
    return g
def male(g,K,vs=None,ohne=0):
    im=Image.new('RGBA',(288,224));d=ImageDraw.Draw(im);a=set()
    for x,y in g:
        for i in range(-2,3):
            for j in range(-2,3):
                if i*i+j*j<=5: a.add((x+i,y+j))
    q=lambda x,y,c:d.rectangle((x*8,y*8,x*8+7,y*8+7),fill=c)
    v=vs or {}
    if not ohne:
        for x,y in a: q(x+v.get(y//2,0),y,hx(K)+(255,))
    for (x,y),c in g.items(): q(x+v.get(y//2,0),y,c+(255,))
    return im
def stoer(g,K,seed):
    r=random.Random(seed);v={r.randrange(3,12):r.choice((-2,-1,1,1)) for _ in range(4)}
    im=male(g,K,v);a=im.getchannel('A');out=Image.new('RGBA',im.size)
    for dx,f in((-8,(255,40,110,255)),(8,(40,230,255,255))):
        t=Image.new('RGBA',im.size,f);m=Image.new('L',im.size);m.paste(a,(dx,0));out.paste(t,(0,0),m)
    out.alpha_composite(im);d=ImageDraw.Draw(out)
    for _ in range(9):
        x,y=r.randrange(4,31),r.randrange(6,24);d.rectangle((x*8,y*8,x*8+r.choice((8,16,24))-1,y*8+7),fill=hx(r.choice(('#ff286e','#28e6ff','#ffffff','#ffd34f')))+(255,))
    return out
leer=Image.new('RGBA',(288,224))
S0=((0,0),)*5
def gang(k):
    A=[(1,0),(0,0),(0,0),(-1,0),(-1,1),(0,2),(0,2),(1,1)]
    return tuple(A[(k+o)%8] for o in(4,0,0,4,0))
def bilder(C):
    f=lambda **o:male(bug(C,**{'auge':'hell',**o}),C['K'])
    L=[f(b=k//4,cursor=k//2%2,auge='zu' if k==5 else 'hell') for k in range(8)]
    L+=[f(beine=gang(k),b=-(k%4 in(1,2)),code=k*6//8,ant=(0,0,-1,-1)[k%4]) for k in range(8)]
    L+=[f(auge='froh',b=-(k%4 in(1,2)),ant=(-1,0,0,1)[k%4],code=k*6//8) for k in range(8)]
    L+=[male(bug(C,auge='x',rueck=1,beine=((0,0),(0,i),(0,i),(0,0),(0,1-i))),C['K']) for i in(0,1)]
    L+=[f(auge='weit',b=-1,ant=i) for i in(0,1)]
    # 28 erstarrt, 29-32 Bildfehler, 33 weg, 34 blau, 35-41 Neustart
    g=bug(C,cursor=1,auge='hell')
    L+=[f(cursor=1)]+[stoer(g,C['K'],s) for s in(3,8,5,12)]+[leer,male(bug(BLAU,zeig='traurig',auge='x'),BLAU['K'])]
    L+=[male(bug(AUS,zeig='lade',auge='zu',lade=n,b=1),AUS['K']) for n in(0,1,3,4,8,9,10)]
    return L
L=bilder(SIGNAL);sig=Image.new('RGBA',(2016,1344));fest=sig.copy()
farben={hx(SIGNAL[k]) for k in('F','S','HL','B')}
for i,e in enumerate(L):
    q=e.load();a=Image.new('RGBA',e.size);b=a.copy();A,B=a.load(),b.load()
    for y in range(224):
        for x in range(4,284): # außen bleibt Luft, damit kein Nachbarbild durchscheint
            r,g,bl,al=q[x,y]
            if al: A[x,y],B[x,y]=((r,g,bl,al),(0,0,0,al)) if (r,g,bl) in farben else ((0,0,0,al),(r,g,bl,al))
    sig.paste(a,(i%7*288,i//7*224));fest.paste(b,(i%7*288,i//7*224))
sig.save(O+'Glitch.png');fest.save(O+'GlitchFest.png');print('Glitch',len(L))
