# Topic card faces: one field of light per kind of topic. python3 topic_faces.py OUTDIR
import numpy as np,sys
from PIL import Image
W,H=780,1000;R=86.7
y,x=np.mgrid[0:H,0:W].astype(float);u=x/W;v=y/H
qx=np.abs(x-W/2+.5)-(W/2-R);qy=np.abs(y-H/2+.5)-(H/2-R)
d=-(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-R);al=np.clip(d,0,1)
gr=np.random.default_rng(3).normal(0,1,(H,W,1));ang=np.arctan2(y-H/2,x-W/2)
L=lambda h:(np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255)**2.2
g=lambda cx,cy,sx,sy:np.exp(-(((u-cx)/sx)**2+((v-cy)/sy)**2))
def mix(a,b,t):return a*(1-t[...,None])+b*t[...,None]
K={'question':('#06351F','#0B7A3E','#1FB85A','#8BEA5A','#EEFFB0','#04261A','#D9FFC0'),
   'story':('#4A0F1E','#B3263F','#F0523F','#FF9A5C','#FFE3A8','#300914','#FFE0CC'),
   'opinion':('#22104F','#5227B0','#8A4BF2','#D07BFF','#FFC9F2','#170A38','#EBDDFF'),
   'saying':('#062A52','#0B59B8','#1E8CF0','#55C9FF','#CFFBFF','#041C3A','#D3F1FF')}
for n,(a,b,c1,c2,c3,dk,rm) in K.items():
    c=np.ones((H,W,3))*L(a);c=mix(c,L(b),g(.85,.45,.75,.50));c=mix(c,L(c1),.95*g(.30,.95,.85,.42));c=mix(c,L(c2),.92*g(.62,1.06,.62,.28));c=mix(c,L(c3),.92*g(.80,1.12,.38,.19));c=mix(c,L(dk),.55*g(.05,0,.6,.45))
    m=np.exp(-((d-1.6)/1.6)**2)*(.25+.75*np.clip(np.cos(ang+2.2),0,1)**1.5);c=c+L(rm)*(m*.55)[...,None]
    c=np.clip(c,0,1)**(1/2.2)+gr*.0045
    Image.fromarray((np.dstack([np.clip(c,0,1),al])*255+.5).astype('uint8'),'RGBA').save(f'{sys.argv[1]}/topic-{n}.webp',quality=82,method=6)
