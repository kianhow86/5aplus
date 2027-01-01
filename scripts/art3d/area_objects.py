# Glass objects for every area of the app. usage: area.py KIND icon|tile|hero OUT.png SAMPLES
import sys,math;sys.path.insert(0,'.')
from common import *
from mathutils import Vector
kind,shape,out,smp=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4])
s=reset(936,1200,smp,100)
TINT='#FFFFFF'
def rgb(h):return tuple((int(h[i:i+2],16)/255)**2.2 for i in (1,3,5))+(1,)
g=bpy.data.materials.new('glass');g.use_nodes=True;N=g.node_tree.nodes;p=next(x for x in N if x.type=='BSDF_PRINCIPLED')
p.inputs['Base Color'].default_value=(1,1,1,1);p.inputs['Roughness'].default_value=.07;p.inputs['IOR'].default_value=1.38;p.inputs['Transmission Weight'].default_value=1
p.inputs['Coat Weight'].default_value=.6;p.inputs['Coat Roughness'].default_value=.02
def link(o):bpy.context.collection.objects.link(o);return o
def tube(pts,r,radii=None,name='t'):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=14;c.use_fill_caps=True;c.resolution_u=24
    sp=c.splines.new('POLY');sp.points.add(len(pts)-1)
    for i,q in enumerate(pts):sp.points[i].co=(*q,1);sp.points[i].radius=radii[i] if radii else 1
    return link(bpy.data.objects.new(name,c))
def fuse(objs,voxel=.012,smooth=14):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.convert(target='MESH');bpy.ops.object.join();o=bpy.context.object
    m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=voxel;m.use_smooth_shade=True
    k=o.modifiers.new('s','SMOOTH');k.factor=.6;k.iterations=smooth
    o.data.materials.clear();o.data.materials.append(g);return o
def ball(x,y,z,r,sx=1,sy=1,sz=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40,radius=r,location=(x,y,z));o=bpy.context.object;o.scale=(sx,sy,sz);return o
def slab(pts,t,b):
    n=len(pts);me=bpy.data.meshes.new('s');me.from_pydata([(x,y,-t/2) for x,y in pts]+[(x,y,t/2) for x,y in pts],[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
    return link(bpy.data.objects.new('s',me))
arc=lambda cx,cy,r,a0,a1,n=60:[(cx+r*math.cos(math.radians(a0+(a1-a0)*i/n)),cy+r*math.sin(math.radians(a0+(a1-a0)*i/n)),0) for i in range(n+1)]
if kind=='question':
    a=arc(0,.30,.36,172,-58);x,y,_=a[-1]
    # ease from the bowl into the stem
    b=[];P0,P1,P2,P3=(x,y),(x-.13,y-.08),(0,-.14),(0,-.34)
    for i in range(1,31):
        t=i/30;b.append(tuple((1-t)**3*P0[k]+3*(1-t)**2*t*P1[k]+3*(1-t)*t*t*P2[k]+t**3*P3[k] for k in (0,1))+(0,))
    L=a+b;o=[tube(L,.155),ball(*L[0],.155),ball(*L[-1],.155)];m=fuse(o);d=ball(0,-.73,0,.185);d.data.materials.append(g);bpy.ops.object.shade_smooth();parts=[m,d]
elif kind=='saying':
    parts=[]
    for dx in (-.36,.36):
        q=[];rad=[]
        for i in range(61):
            t=i/60;a=math.radians(196-112*t);q.append((dx+.27+.43*math.cos(a),-.17+.60*math.sin(a),0));rad.append(1-.74*t**1.25)
        parts.append(fuse([ball(dx-.01,-.24,0,.285),tube(q,.235,rad),ball(*q[-1],.235*rad[-1]),ball(*q[0],.235)],.011,40))
elif kind=='opinion':
    pts=[];w,h,r=1.28,.98,.40
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for k in range(25):a=math.radians(a0+k*90/24);pts.append((cx+r*math.cos(a),cy+r*math.sin(a)+.1))
        if a0==180:pts+=[(-.2,-h/2+.1),(-.33,-h/2-.16),(-.40,-h/2-.27),(-.28,-h/2-.27),(0,-h/2-.12),(.14,-h/2+.1)]
    parts=[fuse([slab(pts,.34,.1)],.014,46)]
    for i in (-1,0,1):
        d=ball(i*.31,.1,.17,.088);e=bpy.data.materials.get('dot') or bpy.data.materials.new('dot');e.use_nodes=True;q=next(x for x in e.node_tree.nodes if x.type=='BSDF_PRINCIPLED');q.inputs['Base Color'].default_value=(1,1,1,1);q.inputs['Roughness'].default_value=.18;q.inputs['Emission Color'].default_value=(1,.96,1,1);q.inputs['Emission Strength'].default_value=.55;d.data.materials.append(e);bpy.ops.object.shade_smooth();parts.append(d)
elif kind=='story':
    parts=[]
    for sg in (-1,1):   # an open book: two thick pages lifting from the spine
        n=40;t=.2;V=[];F=[];yy=(-.56,.56)
        prof=[(sg*(.02+.80*i/n),.34*math.sin(math.pi*min(1,(i/n)*.9+.02))**.8-.18*(i/n)) for i in range(n+1)]
        for y in yy:
            for z0 in (0,-t):V+=[(x,y,z+z0) for x,z in prof]
        m=n+1;ix=lambda a,b,i:(a*2+b)*m+i
        for i in range(n):
            F+=[(ix(0,0,i),ix(0,0,i+1),ix(1,0,i+1),ix(1,0,i)),(ix(0,1,i),ix(1,1,i),ix(1,1,i+1),ix(0,1,i+1)),(ix(0,0,i),ix(0,1,i),ix(0,1,i+1),ix(0,0,i+1)),(ix(1,0,i),ix(1,0,i+1),ix(1,1,i+1),ix(1,1,i))]
        for i in (0,n):F.append((ix(0,0,i),ix(1,0,i),ix(1,1,i),ix(0,1,i)))
        me=bpy.data.meshes.new('p');me.from_pydata(V,[],F);me.update();parts.append(fuse([link(bpy.data.objects.new('p',me))],.013,70))

elif kind=='mic':
    d=ball(0,.52,0,.40);d.data.materials.append(g);bpy.ops.object.shade_smooth()
    r=tube(arc(0,0,.34,0,360),.085);r.rotation_euler=(math.pi/2,0,0);r.location=(0,.13,0);r=fuse([r],.012,10)
    h=fuse([tube([(0,.06-.9*i/30,0) for i in range(31)],.31,[1-.38*i/30 for i in range(31)]),ball(0,-.84,0,.192)],.012,16);parts=[d,r,h]
elif kind=='list':
    parts=[]
    for i,w in enumerate((.95,.68,.42)):
        y=.46-.46*i;parts.append(fuse([tube([(-.36,y,0),(-.36+w,y,0)],.155),ball(-.36,y,0,.155),ball(-.36+w,y,0,.155)],.011,10));d=ball(-.74,y,0,.155);d.data.materials.append(g);bpy.ops.object.shade_smooth();parts.append(d)
elif kind=='case':
    def rr(w,h,r,cy=0):
        o=[]
        for cx,cz,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
            for k in range(17):a=math.radians(a0+k*90/16);o.append((cx+r*math.cos(a),cz+r*math.sin(a)+cy))
        return o
    b=fuse([slab(rr(1.5,1.02,.26,-.12),.46,.1)],.014,26);hd=fuse([tube([(-.32,.36,0),(-.32,.52,0)]+arc(-.16,.56,.16,180,90,16)+arc(.16,.56,.16,90,0,16)+[(.32,.36,0)],.085)],.011,10)
    l=fuse([tube([(-.17,-.10,.26),(.17,-.10,.26)],.085),ball(-.17,-.10,.26,.085),ball(.17,-.10,.26,.085)],.01,6);parts=[b,hd,l]
elif kind=='check':
    P=[(-.62,-.02,0),(-.18,-.46,0),(.66,.50,0)];parts=[fuse([tube(P[:2],.2),tube(P[1:],.2)]+[ball(*q,.2) for q in P],.012,16)]
elif kind=='clock':
    r=fuse([tube(arc(0,-.08,.62,0,360,120),.15)],.012,8);t=fuse([tube([(0,.66,0),(0,.86,0)],.12),ball(0,.86,0,.12)],.011,8)
    n=fuse([tube([(0,-.08,0),(0,.26,0)],.085),tube([(0,-.08,0),(.24,-.08,0)],.085),ball(0,-.08,0,.1),ball(0,.26,0,.085),ball(.24,-.08,0,.085)],.01,8);parts=[r,t,n]
elif kind=='people':
    parts=[]
    for x,z,k in ((.42,-.42,.86),(-.24,.22,1.0)):
        a=ball(x,.33*k,z,.31*k);a.data.materials.append(g);bpy.ops.object.shade_smooth();n=24;pr=[(x+.50*k*math.cos(math.radians(180*i/n)),-.56*k+.52*k*math.sin(math.radians(180*i/n))) for i in range(n+1)]
        parts+=[a,fuse([slab(pr,.44*k,.1)],.014,30)]
elif kind=='flag':
    po=fuse([tube([(-.5,-.86,0),(-.5,.78,0)],.095),ball(-.5,.78,0,.13),ball(-.5,-.86,0,.095)],.011,8);n=36;V=[];F=[]
    for i in range(n+1):
        t=i/n;x=-.44+1.16*t;z=.17*math.sin(t*math.pi*2)
        for y,zz in ((.70-.05*t,.1),(-.06+.05*t,.1),(-.06+.05*t,-.1),(.70-.05*t,-.1)):V.append((x,y,z+zz))
    for i in range(n):
        for k in range(4):F.append((i*4+k,i*4+(k+1)%4,(i+1)*4+(k+1)%4,(i+1)*4+k))
    F+=[(3,2,1,0),(n*4,n*4+1,n*4+2,n*4+3)];me=bpy.data.meshes.new('f');me.from_pydata(V,[],F);bm_=__import__('bmesh').new();bm_.from_mesh(me);__import__('bmesh').ops.recalc_face_normals(bm_,faces=bm_.faces);bm_.to_mesh(me);parts=[po,fuse([link(bpy.data.objects.new('f',me))],.013,24)]
elif kind=='layers':
    parts=[]
    for z in (-.36,0,.36):
        o=[];w=1.16;r=.24
        for cx,cy,a0 in ((w/2-r,w/2-r,0),(-w/2+r,w/2-r,90),(-w/2+r,-w/2+r,180),(w/2-r,-w/2+r,270)):
            for k in range(17):a=math.radians(a0+k*90/16);o.append((cx+r*math.cos(a),cy+r*math.sin(a)))
        b=slab(o,.17,.1);b.rotation_euler=(0,0,math.pi/4);b.location=(0,0,z);parts.append(fuse([b],.013,10))
elif kind=='cup':
    pr=[(.0,-.80),(.40,-.80),(.42,-.66),(.20,-.60),(.10,-.46),(.10,-.28),(.30,-.16),(.47,.10),(.52,.42),(.54,.66),(.46,.68),(.42,.42),(.34,.12),(.0,.0)];n=72;V=[];F=[]
    for j in range(n):
        a=2*math.pi*j/n
        for r,y in pr:V.append((max(r,.001)*math.cos(a),y,max(r,.001)*math.sin(a)))
    m=len(pr)
    for j in range(n):
        for i in range(m-1):F.append((j*m+i,j*m+i+1,((j+1)%n)*m+i+1,((j+1)%n)*m+i))
    me=bpy.data.meshes.new('c');me.from_pydata(V,[],F);bm_=__import__('bmesh').new();bm_.from_mesh(me);__import__('bmesh').ops.remove_doubles(bm_,verts=bm_.verts,dist=.004);__import__('bmesh').ops.recalc_face_normals(bm_,faces=bm_.faces);bm_.to_mesh(me)
    parts=[fuse([link(bpy.data.objects.new('c',me))],.012,10)]
    for sg in (-1,1):parts.append(fuse([tube([(sg*(.50+.30*math.sin(math.radians(a))),.52-.50*(a/180),0) for a in range(0,181,6)],.075)],.01,6))
elif kind=='sprout':
    st=fuse([tube([(.06*math.sin(i/30*3),-.86+1.0*i/30,0) for i in range(31)],.10),ball(0,-.86,0,.1)],.011,8);parts=[st]
    for sg,ang,k in ((-1,34,1),(1,40,.86)):
        b=ball(0,0,0,.44*k,1,.52,.42);b.location=(sg*.40*k,.30+.04*sg,0);b.rotation_euler=(0,0,sg*math.radians(ang));parts.append(fuse([b],.012,6))
e=bpy.data.objects.new('e',None);link(e)
for q in parts:q.parent=e
PAL={'question':('#02130D','#0A5B3A','#20C46A','#C9F26B','#0B7F86'),'story':('#1C0610','#8E1B3A','#FF5A3C','#FFC46B','#7A1E8C'),'opinion':('#0E0626','#3D1C9E','#8B4DFF','#FF8AD8','#2447E0'),'mic':('#0E0626','#3A1C9A','#8450FF','#FF9AE0','#2A3FE0'),'list':('#020D22','#0C3E9E','#2490FF','#8AF0FF','#4A3CE0'),'case':('#1A0A04','#8A3410','#FF7A2E','#FFD27A','#9A1F4A'),'check':('#03151A','#0B5F72','#1FC3C9','#B6FFE2','#1F5BD0'),'clock':('#1A0E02','#8A5208','#FFAE2E','#FFF0A0','#C2481A'),'people':('#1A0612','#8C1B55','#FF5C97','#FFC0B0','#6A25C0'),'flag':('#04140A','#15602E','#45C95A','#E6F57A','#0B7F6A'),'layers':('#050B24','#1C3AA0','#4F7BFF','#A8D8FF','#7A3CE0'),'cup':('#1A1002','#8A5E08','#FFC02E','#FFF3B0','#C26A12'),'sprout':('#03160E','#0C6A48','#2FD69A','#D2FF9A','#0B7FA0')}[kind]
import numpy as np
W,H={'icon':(2.3,2.3),'tile':(2.72,1.79),'hero':(3.3,2.1),'tall':(2.35,2.5)}[shape];PX={'icon':(384,384),'tile':(700,461),'hero':(1080,687),'tall':(1170,1245)}[shape]
s.render.resolution_x,s.render.resolution_y=PX;s.render.resolution_percentage=100
px,py={'icon':(0,0),'tile':(.74,.20),'hero':(.84,.14),'tall':(.02,.12)}[shape];cu,cv=.5+px/W,.5-py/H
yy,xx=np.mgrid[0:PX[1],0:PX[0]].astype(float);u=xx/PX[0];v=yy/PX[1];asp=W/H
lin=lambda h:np.array(rgb(h)[:3]);gg=lambda cx,cy,sx,sy:np.exp(-(((u-cx)/sx)**2+((v-cy)/sy)**2))[...,None]
C=np.ones((PX[1],PX[0],3))*lin(PAL[0]);sc=1.0 if shape=='icon' else .9
for col,w,pos in ((PAL[1],.95,(cu,cv+.05,.8*sc,.62)),(PAL[4],.85,(cu-.5,cv-.25,.5,.5)),(PAL[2],.95,(cu+.05,cv,(.62 if shape=='icon' else .42)*sc,.55 if shape=='icon' else .38)),(PAL[3],.34 if shape=='icon' else .9,(cu+.2,cv-.24,.28*sc,.24)),(PAL[4],.4,(cu+.45,cv+.4,.4,.3))):
    m=gg(*pos)*w;C=C*(1-m)+lin(col)*m
if shape=='tall':
    BK=lin('#0A0B0E');m=np.clip((v-.62)/.36,0,1)[...,None];m=m*m*(3-2*m);C=C*(1-m)+BK*m
elif shape!='icon':
    m=np.clip((v-.42)/.42,0,1)[...,None];m=m*m*(3-2*m)*.74;C=C*(1-m)+lin(PAL[0])*m
    if shape=='hero':m=np.clip((.62-u)/.5,0,1)[...,None]*.62;C=C*(1-m)+lin(PAL[0])*m
bg=bpy.data.images.new('bg',PX[0],PX[1],float_buffer=True);bg.colorspace_settings.name='Linear Rec.709';bg.pixels.foreach_set(np.dstack([C,np.ones(C.shape[:2])])[::-1].astype('f').ravel())
TINT=tuple(.72+.28*c**.5 for c in rgb(PAL[3])[:3])+(1,);p.inputs['Base Color'].default_value=TINT
if shape=='icon':
    p.inputs['Base Color'].default_value=tuple(.86+.14*c**.5 for c in rgb(PAL[3])[:3])+(1,);p.inputs['Transmission Weight'].default_value=.80;p.inputs['Roughness'].default_value=.09;p.inputs['Emission Color'].default_value=(1,1,1,1);p.inputs['Emission Strength'].default_value=.05
R={'question':(14,-24,-9),'story':(-46,14,16),'opinion':(10,-22,8),'mic':(18,-20,-30),'list':(12,-26,6),'case':(16,-26,7),'check':(12,-24,4),'clock':(14,-26,-8),'people':(14,-18,0),'flag':(8,-22,-8),'layers':(-60,0,0),'cup':(20,-16,-8),'sprout':(10,-22,-6)}[kind];e.rotation_euler=[math.radians(v) for v in R]
k={'question':.86,'story':1.0,'opinion':.98,'mic':.92,'list':.92,'case':1.0,'check':1.05,'clock':.90,'people':1.0,'flag':.92,'layers':1.06,'cup':.98,'sprout':.92}[kind]*{'icon':1.14,'tile':.66,'hero':.98,'tall':.98}[shape]
off={'mic':(0,.0),'story':(0,.04),'people':(0,.08),'sprout':(0,.14),'opinion':(0,.06)}.get(kind,(0,0));e.scale=(k,k,k);e.location=(px+off[0]*k,py+off[1]*k,.62)
wb=next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND');wb.inputs[0].default_value=rgb(PAL[2]);wb.inputs[1].default_value=.42
s.cycles.max_bounces=14;s.cycles.transmission_bounces=12;s.cycles.samples=smp
bm=bpy.data.materials.new('bg');bm.use_nodes=True;t=bm.node_tree;t.nodes.clear();o_=t.nodes.new('ShaderNodeOutputMaterial');em=t.nodes.new('ShaderNodeEmission');tx=t.nodes.new('ShaderNodeTexImage');tx.image=bg;tx.extension='EXTEND';t.links.new(tx.outputs[0],em.inputs[0]);t.links.new(em.outputs[0],o_.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,-.35));pl=bpy.context.object;pl.scale=(W,H,1);pl.data.materials.append(bm)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(W,H);co=link(bpy.data.objects.new('c',c));co.location=(0,0,9);s.camera=co
T='#%02X%02X%02X'%tuple(int(255*x) for x in TINT[:3])
light((px-2.6,py+2.4,3.2),(px,py,.5),1.0,120,'#FFFFFF',sy=3.2);light((px+3,py+1.2,2.0),(px,py,.5),.5,70,'#FFFFFF',sy=3);light((px,py-3,1.6),(px,py,.5),2.4,34,T,sy=.6);light((px,py+3,1.0),(px,py,.5),3,60,'#FFFFFF',sy=.4)
s.view_settings.view_transform='Standard';s.render.film_transparent=False;s.render.image_settings.color_mode='RGB';s.render.filepath=out;s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
