# rounded corners and a fine lit edge. usage: fin.py OUTDIR
import numpy as np,sys
from PIL import Image
for k in ('question','story','opinion','saying','back'):
    im=Image.open(f'o-{k}.png').convert('RGB').resize((780,1000),Image.LANCZOS);a=np.asarray(im).astype(float)/255;H,W=a.shape[:2];R=86.7;y,x=np.mgrid[0:H,0:W].astype(float)
    qx=np.abs(x-W/2+.5)-(W/2-R);qy=np.abs(y-H/2+.5)-(H/2-R);d=-(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-R)
    an=np.arctan2(y-H/2,x-W/2);m=(np.exp(-((d-1.7)/1.5)**2)*(.16+.55*np.clip(np.cos(an+2.0),0,1)**2+.35*np.clip(np.cos(an-1.0),0,1)**3))[...,None];a=a+(1-a)*m
    Image.fromarray((np.dstack([np.clip(a,0,1),np.clip(d,0,1)])*255+.5).astype('uint8'),'RGBA').save(f'{sys.argv[1]}/topic-{k}.webp',quality=88,method=6)
