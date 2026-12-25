"""Misst den leeren Rand um die Bilder jedes Bogens und schreibt ihn nach Raender.cs. Läuft bei jedem bau.sh."""
import glob,os
from PIL import Image
Q=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../tor-bugfix/bugfix/quellcode/')
FLUG={'Eule','Phoenix'} # 264 statt 224 hoch, siehe Flughoehe in Haustier.cs
z=[]
for f in sorted(glob.glob(Q+'*.png')):
    n=os.path.basename(f)[:-4]; h=264 if n in FLUG else 224
    if n in('FroschFest','GlitchFest'): continue # gehören zu Frosch und Glitch, gleicher Umriss
    a=Image.open(f).convert('RGBA').getchannel('A').point(lambda v:255 if v else 0)
    assert a.width==7*288 and a.height%h==0,(n,a.size)
    r=[288,h,288,h]
    for y in range(0,a.height,h):
        for x in range(0,a.width,288):
            b=a.crop((x,y,x+288,y+h)).getbbox()
            if b: r=[min(p) for p in zip(r,(b[0],b[1],288-b[2],h-b[3]))]
    # Zwei Pixel Luft bleiben, sonst hätten die Kanten harte Stufen.
    l,o,re,u=(max(0,v-2) for v in r)
    z.append(f'        ["{n}.png"] = ({l}, {u}, {re}, {o}),\n')
s='''namespace TorBugfix;

/// <summary>Erzeugt von werkzeuge/haustiere/raender.py, nicht von Hand ändern. Leerer Rand um alle Bilder eines Bogens.</summary>
internal static class Raender
{
    internal static readonly Dictionary<string, (int Links, int Unten, int Rechts, int Oben)> Von = new()
    {
'''+''.join(z)+'    };\n}\n'
if not os.path.exists(Q+'Raender.cs') or open(Q+'Raender.cs',encoding='utf-8').read()!=s: open(Q+'Raender.cs','w',encoding='utf-8').write(s)
