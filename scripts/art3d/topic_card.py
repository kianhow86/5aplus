# The two sides of a topic card, seen straight on. usage: face.py back|front OUT RES SAMPLES FONT
import sys,math;sys.path.insert(0,'.')
from common import *
side,out,res,smp,font=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
W,H,T,RR=1.755,2.25,.075,.17
s=reset(936,1200,smp,res);F=side=='front'
body=mat('b','#0B3F20' if F else '#07080a',0,.46 if F else .42,0,bump=.14 if F else .16,bscale=240)
next(x for x in body.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value=.22 if F else .16
foil=mat('f','#8FDB62',1,.25);fine=mat('g','#4FA23A',1,.34);edge=mat('e','#6FBF4A',1,.22)
def rr(w,h,r,z=0,notch=0):
    p=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        sx,sy=(1 if cx>0 else -1),(1 if cy>0 else -1)
        for k in range(17):
            if notch:a=math.radians(a0+90-k*90/16+180) if 0 else math.radians(a0+180+ (90-k*90/16));p.append((sx*w/2+notch*math.cos(a),sy*h/2+notch*math.sin(a),z))
            else:a=math.radians(a0+k*90/16);p.append((cx+r*math.cos(a),cy+r*math.sin(a),z))
    return p+[p[0]]
pts=rr(W,H,RR)[:-1];n=len(pts)
me=bpy.data.meshes.new('c');me.from_pydata([(x,y,-T/2) for x,y,_ in pts]+[(x,y,T/2) for x,y,_ in pts],[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
me.materials.append(body);me.materials.append(edge)
for i,p in enumerate(me.polygons):p.material_index=0 if i<2 else 1;p.use_smooth=i>=2
o=bpy.data.objects.new('c',me);bpy.context.collection.objects.link(o);b=o.modifiers.new('b','BEVEL');b.width=.016;b.segments=4;b.limit_method='ANGLE';b.angle_limit=math.radians(50);b.material=1
Z=T/2+.002
def txt(t,size,x,y,rot=0,m=foil):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=bpy.data.fonts.load(font);c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.004;c.bevel_depth=.0035;c.bevel_resolution=3
    q=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(q);q.data.materials.append(m);q.location=(x,y,Z+.003);q.rotation_euler=(0,0,rot)
if F:
    wires('o',[rr(W-.15,H-.15,.1,Z,notch=.13)],.0062,foil);wires('i',[rr(W-.205,H-.205,.1,Z,notch=.13)],.0028,foil)
    # one voice, filling the room: rings from a foil dot (the dot of the question mark on the back)
    iw,ih=W/2-.135,H/2-.135;cx,cy=.5,-.75
    def inside(x,y):
        if abs(x)>iw or abs(y)>ih:return False
        return math.hypot(abs(x)-(W/2-.1025),abs(y)-(H/2-.1025))>.165
    for k in range(26):
        R=.20+k*.083;L=[];cur=[]
        for j in range(1441):
            a=2*math.pi*j/1440;x,y=cx+R*math.cos(a),cy+R*math.sin(a)
            if inside(x,y):cur.append((x,y,Z+.0006))
            elif cur:L.append(cur);cur=[]
        if cur:L.append(cur)
        f=k/25;m=mat('r%d'%k,'#%02X%02X%02X'%tuple(int(p+(q-p)*f**.7) for p,q in zip((0x7C,0xC8,0x55),(0x16,0x50,0x2A))),1,.36)
        wires('r%d'%k,[q for q in L if len(q)>3],.0042-.0018*f,m)
    bpy.ops.mesh.primitive_cylinder_add(radius=.085,depth=.012,vertices=96,location=(cx,cy,Z+.004));d=bpy.context.object;d.data.materials.append(foil);bb=d.modifiers.new('b','BEVEL');bb.width=.005;bb.segments=3
else:
    wires('o',[rr(W-.2,H-.2,RR-.06,Z)],.0075,foil);txt('?',1.95,0,-.02)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=H;co=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(co);co.location=(0,0,9);s.camera=co
light((-2.2,3.2,4.2),(-.2,.5,0),2.2,150 if F else 210,'#F2FFE6',sy=3)
light((-1.5,1.0,7.5),(-.3,.45,0),1.6,120 if F else 90,'#F4FFEA',sy=1.6)
light((3.4,-2.6,2.2),(0,-.4,0),1.2,26,'#D8FFC4',sy=3)
light((-4,0,1),(0,0,0),.6,60,'#E9FFD6',sy=4);light((0,4,1.1),(0,0,0),4,60,'#E9FFD6',sy=.6)
s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';s.render.filepath=out;s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
