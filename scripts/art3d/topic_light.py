import numpy as np
from PIL import Image
W,H=936,1200;y,x=np.mgrid[0:H,0:W].astype(float);u=x/W;v=y/H
L=lambda h:(np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255)**2.2
g=lambda cx,cy,sx,sy:np.exp(-(((u-cx)/sx)**2+((v-cy)/sy)**2))[...,None]
K={'question':['#02130D','#0A5B3A','#20C46A','#C9F26B','#0B7F86'],'story':['#1C0610','#8E1B3A','#FF5A3C','#FFC46B','#7A1E8C'],'opinion':['#0E0626','#3D1C9E','#8B4DFF','#FF8AD8','#2447E0'],'saying':['#020D22','#0C3E9E','#2490FF','#8AF0FF','#4A3CE0']}
for n,(a,b,c,d,e) in K.items():
    C=np.ones((H,W,3))*L(a)
    for col,w,pos in ((b,.95,(.55,.38,.75,.42)),(e,.85,(.05,.20,.50,.36)),(c,.95,(.68,.34,.42,.26)),(d,.90,(.86,.16,.30,.17)),(e,.35,(.95,.70,.4,.25))):
        m=g(*pos)*w;C=C*(1-m)+L(col)*m
    m=np.clip((v-.50)/.36,0,1)[...,None];m=m*m*(3-2*m)*.80;C=C*(1-m)+L(a)*m
    C=np.clip(C,0,1)**(1/2.2)+np.random.default_rng(1).normal(0,.004,(H,W,1));Image.fromarray((np.clip(C,0,1)*255).astype('uint8')).save('bg-%s.png'%n)

C=np.ones((H,W,3))*L('#050807')
for col,w,pos in (('#0C5B34',.75,(.56,.44,.52,.36)),('#35C56A',.55,(.64,.38,.26,.20)),('#0B6E74',.35,(.2,.3,.4,.3))):
    m=g(*pos)*w;C=C*(1-m)+L(col)*m
C=np.clip(C,0,1)**(1/2.2)+np.random.default_rng(1).normal(0,.004,(H,W,1));Image.fromarray((np.clip(C,0,1)*255).astype('uint8')).save('bg-back.png')
