import sys,math,random,glob;sys.path.insert(0,'.')
from common import *
out,res,smp,font=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
s=reset(1038,948,smp,res)
blk=mat('blk','#07080a',0,.42,0,bump=.16,bscale=240);foil=mat('foil','#6FBF4A',1,.22);foil2=mat('foil2','#86D65A',1,.27,bump=.05,bscale=500)
next(x for x in blk.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value=.16
W,H,T,RR=1.6,2.25,.075,.19
def card(loc,rot,q=False):
    import bmesh
    pts=[]
    for cx,cy,a0 in ((W/2-RR,H/2-RR,0),(-W/2+RR,H/2-RR,90),(-W/2+RR,-H/2+RR,180),(W/2-RR,-H/2+RR,270)):
        for k in range(13):
            a=math.radians(a0+k*7.5);pts.append((cx+RR*math.cos(a),cy+RR*math.sin(a)))
    n=len(pts);v=[(x,y,-T/2) for x,y in pts]+[(x,y,T/2) for x,y in pts]
    f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    me=bpy.data.meshes.new('c');me.from_pydata(v,[],f);me.materials.append(blk);me.materials.append(foil)
    for i,p in enumerate(me.polygons):p.material_index=0 if i<2 else 1;p.use_smooth=i>=2
    o=bpy.data.objects.new('c',me);bpy.context.collection.objects.link(o);b=o.modifiers.new('b','BEVEL');b.width=.007;b.segments=3;b.limit_method='ANGLE';b.angle_limit=math.radians(50)
    o.location=loc;o.rotation_euler=rot
    fr_on=True
    if q:
        fo=bpy.data.fonts.load(font);t=bpy.data.curves.new('q','FONT');t.body='?';t.font=fo;t.size=2.05;t.align_x='CENTER';t.align_y='CENTER';t.extrude=.004;t.bevel_depth=.004;t.bevel_resolution=3
        to=bpy.data.objects.new('q',t);bpy.context.collection.objects.link(to);to.data.materials.append(foil2);to.parent=o;to.location=(0,-.02,T/2+.006)
    if fr_on:
        fr=[]
        iw,ih,ir=W-.2,H-.2,RR-.06
        for cx,cy,a0 in ((iw/2-ir,ih/2-ir,0),(-iw/2+ir,ih/2-ir,90),(-iw/2+ir,-ih/2+ir,180),(iw/2-ir,-ih/2+ir,270)):
            for k in range(13):
                a=math.radians(a0+k*7.5);fr.append((cx+ir*math.cos(a),cy+ir*math.sin(a),0))
        w=wires('fr',[fr+[fr[0]]],.007,foil2,o);w.location=(0,0,T/2+.002)
    return o
from mathutils import Matrix,Euler
def place(o,loc,yaw,pitch,roll):
    o.matrix_world=Matrix.Translation(loc)@Matrix.Rotation(math.radians(yaw),4,'Z')@Matrix.Rotation(math.radians(90+pitch),4,'X')@Matrix.Rotation(math.radians(roll),4,'Z')
A=(30,-16)
for i,(x,y,z,r) in enumerate([(0,0,0,11),(.30,.50,.03,-9),(.60,1.0,-.03,-29)]):
    o=card((0,0,0),(0,0,0),i==0);bpy.context.view_layer.update();place(o,(x,y,z),A[0],A[1],r)
T0=(.0,0,-.28)
cam((0,-11,.3),T0,100,fstop=.8,focus=10.75,shift=(-.145,-.085))
# key: big soft box seen as a falling-off sheen on the card face
n=(Matrix.Rotation(math.radians(A[0]),3,'Z')@Matrix.Rotation(math.radians(90+A[1]),3,'X'))@Vector((0,0,1))
vd=Vector((0,-1,.03)).normalized();rd=(2*n.dot(vd)*n-vd).normalized()
side=Vector((0,0,1));L=rd*7+side*2.3+Vector((-1.2,0,0))
light(tuple(L),(0,0,.2),3.0,260,'#F2FFE6',sy=3.0)
light((-4.5,1.6,1.5),(0,0,0),.7,300,'#E9FFD6',sy=5)
light((5,3.5,3.5),(.5,.6,0),1.2,700,'#E9FFD6',sy=5)
light((.5,1,6),(.2,.2,0),3,160,'#ffffff',sy=1)
light((0,-6,-5),(0,0,0),4,14,'#CFE0FF')
s.render.film_transparent=True;s.render.image_settings.color_mode="RGBA";s.render.filepath=out;s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
