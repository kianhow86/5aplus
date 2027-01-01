import bpy,math,sys
from mathutils import Vector
def reset(w,h,samples,res=100):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True
    s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.max_bounces=8;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=res
    s.view_settings.view_transform='AgX'
    try:s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e:print(e)
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(.0045,.005,.006,1);bg.inputs[1].default_value=1
    return s
def lin(h):
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (0,2,4)))+(1,)
def mat(n,col,metal=0,rough=.4,coat=0,aniso=0,bump=0,bscale=400):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;p=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value=lin(col);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.12
    if aniso:p.inputs['Anisotropic'].default_value=aniso
    if bump:
        t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bscale;b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.01;nt.links.new(t.outputs[0],b.inputs['Height']);nt.links.new(b.outputs[0],p.inputs['Normal'])
    return m
def light(loc,target,size,power,col='#ffffff',sy=None,cam=False):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.color=lin(col)[:3];l.shape='RECTANGLE';l.size=size;l.size_y=sy or size
    o=bpy.data.objects.new('a',l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=cam;return o
def cam(loc,target,lens,roll=0,fstop=None,focus=None,shift=(0,0)):
    c=bpy.data.cameras.new('c');c.lens=lens;c.shift_x,c.shift_y=shift;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc
    q=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y');o.rotation_euler=q.to_euler();o.rotation_euler.rotate_axis('Z',roll)
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=focus or (Vector(target)-Vector(loc)).length
    bpy.context.scene.camera=o;return o
def lathe(n,prof,m,parent=None,seg=160,smooth=True):
    v=[];f=[];k=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in prof:v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        for j in range(k-1):f.append((i*k+j,((i+1)%seg)*k+j,((i+1)%seg)*k+j+1,i*k+j+1))
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);me.materials.append(m)
    for p in me.polygons:p.use_smooth=smooth
    o.parent=parent;return o
def rnd(pts,r=.03,n=6):
    out=[pts[0]]
    for i in range(1,len(pts)-1):
        p=Vector(pts[i]);a=(Vector(pts[i-1])-p);b=(Vector(pts[i+1])-p);d=min(r,a.length*.45,b.length*.45);A=p+a.normalized()*d;B=p+b.normalized()*d
        for k in range(n+1):
            t=k/n;q=A*(1-t)**2+p*2*t*(1-t)+B*t*t;out.append((q.x,q.y))
    return out+[pts[-1]]
def wires(n,lines,rad,m,parent=None):
    c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=rad;c.bevel_resolution=2;c.resolution_u=1
    for L in lines:
        s=c.splines.new('POLY');s.points.add(len(L)-1)
        for i,p in enumerate(L):s.points[i].co=(*p,1)
    o=bpy.data.objects.new(n,c);bpy.context.collection.objects.link(o);c.materials.append(m);o.parent=parent;return o
