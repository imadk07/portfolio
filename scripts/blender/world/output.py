"""Black King output neuron. Offline studies only. Pass -- budget for a mesh estimate."""
import math,random,re,sys
from pathlib import Path
import bpy
from mathutils import Vector, Euler
folder=Path(__file__).resolve().parent
sys.path.insert(0,str(folder.parent))
import studio
studio.clear_scene()
scene=bpy.context.scene
T=math.tau
sin,cos=math.sin,math.cos
rng=random.Random(812)
budget=sys.argv[-1]=='budget'
out=studio.BUILD/'output-preview'
out.mkdir(parents=True,exist_ok=True)
def metal(name,c,m=.93,r=.12,e=.04):
    return studio.principled(name,**{'Base Color':(*c,1),'Metallic':m,'Roughness':r,
        'Coat Weight':.52,'Coat Roughness':.06,'Emission Color':(*c,1),'Emission Strength':e})
black=metal('Black ruthenium',(.052,.062,.112),.96,.135)
silver=metal('Palladium',(.65,.77,.98),.96,.092)
smoke=metal('Gunmetal',(.18,.22,.37))
signal=metal('Ruby inlay',(.83,.007,.04),.46,.16,.83)
red=metal('Current',(1,.014,.067),.16,.15,3.3)
blue=metal('Indigo glass',(.15,.3,1),.3,.18,1.44)
pulse=metal('Pulse',(.59,.81,1),.15,.14,3.5)
thread=metal('Axon',(.16,.24,.55),.68,.16,.5)
def root(name):
    o=bpy.data.objects.new(name,None)
    scene.collection.objects.link(o)
    return o
king,globe,mail,git,circuit,dust=[root(n) for n in ['King','Membrane','Email','GitHub','Paths','Particles']]
def add(o,parent,mat):
    o.parent=parent
    o.data.materials.clear()
    o.data.materials.append(mat)
    return o
def mesh(name,p,m,verts,faces):
    d=bpy.data.meshes.new(name)
    d.from_pydata(verts,[],faces)
    d.update()
    o=bpy.data.objects.new(name,d)
    scene.collection.objects.link(o)
    return add(o,p,m)
def lathe(profile,mat=black):
    n=48 if budget else 112
    vs=[(r*cos(i*T/n),r*sin(i*T/n),z) for r,z in profile for i in range(n)]
    faces=[]
    for j in range(len(profile)-1):
        for i in range(n):
            a=j*n+i
            b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    o=mesh('Turned',king,mat,vs,faces)
    for f in o.data.polygons:f.use_smooth=True
def stroke(parent,coords,mat,w=.012,loop=False):
    d=bpy.data.curves.new('Filament','CURVE')
    d.dimensions='3D'
    d.bevel_depth=w
    d.bevel_resolution=0 if budget else 2
    s=d.splines.new('POLY')
    s.points.add(len(coords)-1)
    for v,c in zip(s.points,coords):v.co=(*c,1)
    s.use_cyclic_u=loop
    o=bpy.data.objects.new('Thread',d)
    scene.collection.objects.link(o)
    return add(o,parent,mat)
def arc(parent,r,rot,mat,w,start=0,span=T,centre=(0,0,0)):
    basis=Euler(rot).to_matrix()
    n=64 if budget else 144
    coords=[Vector(centre)+basis@Vector((r*cos(a),0,r*sin(a))) for a in [start+span*i/n for i in range(n+int(span<T))]]
    return stroke(parent,coords,mat,w,span==T)
def sphere(parent,pos,r,mat,large=False):
    if large:bpy.ops.mesh.primitive_uv_sphere_add(segments=40 if budget else 96,ring_count=24 if budget else 64,radius=r,location=pos)
    else:bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1 if r<.035 else 2,radius=r,location=pos)
    o=add(bpy.context.object,parent,mat)
    for f in o.data.polygons:f.use_smooth=True
    return o
def block(parent,pos,dims,mat,bevel):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=add(bpy.context.object,parent,mat)
    for v in o.data.vertices:v.co=v.co*Vector(dims)
    mod=o.modifiers.new('Edge','BEVEL')
    mod.width=bevel
    mod.segments=2 if budget else 5
    return o
# Classical turned profile with a central stem and flared crown.
lathe([(.001,-1.205),(.46,-1.205),(.529,-1.19),(.57,-1.165),(.578,-1.12),(.57,-1.07),(.536,-1.043),(.5,-1.038),(.502,-1.005),(.535,-.973),(.53,-.925),(.5,-.874),(.44,-.83),(.383,-.79),(.362,-.741),(.37,-.706),(.34,-.68),(.298,-.65),(.254,-.55),(.215,-.4),(.186,-.21),(.179,-.04),(.19,.127),(.22,.245),(.26,.29),(.36,.316),(.389,.35),(.385,.383),(.34,.42),(.28,.43),(.26,.456),(.29,.5),(.325,.522),(.353,.6),(.404,.735),(.424,.795),(.422,.828),(.394,.863),(.303,.877),(.228,.887),(.17,.928),(.141,.973),(.09,1.0),(.001,1.0)])
for r,z,w,m in [(.568,-1.16,.018,silver),(.56,-1.06,.009,signal),(.5,-1.018,.012,red),(.36,-.727,.016,silver),(.343,-.687,.008,smoke),(.388,.368,.013,silver),(.273,.457,.009,signal),(.424,.8,.015,silver),(.384,.864,.008,smoke)]:
    arc(king,r,(T/4,0,0),m,w,centre=(0,0,z))
# One chamfered, solid cross, with a polished front edge.
def cross():
    path=[(-.057,.968),(.057,.968),(.057,1.113),(.177,1.113),(.177,1.218),(.057,1.218),(.057,1.345),(-.057,1.345),(-.057,1.218),(-.177,1.218),(-.177,1.113),(-.057,1.113)]
    vs=[(x,y,z) for y in (-.061,.061) for x,z in path]
    faces=[tuple(range(12)),tuple(reversed(range(12,24)))]+[(i,i+12,(i+1)%12+12,(i+1)%12) for i in range(12)]
    o=mesh('Finial',king,metal('Finial silver',(.45,.56,.84),.92,.135,.38),vs,faces)
    mod=o.modifiers.new('Edge','BEVEL')
    mod.width=.016
    mod.segments=2 if budget else 4
cross()
def symbol(path,parent,mat,size,depth):
    before=set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=str(path))
    obj=next(o for o in bpy.data.objects if o not in before and o.type=='CURVE')
    bpy.context.view_layer.update()
    center=sum((Vector(v) for v in obj.bound_box),Vector())/8
    scale=size/max(obj.dimensions)
    for sp in obj.data.splines:
        for pt in sp.bezier_points:
            l,h=(pt.handle_left-center)*scale,(pt.handle_right-center)*scale
            pt.co=(pt.co-center)*scale
            pt.handle_left,pt.handle_right=l,h
    obj.rotation_euler=(T/4,0,0)
    obj.location=(0,0,0)
    obj.data.extrude=depth
    obj.data.resolution_u=3 if budget else 7
    obj.data.bevel_depth=min(depth*.3,.005)
    return add(obj,parent,mat)
# Koveras, CC BY-SA 3.0, source in public/credits.txt. Reuse the landscape outline.
path=re.search(r"'(M 111,147[^']+)'",(studio.ROOT/'world/stops/loss/Landscape.tsx').read_text())[1]
seal=out/'seal.svg'
seal.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="222" height="150"><path d="{path}"/></svg>')
crest=symbol(seal,king,signal,.208,.003)
crest.location=(0,-.39,.674)
crest.rotation_euler.x=T/4+.34
king.rotation_euler.z=.12
satin=metal("Satin platinum",(.35,.47,.75),.91,.249,.23)
block(mail,(0,0,0),(1.16,.156,.789),satin,.061)
for sign in (-1,1):
    stroke(mail,[(sign*.539,-.086,-.35),(sign*.12,-.086,.012)],smoke,.018)
stroke(mail,[(-.545,-.092,.33),(-.061,-.092,-.058),(0,-.092,-.075),(.061,-.092,-.058),(.545,-.092,.33)],black,.034)
stroke(mail,[(-.544,-.112,.34),(0,-.112,-.066),(.544,-.112,.34)],silver,.008)
symbol(folder/'stack-marks/github.svg',git,satin,1.06,.075)
mail.rotation_euler=(.16,-.13,-.31)
git.rotation_euler=(.08,.09,.28)
# Reflective shell, no refraction through the king.
glass=metal('Fresnel shell',(.51,.64,1),.96,.07,0)
nt=glass.node_tree
bs=nt.nodes.get('Principled BSDF')
fade=nt.nodes.new('ShaderNodeMixShader')
clear=nt.nodes.new('ShaderNodeBsdfTransparent')
edge=nt.nodes.new('ShaderNodeFresnel')
edge.inputs[0].default_value=1.36
nt.links.new(edge.outputs[0],fade.inputs[0])
nt.links.new(clear.outputs[0],fade.inputs[1])
nt.links.new(bs.outputs[0],fade.inputs[2])
nt.links.new(fade.outputs[0],nt.nodes.get('Material Output').inputs[0])
shell=sphere(globe,(0,0,0),1.53,glass,True)
arc(globe,1.551,(.08,0,.06),silver,.014)
arc(globe,1.634,(.17,.06,.18),smoke,.011,.23,3.9)
arc(globe,1.628,(.17,.06,.18),signal,.012,4.39,1.54)
arc(globe,1.795,(1.09,-.37,.41),silver,.014,2.42,3.82)
arc(globe,1.795,(1.09,-.37,.41),silver,.014,.24,.47)
arc(globe,1.813,(1.09,-.37,.41),blue,.006,3.87,.85)
def branch(end,side):
    start=Vector((1.48*side,.24,.36*side))
    end=Vector(end)
    for j in range(3):
        def at(t):
            p=start.lerp(end,t)
            p.z+=sin(t*T/2)*(.165+.32*(j-1))*side
            p.y+=sin(t*T/2)*(.41*j-.18)
            return p
        stroke(circuit,[at(i/32) for i in range(33)],silver if j==1 else thread,.014 if j==1 else .008)
        for t in [.21+.1*j,.74-.06*j]:
            bead=at(t)
            sphere(circuit,bead,.048 if j==1 else .029,red if j==1 else pulse)
            if j!=1:
                offset=Vector((.31*side,.29,.27*(j-1)))
                stroke(circuit,[bead,bead+offset,bead+offset*1.4+Vector((.21*side,0,0))],thread,.006)
                sphere(circuit,bead+offset,.026,silver)
    sphere(circuit,start,.083,silver)
    sphere(circuit,start+Vector((0,-.071,0)),.037,red)
def routes(phone):
    mail.location=(-1.21,-.23,-2.37) if phone else (-3.39,-.49,-.41)
    git.location=(1.21,0,-2.37) if phone else (3.38,.03,.54)
    for side,obj in [(-1,mail),(1,git)]:
        branch(obj.location+Vector((-.44*side,.12,0)),side)
routes(False)
for i in range(146):
    a=rng.random()*T
    r=1.68+rng.random()**2*1.21
    sphere(dust,(cos(a)*r,rng.uniform(-.75,2),sin(a)*r),rng.uniform(.005,.02),[silver,pulse,blue,signal][i%4])
for i in range(5):
    a=1.84+.46*i
    points=[]
    for j in range(28):
        u=j/27
        r=1.5+u*5.7
        angle=a+.49*u+.07*sin(5*u)
        points.append((r*cos(angle),.74+u*5,r*sin(angle)))
    stroke(dust,points,thread,.006)
    for pt in points[3::5]:sphere(dust,pt,.034,smoke)
if budget:
    meshes=[]
    for parent in [king,globe,mail,git,circuit]:
        bpy.ops.object.select_all(action='DESELECT')
        members=list(parent.children)
        for o in members:o.select_set(True)
        bpy.context.view_layer.objects.active=members[0]
        bpy.ops.object.convert(target='MESH')
        bpy.ops.object.join()
        o=bpy.context.object
        o.name=parent.name+'Body'
        meshes.extend([parent,o])
    studio.BUILD=out
    studio.export_glb('contact',meshes)
    sys.exit(0)

studio.studio_world()
# Indigo studio falloff and bloom are render-only.
world=scene.world.node_tree
mix=next(n for n in world.nodes if n.type=='MIX')
dist=world.nodes.new('ShaderNodeVectorMath')
dist.operation='DISTANCE'
dist.inputs[1].default_value=(.5,.53,0)
world.links.new(world.nodes.new('ShaderNodeTexCoord').outputs['Window'],dist.inputs[0])
halo=world.nodes.new('ShaderNodeValToRGB')
halo.color_ramp.elements[0].color=(.029,.039,.123,1)
halo.color_ramp.elements[1].position=.63
halo.color_ramp.elements[1].color=(.001,.001,.009,1)
world.links.new(dist.outputs['Value'],halo.inputs[0])
world.links.new(halo.outputs[0],mix.inputs['B'])
tree_nodes=bpy.data.node_groups.new('Bloom','CompositorNodeTree')
scene.compositing_node_group=tree_nodes
tree_nodes.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
glow=tree_nodes.nodes.new('CompositorNodeGlare')
glow.inputs['Type'].default_value='Fog Glow'
glow.inputs['Threshold'].default_value=.9
glow.inputs['Strength'].default_value=0.6
tree_nodes.links.new(tree_nodes.nodes.new('CompositorNodeRLayers').outputs['Image'],glow.inputs['Image'])
tree_nodes.links.new(glow.outputs['Image'],tree_nodes.nodes.new('NodeGroupOutput').inputs['Image'])
scene.render.engine='CYCLES'
scene.cycles.samples=10
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
camera=studio.camera_at((0,-13,0),(0,0,0),55)
camera.data.type='PERSP'
for pos,color,energy in [((-4,-5,6),(.68,.8,1),540),((4,-4,1),(1,.55,.68),290),((1,3,4),(.32,.34,1),930),((-6,1,-3),(.32,.76,1),685),((6,2,-2),(1,.39,.62),680)]:
    light=bpy.data.lights.new('Strip','AREA')
    light.energy=energy
    light.color=color
    light.shape="RECTANGLE"
    light.size=5.2
    light.size_y=.36
    lamp=bpy.data.objects.new('Strip',light)
    scene.collection.objects.link(lamp)
    lamp.location=pos
    lamp.rotation_euler=(-lamp.location).to_track_quat('-Z','Y').to_euler()
scene.cycles.max_bounces=4
scene.cycles.transparent_max_bounces=6
scene.cycles.samples=9
def shot(name,w,h,pos,target,lens):
    camera.location=pos
    camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.lens=lens
    scene.render.resolution_x=w
    scene.render.resolution_y=h
    scene.render.filepath=str(studio.PREVIEWS/('contact-'+name+'.png'))
    bpy.ops.render.render(write_still=True)
shot('desktop',1520,880,(0,-13,1.66),(0,0,.02),51)
shot('detail',1040,1160,(2.66,-8.4,1.24),(0,0,.03),81)
for o in list(circuit.children):bpy.data.objects.remove(o,do_unlink=True)
routes(True)
shot('phone',720,1080,(0,-11,1.25),(0,0,-.61),57)
