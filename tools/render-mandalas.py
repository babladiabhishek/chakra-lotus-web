"""Render the Mandala Studio masters with blender -b -P tools/render-mandalas.py."""
import bpy
from math import cos, sin, pi, sqrt
from mathutils import Vector
import os

TAU=2*pi
DESIGNS=[
 ('muladhara',4,'a32435','651327'),
 ('svadhisthana',6,'bc511a','783216'),
 ('manipura',10,'b38017','745722'),
 ('anahata',12,'178350','174d45'),
 ('vishuddha',16,'187ca2','144169'),
 ('ajna',2,'484eb2','231d64'),
 ('sahasrara',1000,'8f46ad','522368'),
]

def linear(h):
    vals=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in vals)

def mat(name, color, metallic, roughness, coat=0, grain=False):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    p=nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*linear(color),1)
    p.inputs['Metallic'].default_value=metallic
    p.inputs['Roughness'].default_value=roughness
    p.inputs['Coat Weight'].default_value=coat
    p.inputs['Coat Roughness'].default_value=.24
    if grain:
        noise=nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=36
        noise.inputs['Detail'].default_value=2
        bump=nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.23
        bump.inputs['Distance'].default_value=.019
        m.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs['Normal'],p.inputs['Normal'])
    return m

def mesh(name,verts,faces,material):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.update()
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(material)
    for p in data.polygons:
        p.use_smooth=True
    return obj

def tubes(name,lines,thick,material):
    cu=bpy.data.curves.new(name,'CURVE')
    cu.dimensions='3D'
    cu.bevel_depth=thick
    cu.bevel_resolution=2
    for line,closed in lines:
        sp=cu.splines.new('POLY')
        sp.points.add(len(line)-1)
        for pt,xyz in zip(sp.points,line):
            pt.co=(*xyz,1)
        sp.use_cyclic_u=closed
    ob=bpy.data.objects.new(name,cu)
    bpy.context.collection.objects.link(ob)
    cu.materials.append(material)

def roundline(r,z,n=180):
    return [(r*cos(TAU*k/n),r*sin(TAU*k/n),z) for k in range(n)]

def disc(name,r,depth,z,material,bevel):
    bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=r,depth=depth,location=(0,0,z))
    ob=bpy.context.object
    ob.name=name
    ob.data.materials.append(material)
    for p in ob.data.polygons:
        p.use_smooth=len(p.vertices)==4
    mod=ob.modifiers.new('Rounded rim','BEVEL')
    mod.width=bevel
    mod.segments=4
    ob.modifiers.new('Weighted normals','WEIGHTED_NORMAL')

def petals(name,count,inner,outer,base,height,phase,material,gold,ornate=True,spread=.72):
    verts,faces,edges,veins=[],[],[],[]
    segments,columns=(20,10) if ornate else (10,6)
    thickness=min(.022,(outer-inner)*.09)
    for k in range(count):
        a=TAU*k/count+phase
        radial=(cos(a),sin(a))
        transverse=(-sin(a),cos(a))
        w=min(1.32,(inner+outer)*.5*sin(min(pi/count,.94))*spread)
        def point(t,s,lift=0):
            profile=max(.004,sin(pi*t))**.76*(1+.20*(.5-t))
            r=inner+(outer-inner)*t
            tangent=s*w*profile
            z=(base+height*sin(pi*t)**.83*(.34+.66*max(0,1-s*s)**.75)
               +.045*t**4+lift)
            return (r*radial[0]+tangent*transverse[0],r*radial[1]+tangent*transverse[1],z)
        start=len(verts)
        verts.extend(point(i/segments,2*j/columns-1) for i in range(segments+1) for j in range(columns+1))
        stride=columns+1
        faces.extend((start+i*stride+j,start+(i+1)*stride+j,start+(i+1)*stride+j+1,start+i*stride+j+1)
            for i in range(segments) for j in range(columns))
        border=[point(i/segments,-1,thickness*.45) for i in range(segments+1)]
        border.extend(point(i/segments,1,thickness*.45) for i in range(segments,-1,-1))
        edges.append((border,True))
        if ornate:
            veins.append(([point(.12+i*.73/22,0,.006) for i in range(23)],False))
            for side in (-1,1):
                for t in (.24,.36,.48,.60):
                    veins.append(([point(t+.12*i/8,side*.64*i/8,.005) for i in range(9)],False))
    ob=mesh(name,verts,faces,material)
    solid=ob.modifiers.new('Enamel thickness','SOLIDIFY')
    solid.thickness=thickness
    tubes(name+' metal edging',edges,.010 if ornate else .004,gold)
    if veins:
        tubes(name+' engraving',veins,.0038,gold)

def polygon(n,r,phase=0,z=.655):
    return ([(r*cos(TAU*k/n+phase),r*sin(TAU*k/n+phase),z) for k in range(n)],True)

def yantra(index,gold):
    # The camera maps +Y to the top of the frame.
    down=-pi/2
    up=pi/2
    if index==0:
        paths=[polygon(4,.67,pi/4),polygon(3,.42,down)]
    elif index==1:
        outer=[(.57*cos(pi+pi*k/50),.27+.56*sin(pi+pi*k/50),.655) for k in range(51)]
        inner=[(.57*cos(TAU-pi*k/50),.27-.29*sin(pi*k/50),.655) for k in range(51)]
        paths=[(outer+inner,True),(roundline(.69,.655),True)]
    elif index==2:
        paths=[polygon(3,.68,down),polygon(3,.59,down)]
    elif index==3:
        paths=[polygon(3,.66,down),polygon(3,.66,up),polygon(6,.34)]
    elif index==4:
        paths=[polygon(3,.68,down),(roundline(.28,.655),True)]
    elif index==5:
        paths=[polygon(3,.57,down)]
        for side in (-1,1):
            paths.append(([(side*.38+.28*cos(TAU*k/90),.15*sin(TAU*k/90),.655) for k in range(90)],True))
    else:
        paths=[polygon(12,.66-i*.115,i*pi/12) for i in range(3)]
    tubes('Raised central yantra',paths,.013,gold)

def light(name,location,target,power,size,rgb,shape='DISK',size_y=None):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=power
    data.shape=shape
    data.size=size
    if size_y:
        data.size_y=size_y
    data.color=rgb
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    ob.location=location
    ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()

def build(index):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=int(os.environ.get('MANDALA_SAMPLES','30'))
    scene.cycles.use_denoising=False
    scene.cycles.adaptive_threshold=.055
    scene.render.threads_mode='FIXED'
    scene.render.threads=8
    scene.render.resolution_x=scene.render.resolution_y=int(os.environ.get('MANDALA_SIZE','1600'))
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.film_transparent=False
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.world=bpy.data.worlds.new('Studio ambient')
    scene.world.use_nodes=True
    world=scene.world.node_tree.nodes.get('Background')
    world.inputs['Color'].default_value=(.21,.18,.25,1)
    world.inputs['Strength'].default_value=.20
    name,count,hue,dark=DESIGNS[index]
    gold=mat('Pale brushed gold','c89a61',.86,.31,.13)
    enamel=mat('Colored porcelain',hue,.36,.28,.42)
    shadow=mat('Deep enamel',dark,.49,.31,.31)
    black=mat('Blackened bronze','261b20',.74,.38,.08)
    backdrop=mat('Fine charcoal suede','100f16',.05,.86,grain=True)
    pearl=mat('Central cabochon','f7d6ac',.5,.20,.5)
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.18))
    bpy.context.object.data.materials.append(backdrop)
    disc('Beveled outer chassis',4.50,.23,-.038,black,.066)
    disc('Recessed face',4.35,.19,.034,shadow,.035)
    tubes('Machined outer rims',[(roundline(r,z),True) for r,z in [(4.44,.071),(4.39,.118),(4.26,.145),(4.16,.15),(3.88,.17)]],.018,gold)
    lace=[]
    for i in range(68):
        a=TAU*i/68
        lace.append(([(4.06*cos(a)+.14*cos(TAU*k/18),4.06*sin(a)+.14*sin(TAU*k/18),.145) for k in range(18)],True))
    tubes('Etched outer lace',lace,.006,gold)
    outer=24 if count==2 else min(48,max(24,count*3))
    petals('Outer sculpted leaves',outer,2.43,3.94,.165,.19,0,shadow,gold)
    petals('Inner sculpted leaves',outer,1.87,3.22,.24,.22,pi/outer,enamel,gold)
    if index==6:
        for layer in range(20):
            inner=2.27-layer*.064
            petals(f'Crown petal ring {layer+1}',50,inner,inner+.35,.43+layer*.003,.052,layer*pi/50,
                   enamel if layer%2 else shadow,gold,False)
    else:
        # Set the study petals above the ornament so their traditional count reads clearly.
        phase=0 if count==2 else pi/2
        petals('Primary lotus',count,.86,2.34,.43,.29,phase,enamel,gold,spread=.85)
    disc('Center bezel',.92,.20,.467,black,.035)
    disc('Inset enamel center',.83,.111,.582,shadow,.045)
    tubes('Gold bezel rims',[(roundline(.91,.566),True),(roundline(.86,.597),True),(roundline(.77,.642),True)],.014,gold)
    yantra(index,gold)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.089,location=(0,0,.659))
    ob=bpy.context.object
    ob.scale.z=.46
    ob.data.materials.append(pearl)
    for p in ob.data.polygons:p.use_smooth=True
    light('Warm softbox',(-4,3,7),(0,0,0),1120,5.4,(1,.84,.70))
    light('Cool strip',(4,-2,5),(0,0,0),860,4.2,(.71,.83,1),'RECTANGLE',1.6)
    light('Rim',(0,5,3),(0,0,0),450,3.1,(1,.88,.76))
    light('Face fill',(1,-1,10),(0,0,0),270,7,(.83,.89,1))
    bpy.ops.object.camera_add(location=(0,-.80,13.5))
    cam=bpy.context.object
    cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'
    cam.data.ortho_scale=10.55
    scene.camera=cam
    scene.render.filepath=f'/tmp/chakra-render-{name}.png'
    bpy.ops.render.render(write_still=True)

for index in [int(p) for p in os.environ.get('MANDALA_SET','0,1,2,3,4,5,6').split(',')]:
    build(index)
