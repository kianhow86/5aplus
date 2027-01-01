import sys,math;sys.path.insert(0,'.')
from common import *
out,res,smp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
s=reset(1170,1290,smp,res)
gold=mat('gold','#E8B54A',1,.2);gold2=mat('gold2','#F0BE55',1,.26);black=mat('black','#101114',.35,.42,.25,bump=.12,bscale=260);foam=mat('foam','#060607',0,.95)
root=bpy.data.objects.new('r',None);bpy.context.collection.objects.link(root)
R=1.0
def dome(a,b):
    r=math.hypot(a,b);th=r*math.pi/2;ph=math.atan2(b,a);k=1
    return Vector((math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),math.cos(th)))
N=27;sp=1/N;amp=.0125;L=[]
for ax in (0,1):
    for i in range(-N,N+1):
        x=i*sp;ext=math.sqrt(max(0,1.0-x*x))
        if ext<.05:continue
        pts=[];M=int(ext/sp*4)
        for j in range(-M,M+1):
            t=j/M*ext;k=t/sp;off=amp*math.cos(math.pi*k)*(1 if i%2 else -1)*(1 if ax else -1)
            p=dome(x,t) if ax else dome(t,x);pts.append(tuple(p*(R+off)))
        L.append(pts)
wires('dome',L,.0115,gold2,root)
# lower basket
def low(z):  # z 0..1 -> radius
    return R*(1-.34*z**1.7)
H=1.02;K=84;L=[]
for sgn in (1,-1):
    for i in range(K):
        a0=2*math.pi*i/K;pts=[]
        for j in range(0,121):
            z=j/120;a=a0+sgn*z*1.12;off=amp*math.cos(z*1.12*2/(2*math.pi/K)*math.pi/1+ (0 if sgn>0 else math.pi))
            r=low(z)+off;pts.append((r*math.cos(a),r*math.sin(a),-.0-z*H))
        L.append(pts)
wires('bask',L,.0115,gold2,root)
lathe('foam',[(0.001,.955)]+[(.955*math.sin(t*math.pi/2/24),.955*math.cos(t*math.pi/2/24)) for t in range(1,25)]+[(low(z/20)-.045,-z/20*H) for z in range(1,21)],foam,root)
lathe('band',rnd([(.97,.1),(1.045,.1),(1.06,.07),(1.06,-.07),(1.045,-.1),(.97,-.1)],.02),gold,root)
b=low(1)
lathe('collar',rnd([(b-.06,-.98),(b+.035,-.98),(b+.05,-1.02),(b+.05,-1.16),(b+.02,-1.2),(b-.06,-1.2)],.02),gold,root)
lathe('body',rnd([(b-.1,-1.19),(b+.0,-1.19),(b+.015,-1.24),(b-.03,-1.75),(.5,-3.2),(.43,-7),(0.001,-7)],.05),black,root)
lathe('ring2',rnd([(.5,-2.62),(.565,-2.62),(.565,-2.69),(.5,-2.69)],.012),gold,root)
root.rotation_euler=(math.radians(34),math.radians(0),math.radians(0))
root.rotation_euler=Vector((.07,-.46,1)).to_track_quat('Z','Y').to_euler()
T=(.02,0,-.9)
cam((0,-13,.9),T,92,fstop=1.1,focus=12.3,shift=(0.02,-.02))
light((-3,-3,5.5),(0,0,0),3,430,'#FFF3DC')
light((-5,1.8,.5),(0,0,-.6),1.0,560,'#FFE2A8',sy=6)
light((5,2.2,.2),(0,0,-.8),.9,560,'#FFE2A8',sy=6)
light((4.5,1.2,-3.5),(0,-.5,-3.2),.8,420,'#DCE6FF',sy=5)
light((-4.5,.6,-3.5),(0,-.5,-3.2),.8,200,'#FFF0D0',sy=5)
light((1,-7,-4),(0,0,0),4,22,'#FFE9C4')
s.render.film_transparent=True;s.render.image_settings.color_mode="RGBA";s.render.filepath=out;s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
