from PIL import Image,ImageChops
import os,zlib,struct
Q='../../tor-bugfix/bugfix/quellcode/'
def png(im,z):
    r=im.convert('RGBA').tobytes();w,h=im.size;k=lambda a,d:struct.pack('>I',len(d))+a+d+struct.pack('>I',zlib.crc32(a+d))
    open(z,'wb').write(b'\x89PNG\r\n\x1a\n'+k(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+k(b'IDAT',zlib.compress(b''.join(b'\0'+r[y*w*4:(y+1)*w*4] for y in range(h)),9))+k(b'IEND',b''))
# Diese Tiere zeichnet neu5/bau.py, ältere Zwischenbilder zählen für sie nicht
NEU5={'Zerberus','Katze','Helferlein','Maus','Eule','Maulwurf','Guerteltier','Phoenix'}
# Professor und Ashley fliegen höher: 40 Bildpunkte mehr nach oben, der Boden bleibt gleich weit vom unteren Rand
# Diese zeichnen technik/technik.js und technik/glitch.py
TECHNIK={'Glitch','GlitchFest','Orbit','Flimmer','Duplex','StrawberryPi','Quassel','Argus'}
HOCH={'Eule':264,'Phoenix':264}
def lade(n):
    # Neu gezeichnete Bögen zuerst, sonst bleibt der fertige aus dem Quellcode
    q=Image.open(next(a for a in (*(['neu5/'+{'Maus':'Brie-auf'}.get(n,n)+'.png'] if n in NEU5 else ['technik/'+n+'.png'] if n in TECHNIK else ['neu4/'+n+'.png',f'end/{n}.png']),Q+{'Krebs':'Einsiedlerkrebs','FroschSignal':'Frosch'}.get(n,n)+'.png') if os.path.exists(a))).convert('RGBA');return q if q.width==2016 else q.resize((2016,q.height*2016//q.width),Image.BOX)
def farbe(im,K,S,fest=None):
    r,g,b,a=im.split();m=lambda i:ImageChops.add(ImageChops.add(r.point(lambda v:v*K[i]//255),b.point(lambda v:v*S[i]//255)),g)
    o=Image.merge('RGBA',(m(0),m(1),m(2),a))
    if fest:
        f=fest.split();p=o.split();o=Image.merge('RGBA',[ImageChops.add(p[i],f[i]) for i in range(3)]+[a])
    return o
L=[('Zerberus','Zerberus'),('Katze','Katze'),('Helferlein','Helferlein'),('Maus','Maus'),('Ratte','Ratte'),('Quader','Quader'),('Eule','Eule'),('Maulwurf','Maulwurf'),('Guerteltier','Guerteltier'),('Wildschwein','Wildschwein'),('Krebs','Einsiedlerkrebs'),('FroschSignal','Frosch'),('Phoenix','Phoenix')]+[(n,n) for n in('Glitch','Orbit','Flimmer','Duplex','StrawberryPi','Quassel','Argus')]
sym=Image.new('RGBA',(2016,672));fest=lade('FroschFest');gfest=lade('GlitchFest')
for i,(q,z) in enumerate(L):
    im=lade(q);print(z,im.size)
    if z in('Quader','Frosch'):
        png(im,Q+z+'.png');s=farbe(im,(0x62,0xb2,0x3c),(0x2f,0x74,0x30),fest) if z=='Frosch' else farbe(im,(0x34,0xb6,0xe8),(0x1a,0x5c,0x9c))
    elif z=='Glitch': png(im,Q+z+'.png');s=farbe(im,(0x8b,0xe0,0x4e),(0x4f,0x9e,0x35),gfest)
    else: im.save(Q+z+'.png',optimize=True);s=im
    h=HOCH.get(z,224);sym.paste(s.crop((0,h-224,288,h)),(i%7*288,i//7*224))
png(fest,Q+'FroschFest.png');png(gfest,Q+'GlitchFest.png');sym.save(Q+'Symbole.png',optimize=True)
c=Image.new('RGB',(2016,672+3*230),(143,179,179));c.paste(sym,(0,0),sym)
f=lade('FroschSignal')
for r,(K,S) in enumerate((((0xc6,0x11,0x11),(0x7a,0x08,0x38)),((0xf6,0xf6,0x57),(0xc3,0x88,0x22)),((0x3f,0x47,0x4e),(0x1e,0x1f,0x26)))):
    g=farbe(f,K,S,fest)
    for x,i in enumerate((0,4,10,16,26,28,30)): b=g.crop((i%7*288,i//7*224,i%7*288+288,i//7*224+224));c.paste(b,(x*288,672+r*230),b)
c.save('end/probe.png')
