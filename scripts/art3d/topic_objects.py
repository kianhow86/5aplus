# Glass symbols for the topic cards. usage: obj.py KIND OUT RES SAMPLES BG.png
import sys,math;sys.path.insert(0,'.')
from common import *
from mathutils import Vector
kind,out,res,smp,bg=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
back=kind=='back'
if back:kind='question'
s=reset(936,1200,smp,res);W,H=1.755,2.25
TINT={'question':'#B9FFCB','story':'#FFC9AE','opinion':'#DCC4FF','saying':'#BFE6FF'}[kind]
def rgb(h):return tuple((int(h[i:i+2],16)/255)**2.2 for i in (1,3,5))+(1,)
g=bpy.data.materials.new('glass');g.use_nodes=True;N=g.node_tree.nodes;p=next(x for x in N if x.type=='BSDF_PRINCIPLED')
p.inputs['Base Color'].default_value=rgb(TINT);p.inputs['Roughness'].default_value=.07;p.inputs['IOR'].default_value=1.38;p.inputs['Transmission Weight'].default_value=1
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
else:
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
e=bpy.data.objects.new('e',None);link(e)
for q in parts:q.parent=e
R={'question':(14,-24,-9),'saying':(-12,20,6),'opinion':(10,-22,8),'story':(-46,14,16)}[kind];e.rotation_euler=[math.radians(v) for v in R]
k=1.06 if back else {'question':.73,'saying':.92,'opinion':.84,'story':.82}[kind];e.scale=(k,k,k);e.location=(.02,.10,.55) if back else {'question':(.30,.47,.62),'story':(.07,.50,.62),'opinion':(.16,.50,.62),'saying':(.10,.48,.62)}[kind]
wb=next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND');wc=rgb({'question':'#2FD07A','story':'#FF7A4E','opinion':'#A06BFF','saying':'#3FA0FF'}[kind]);wb.inputs[0].default_value=wc;wb.inputs[1].default_value=.16 if back else .42
s.cycles.max_bounces=14;s.cycles.transmission_bounces=12
# the card itself: a field of light behind the glass
im=bpy.data.images.load(bg);bm=bpy.data.materials.new('bg');bm.use_nodes=True;t=bm.node_tree;t.nodes.clear();o_=t.nodes.new('ShaderNodeOutputMaterial');em=t.nodes.new('ShaderNodeEmission');tx=t.nodes.new('ShaderNodeTexImage');tx.image=im;tx.extension='EXTEND';t.links.new(tx.outputs[0],em.inputs[0]);t.links.new(em.outputs[0],o_.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,-.35));pl=bpy.context.object;pl.scale=(W*1.0,H*1.0,1);pl.data.materials.append(bm)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=H;co=link(bpy.data.objects.new('c',c));co.location=(0,0,9);s.camera=co
light((-2.6,2.8,3.2),(0,.4,.5),1.0,120,'#FFFFFF',sy=3.2)
light((3.0,1.6,2.0),(0,.4,.5),.5,70,'#FFFFFF',sy=3)
light((0,-2.6,1.6),(0,.3,.5),2.4,34,TINT,sy=.6)
light((0,3.4,1.0),(0,.4,.5),3,60,'#FFFFFF',sy=.4)
s.view_settings.view_transform='Standard';s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';s.render.filepath=out;s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
