"""Stellt Figuren aus Bildschirmfotos vom Among-Us-Menü frei. Aufruf: freistellen.py <Ziel.png> <Quelle> [Schwelle]"""
import sys
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
bild=Image.open(sys.argv[2]).convert('RGB'); a=np.asarray(bild).astype(float); h,w,_=a.shape
grenze=float(sys.argv[3]) if len(sys.argv)>3 else 20
y,x=np.mgrid[0:h,0:w]; y=y/h-.5; x=x/w-.5
form=np.stack([np.ones_like(x),x,y,x*x,x*y,y*y],-1)
rand=np.zeros((h,w),bool); rand[:6]=rand[-6:]=rand[:,:6]=rand[:,-6:]=True
# Der Hintergrund ist ein weicher Farbverlauf. Erst vom Rand schätzen, dann mit allem, was dazu passt, nachbessern.
for _ in range(6):
    k=np.linalg.lstsq(form[rand],a[rand],rcond=None)[0]; abstand=np.abs(a-form@k).max(-1)
    l,n=nd.label(abstand<grenze); aussen=np.isin(l,np.setdiff1d(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])),[0])); rand=aussen
l,n=nd.label(~aussen); figur=l==1+int(np.argmax(nd.sum(~aussen,l,range(1,n+1))))
figur=nd.binary_opening(figur,iterations=2)
m=Image.fromarray((figur*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))
o=bild.convert('RGBA'); o.putalpha(m); o=o.crop(o.getbbox()); o.save(sys.argv[1],optimize=True); print(sys.argv[1],o.size)
