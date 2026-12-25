import sys
from PIL import Image
q=Image.open(sys.argv[1]).convert('RGBA');q=q if q.width==2016 else q.resize((2016,q.height*2016//q.width),Image.LANCZOS)
c=Image.new('RGB',q.size,(143,179,179));c.paste(q,(0,0),q);c.save(sys.argv[2])
