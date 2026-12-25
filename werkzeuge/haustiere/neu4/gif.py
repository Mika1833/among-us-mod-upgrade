import sys
from PIL import Image,ImageDraw,ImageFont
BG=(143,179,179);ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
def b(p):
    q=Image.open(p).convert('RGBA');q=q if q.width==2016 else q.resize((2016,q.height*2016//q.width),Image.LANCZOS)
    return [q.crop((i%7*288,i//7*224,i%7*288+288,i//7*224+224)) for i in range(q.height//224*7)]
def gif(ziel,sp,ms,cols=None):
    cols=cols or len(sp);N=max(len(f) for _,_,f in sp);R=-(-len(sp)//cols);A=[]
    for t in range(N):
        c=Image.new('RGB',(288*cols,254*R),BG);d=ImageDraw.Draw(c)
        for i,(n,q,f) in enumerate(sp):
            x,y=i%cols*288,i//cols*254;e=q[f[t%len(f)]];c.paste(e,(x,y+30),e);d.text((x+150,y+17),n,font=ft,fill=(30,45,50),anchor='mm')
        A.append(c)
    w,h=A[0].size;m=Image.new('RGB',(w,h*5))
    for j in range(5):m.paste(A[(N-1)*j//4],(0,h*j))
    p=m.quantize(250,dither=0);z=[a.quantize(palette=p,dither=0) for a in A]
    z[0].save(ziel,save_all=True,append_images=z[1:],duration=ms,loop=0);print(ziel,N)
O='../../ausgabe/Entwurf-Haustiere/';import os;os.makedirs(O,exist_ok=True)
alt=lambda n:b(f'end/{n}.png');neu=lambda n:b(f'neu4/{n}.png');w=lambda l,k:[x for x in l for _ in range(k)]
def eule():
    a=w([0,0,0,1,2,2,2,2,1,0,0,0,1,2,3,3,3,3,4,5,0,0],2)
    n=[0]*6+[1]*2+[2]*8+[1]*2+[0]*6+[1,1,2,2,28,28,29,29,30,30]+[3]*8+[31,31,32,32,33,33,4,4,5,5]+[0]*6
    a+= [0]*(len(n)-len(a));gif(O+'1-Professor.gif',[('vorher',alt('Eule'),a),('Entwurf',neu('Eule'),n)],90)
def schreck():
    L=[('Cerby','Zerberus'),('Simba','Katze'),('Brie','Maus'),('Splinter','Ratte'),('Professor','Eule'),('Pauli','Maulwurf'),('Dillo','Guerteltier'),('Waddels','Wildschwein'),('Kermy','FroschBlau'),('Ashley','Phoenix')]
    gif(O+'2-Erschrecken.gif',[(n,neu(q),[0]*8+[26,27]*5) for n,q in L],125,5)
def rest():
    k=w(range(8),2)+[8+i%8 for i in range(24)]+[16+i%8 for i in range(16)]+[24]*8+[25]*8
    gif(O+'3-Shelldon-Waddels-Brie.gif',[('Shelldon vorher',alt('Krebs'),k),('Waddels vorher',alt('Wildschwein'),k),('Brie vorher',alt('Maus'),k),('Shelldon Entwurf',neu('Krebs'),k),('Waddels Entwurf',neu('Wildschwein'),k),('Brie Entwurf',neu('Maus'),k)],90,3)
def pauli():
    lauf=[8+(i//2)%8 for i in range(20)];auf=[33,32,31,30,29,28]
    a=w(range(8),2)+[28,29,30,31,32,33]+[9]+lauf+auf+w(range(4),2)
    n=w(range(8),2)+[34,35,36,37,38,39,40]+lauf+auf+w(range(4),2)
    gif(O+'4-Pauli.gif',[('vorher',alt('Maulwurf'),a),('Entwurf',neu('Maulwurf'),n)],85)
ASCHE=[28,29,30,31,32,33,32,33,34,35,36,37,38,39,39,39,40,40,40,39,39,40,40,39,41,42,43,43,44,45,46,47,47,48,49,49,49,49,49,50,51,52,53,50,51,52,53,54,55,56,57,58,59,60,61,62,63]
def ashley():
    T=1/12;alte=[28,28,28,29,29,30,30,31,31,32,32,33,33,33,34,34,34,34,34,33,33,35,35,34,34,35,35,36,36,37,37,37,38,38,38,38,38,39,39,39,39,40,40,41,41]
    n=[0]*6+ASCHE+w(range(8),2);a=[0]*6+[alte[int(i*T*7.7)] if i*T*7.7<len(alte) else (i//2)%8 for i in range(len(n)-6)]
    gif(O+'5-Ashley.gif',[('vorher',alt('Phoenix'),a),('Entwurf',neu('Phoenix'),n)],80)
def brie():
    k=w(range(8),2)+[8+i%8 for i in range(32)]+[16+i%8 for i in range(16)]+[24]*8
    gif(O+'6-Brie-Varianten.gif',[('A: im Maul',neu('Brie-maul'),k),('B: auf dem Kopf',neu('Brie-kopf'),k),('C: auf zwei Beinen',neu('Brie-auf'),k)],85)
def letzte():
    k=w(range(8),2)+[8+i%8 for i in range(24)]+[16+i%8 for i in range(16)]+[24]*8
    d=w(range(8),2)+[28,29,30,31,32,33]+[8+i%8 for i in range(18)]+[33,32,31,30,29,28]+[16+i%8 for i in range(16)]+[24]*8
    gif(O+'7-Brie-Simba-Dillo.gif',[('Brie',neu('Brie-auf'),k),('Simba',neu('Katze'),k),('Dillo',neu('Guerteltier'),d)],85)
globals()[sys.argv[1]]()
