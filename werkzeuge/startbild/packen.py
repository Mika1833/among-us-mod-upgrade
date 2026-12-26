"""Packt Tiere und Figuren für den Startbildschirm in einen Bogen: 6 Felder je Zeile zu 304 x 304. Ziel: werkzeuge/probebau/extra/Startbild.png"""
import os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__))+'/'; Q=H+'../../tor-bugfix/bugfix/quellcode/'; FELD=304
def tier(n,hoch=224,nr=0,farbe=None):
    o=(nr%7*288,nr//7*hoch,nr%7*288+288,nr//7*hoch+hoch); i=Image.open(Q+n+'.png').convert('RGBA').crop(o)
    if farbe: # Signalfarben wie in Farbbild.cs
        (k,s),p=farbe,i.load(); fest=Image.open(Q+n+'Fest.png').convert('RGBA').crop(o).load() if n in('Frosch','Glitch') else None
        for y in range(i.height):
            for x in range(i.width):
                r,w,b,a=p[x,y]
                if a: p[x,y]=(*(min(255,(r*k[j]+b*s[j])//255+w+(fest[x,y][j] if fest else 0)) for j in range(3)),a)
    # Nur das Tier selbst, ohne Schatten und Lichtstrahl, die sind halb durchsichtig
    a=np.array(i); fest=a[:,:,3]>140; l,n=nd.label(fest); k=l==1+int(np.argmax(nd.sum(fest,l,range(1,n+1))))
    a[~nd.binary_dilation(k,iterations=2)]=0; i=Image.fromarray(a)
    return i.crop(i.getbbox())
ORANGE,PINK,GRUEN,TUERKIS=((240,125,13),(180,62,21)),((237,84,186),(171,43,173)),((80,239,57),(21,168,66)),((56,254,220),(36,168,190))
bilder=[(tier(n),230) for n in ('Zerberus','Katze','Helferlein','Maus','Ratte','Maulwurf','Guerteltier','Wildschwein','Einsiedlerkrebs')]
bilder+=[(tier('Eule',264,8),230),(tier('Phoenix',264,8),230)]
bilder+=[(tier('Frosch',224,0,ORANGE),190),(tier('Frosch',224,0,GRUEN),190),(tier('Quader',224,0,PINK),160),(tier('Quader',224,0,TUERKIS),160)]
bilder+=[(tier('Glitch',224,0,((139,224,78),(79,158,53))),200)]+[(tier(n),g) for n,g in (('Orbit',240),('Flimmer',200),('Duplex',210),('StrawberryPi',190),('Quassel',210),('Argus',180))]
bilder+=[(Image.open(H+'figuren/'+f+'.png').convert('RGBA'),288) for f in ('fuchs','zylinder','muetze','bandana','augen','lorbeer','hexe','bart','party','katze','burger','klauen','helm','weinglas')]
z=-(-len(bilder)//6); bogen=Image.new('RGBA',(6*FELD,z*FELD))
for nr,(b,gross) in enumerate(bilder):
    s=gross/max(b.size); b=b.resize((round(b.width*s),round(b.height*s)),Image.LANCZOS)
    bogen.alpha_composite(b,(nr%6*FELD+(FELD-b.width)//2,nr//6*FELD+(FELD-b.height)//2))
bogen.save(H+'../probebau/extra/Startbild.png',optimize=True); print(len(bilder),'Bilder',bogen.size)
