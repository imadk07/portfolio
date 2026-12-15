"""About previews and web export (-- export). Run in Blender 5.2 with --background --factory-startup --python."""
import json
import math
import random
import sys
from pathlib import Path
import bpy
from mathutils import Vector, Euler

folder = Path(__file__).resolve().parent
sys.path.insert(0, str(folder.parent))
import studio

studio.clear_scene()
scene = bpy.context.scene
T = math.tau
rng = random.Random(51)
skills = json.loads((folder/'skills.json').read_text())
motion = '--' in sys.argv and sys.argv[-1]=='motion'
single = '--' in sys.argv and sys.argv[-1]=='origins'
exporting = sys.argv[-1]=="export"
alternate = not exporting and '--' in sys.argv and not motion and not single
if alternate:
    skills = json.loads(Path(sys.argv[sys.argv.index('--')+1]).read_text())


def paint(name, c, metal=0.4, power=0):
    return studio.principled(name, **{'Base Color':(*c,1),'Metallic':metal,'Roughness':0.16,
        'Coat Weight':0.35,'Emission Color':(*c,1),'Emission Strength':power})


ink = paint('Graphite',(.016,.019,.06))
blue = paint('Enamel',(.08,.115,.26))
pearl = paint('Porcelain',(.49,.6,.86),.67)
paper = paint('Vellum',(.54,.54,.64),.1)
steel = paint('Silver',(.63,.75,1),.9)
gold = paint('Brass',(.83,.47,.26),.85)
ruby = paint('Crimson',(.77,.018,.085))
display = paint('Phosphor',(.003,.016,.029),.35)
white = paint('Caption',(.83,.88,1),0,1.25)
ice = paint('Ice',(.11,.63,1),.2,3)
pink = paint('Signal',(1,.025,.14),.2,3)
mint = paint('Mint',(.08,1,.71),.12,2.3)
lilac = paint('Iris',(.52,.23,1),.2,2.8)


# Avoid reflections crossing the lettering on the CRT and the skill badges.
for surface in (display,ink,blue):
    bsdf=surface.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Coat Weight"].default_value=0
    bsdf.inputs["Roughness"].default_value=.48
    bsdf.inputs["Specular IOR Level"].default_value=.09

for surface in (steel,pearl,gold,ruby):
    shader=surface.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Metallic"].default_value=.94
    shader.inputs["Roughness"].default_value=.105
    shader.inputs["Coat Weight"].default_value=.62
    shader.inputs["Coat Roughness"].default_value=.055

serif = bpy.data.fonts.load('/System/Library/Fonts/NewYork.ttf')
mono = bpy.data.fonts.load('/System/Library/Fonts/SFNSMono.ttf')
cursors, pixels, nodes, needles, graph, rings = [], [], [], [], [], []
def attach(obj,mat):
    obj.parent = root
    obj.data.materials.append(mat)
    return obj


def box(p,d,mat,bevel=0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    obj = attach(bpy.context.object,mat)
    for v in obj.data.vertices:
        v.co = v.co*Vector(d)
    obj.rotation_euler = rot
    if bevel:
        mod = obj.modifiers.new('Edge','BEVEL')
        mod.width = bevel
        mod.segments = 1 if min(d)<.1 else 3
    return obj


def disc(p,r,depth,mat,n=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=depth,location=p,rotation=(T/4,0,0))
    obj = attach(bpy.context.object,mat)
    if r>.12:
        bevel=obj.modifiers.new('Polished rim','BEVEL')
        bevel.width=min(.028,depth*.35)
        bevel.segments=2
    return obj


def line(points,mat,width=.012,loop=False):
    data = bpy.data.curves.new('Trace','CURVE')
    data.dimensions='3D'
    data.bevel_depth=width
    data.bevel_resolution=0
    spline=data.splines.new('POLY')
    spline.points.add(len(points)-1)
    for v,p in zip(spline.points,points):
        v.co=(*p,1)
    spline.use_cyclic_u=loop
    obj=bpy.data.objects.new('Trace',data)
    scene.collection.objects.link(obj)
    return attach(obj,mat)


def hoop(p,r,mat,width=.015,rot=(0,0,0),n=64):
    basis=Euler(rot).to_matrix()
    return line([Vector(p)+basis@Vector((r*math.cos(i*T/n),0,r*math.sin(i*T/n))) for i in range(n)],mat,width,True)


def text(body,p,size,mat=white):
    data=bpy.data.curves.new('Type','FONT')
    data.body=body
    if body in ('Origins','Experience','How I learn','Direction'):
        data.font=serif
    elif body.isascii() and mat!=white:
        data.font=mono
    data.align_x='CENTER'
    data.align_y='CENTER'
    data.size=size
    obj=bpy.data.objects.new('Type',data)
    scene.collection.objects.link(obj)
    obj.location=p
    obj.rotation_euler.x=T/4
    return attach(obj,mat)


def computer():
    box((0,0,.15),(1.78,1.05,1.66),pearl,.14)
    box((0,-.495,.32),(1.585,.164,1.145),steel,.079)
    box((0,-.52,.32),(1.51,.15,1.08),blue,.072)
    box((0,-.60,.32),(1.34,.1,.91),display,.049)
    text('> hello, world',(0,-.656,.43),.148,mint)
    cursors.append(box((-.46,-.662,.2),(.11,.008,.026),mint))
    for i in range(6):
        box((-.64+i*.065,-.54,-.37),(.026,.04,.19),ink,.009)
    box((.38,-.54,-.36),(.66,.04,.064),ink,.015)
    disc((.66,-.56,-.49),.034,.03,pink)
    box((0,0,-.72),(1.51,.95,.15),blue,.04)
    box((0,-.99,-.85),(1.98,.74,.1),steel,.036)
    box((0,-.99,-.8),(1.94,.72,.14),pearl,.047)
    for j in range(4):
        for i in range(12):
            if j==0 and 2<i<9:
                continue
            box((-.814+i*.148,-1.23+j*.16,-.694),(.129,.13,.078),ruby if (i,j)==(11,1) else blue,.016)
    box((0,-1.23,-.694),(.86,.13,.078),blue,.016)
    for i in range(12):
        box((.886,.3-i*.06,.3),(.016,.024,.64),blue)
    for i in range(12):
        pixel=box((rng.uniform(-.67,.67),rng.uniform(-.5,.3),1+i/20),(.053,)*3,ice if i%3 else mint)
        pixels.append((pixel,pixel.location.x,i/12))


def tree():
    # Positions and branch connectors are derived from the list. No fixed skill slots.
    count=len(skills)
    if count<1:
        raise ValueError('Choose at least one skill')
    radius=min(.185, .82*math.sin(math.pi/count)) if count>1 else .185
    for i,skill in enumerate(skills):
        a=T*(i/count+.25)
        x,z=math.cos(a),math.sin(a)
        color=[ice,pink,lilac,mint][i%4]
        line([(0,0,0),(.55*x,0,.55*z),(x,0,z)],steel,.032)
        line([(0,-.04,0),(x,-.04,z)],color,.012)
        disc((x,-.04,z),radius,.13,steel,6)
        disc((x,-.117,z),radius*.84,.04,ink,6)
        hoop((x,-.14,z),radius*.82,color,.012,n=6)
        text(skill['mark'],(x,-.155,z),radius*.72,color)
        for j in range(2):
            f=.49+j*.18
            disc((f*x,-.06,f*z),.043,.03,color,6)
        nodes.append((disc((x,-.09,z),.036,.028,white,8),x,z,i/count))
        # Labels are preview stand-ins for accessible browser text.
        if detail:
            side = abs(x) > 0.36
            label = text(skill['name'],(1.32*x,-.18,1.36*z),.118,white)
            if side:
                label.data.align_x = 'LEFT' if x > 0 else 'RIGHT'
    for r,y,mat in [(.41,-.07,gold),(.34,-.12,ink),(.19,-.18,blue)]:
        disc((0,y,0),r,.12,mat,8)
    hoop((0,-.2,0),.364,steel,.025,n=8)
    hoop((0,-.2,0),.287,pink,.014,n=8)
    hoop((0,0,0),.71,blue,.009,n=48)
    hoop((0,0,0),.76,steel,.006,n=48)
    text('XP',(0,-.252,0),.18,white)


def notebook():
    for sign in [-1,1]:
        x=.56*sign
        rot=(0,-.14*sign,0)
        box((x,.055,0),(1.16,.19,1.69),blue,.065,rot)
        box((x,-.036,0),(1.135,.08,1.655),steel,.031,rot)
        for j in range(4):
            box((x,-.07-.039*j,0),(1.078,.038,1.55),paper,.015,rot)
        for j in range(7):
            z=.22-j*.107 if sign<0 else -.18-j*.1
            line([(x-.4,-.215,z-.056*sign),(x+.36,-.215,z+.05*sign)],blue,.008)
    for i in range(9):
        hoop((0,-.11,-.66+i*.165),.104,gold,.034,(T/4,0,0),16)
    text('f(x)',(-.55,-.23,.48),.26,ink)
    line([(.22,-.23,.64),(.22,-.23,.015),(.96,-.23,.12)],ink,.012)
    line([(.24+i*.023,-.24,.15+.49*math.exp(-i*.16)+.03*math.cos(i)) for i in range(30)],ruby,.021)
    box((.81,-.24,-.63),(.13,.035,.65),ruby,.01)
    for i in range(4):
        graph.append(hoop((.39+.16*i,-.34,.94+.3*math.sin(i*.8)),.046,lilac,.014,n=12))
    graph.append(line([(.39+.16*i,-.34,.94+.3*math.sin(i*.8)) for i in range(4)],lilac))


def compass():
    disc((0,0,0),.95,.19,gold,64)
    disc((0,-.107,0),.865,.05,ink,64)
    hoop((0,-.14,0),.82,steel,.036)
    hoop((0,-.098,0),.929,gold,.029)
    hoop((0,-.15,0),.52,mint,.008)
    for i in range(48):
        a=T*i/48
        v=Vector((math.sin(a),0,math.cos(a)))
        line([v*r+Vector((0,-.16,0)) for r in (.79,.67 if i%4==0 else .73)],gold,.011)
    for i,name in enumerate('NESW'):
        a=T*i/4
        text(name,(.60*math.sin(a),-.18,.60*math.cos(a)),.13,white)
    for sign,mat in [(1,pink),(-1,pearl)]:
        points=[(-.135,0,0),(.135,0,0),(0,0,.77*sign),(0,-.14,.1*sign)]
        data=bpy.data.meshes.new('Pointer')
        data.from_pydata(points,[],[(0,2,3),(3,2,1),(0,3,1),(0,1,2)])
        obj=bpy.data.objects.new('Pointer',data)
        scene.collection.objects.link(obj)
        attach(obj,mat)
        needles.append(obj)
        obj.rotation_euler.y=.53
        obj.location.y=-.2
    disc((0,-.36,0),.09,.07,gold)
    rings.append(hoop((0,0,0),1.13,steel,.049,(.28,0,.54)))
    hoop((0,0,0),1.28,gold,.034,(.89,.26,0))
    hoop((0,0,1.07),.129,gold,.033)

studio.studio_world()
# Indigo studio falloff and bloom are render-only.
world=scene.world.node_tree
mix=next(n for n in world.nodes if n.type=='MIX')
dist=world.nodes.new('ShaderNodeVectorMath')
dist.operation='DISTANCE'
dist.inputs[1].default_value=(.5,.53,0)
world.links.new(world.nodes.new('ShaderNodeTexCoord').outputs['Window'],dist.inputs[0])
halo=world.nodes.new('ShaderNodeValToRGB')
halo.color_ramp.elements[0].color=(.047,.047,.17,1)
halo.color_ramp.elements[1].position=.63
halo.color_ramp.elements[1].color=(.003,.002,.014,1)
world.links.new(dist.outputs['Value'],halo.inputs[0])
world.links.new(halo.outputs[0],mix.inputs['B'])
tree_nodes=bpy.data.node_groups.new('Bloom','CompositorNodeTree')
scene.compositing_node_group=tree_nodes
tree_nodes.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
glow=tree_nodes.nodes.new('CompositorNodeGlare')
glow.inputs['Type'].default_value='Fog Glow'
glow.inputs['Threshold'].default_value=.9
glow.inputs['Strength'].default_value=1.25
tree_nodes.links.new(tree_nodes.nodes.new('CompositorNodeRLayers').outputs['Image'],glow.inputs['Image'])
tree_nodes.links.new(glow.outputs['Image'],tree_nodes.nodes.new('NodeGroupOutput').inputs['Image'])
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
camera=studio.camera_at((0,-13,0),(0,0,0),55)
camera.data.type='ORTHO'
for pos,color,energy in [((-4,-5,6),(.68,.8,1),800),((4,-4,1),(1,.55,.68),450),((1,3,4),(.32,.34,1),900)]:
    light=bpy.data.lights.new('Strip','AREA')
    light.energy=energy
    light.color=color
    light.shape="RECTANGLE"
    light.size=4
    light.size_y=.85
    lamp=bpy.data.objects.new('Strip',light)
    scene.collection.objects.link(lamp)
    lamp.location=pos
    lamp.rotation_euler=(-lamp.location).to_track_quat('-Z','Y').to_euler()

def make(title,build,position,rotation):
    global root
    root=bpy.data.objects.new(title,None)
    scene.collection.objects.link(root)
    root.location=position
    root.rotation_euler=rotation
    build()
    return root

detail=False
layout=[
 ('Origins',computer,(-1.92,0,1.73),(.32,.03,.33)),
 ('Experience',tree,(1.71,0,1.45),(0,0,0)),
 ('How I learn',notebook,(-1.65,0,-1.56),(.27,-.16,-.24)),
 ('Direction',compass,(1.91,0,-1.93),(.15,.08,-.23)),
]
def render(name,width,height,scale):
    scene.render.resolution_x=width
    scene.render.resolution_y=height
    camera.data.ortho_scale=scale
    scene.render.filepath=str(studio.PREVIEWS/f'artefacts-{name}.png')
    bpy.ops.render.render(write_still=True)

# Alternate lists can be checked without overwriting the approved preview set.
if alternate:
    detail = True
    studio.PREVIEWS = studio.BUILD / 'previews'
    studio.PREVIEWS.mkdir(exist_ok=True,parents=True)
    make('Experience',tree,(0,0,0),(0,0,0))
    render('test-tree',1100,720,5.2)
    sys.exit(0)

def closeup(title,build,rot):
    group=make(title,build,(0,0,0),rot)
    scale = {tree:5.2,computer:4.85}.get(build,4.05)
    render(title.lower().replace(' ','-'),1100,720,scale)
    for child in group.children:
        child.hide_render=True

if single:
    closeup('Origins',computer,layout[0][3])
    sys.exit(0)

models=[]
for title,build,pos,rot in layout:
    models.append(make(title,build,pos,rot))
    if exporting: continue
    root=None
    text(title,(pos[0],-2,pos[2]-1.54),.32)
def animate(t):
    for i,model in enumerate(models):
        model.location.z=layout[i][2][2]+.052*math.sin(T*t+i)
        model.rotation_euler.z=layout[i][3][2]+.095*math.sin(T*t+i)
    for cursor in cursors:
        cursor.hide_render=(4*t)%1>.55
    for pixel,x,offset in pixels:
        f=(t+offset)%1
        pixel.location.z=.99+.84*f
        pixel.location.x=x+.085*math.sin(f*T)
        pixel.scale=(math.sin(math.pi*f)**.7,)*3
    for obj,x,z,phase in nodes:
        f=(2*t-phase)%1
        obj.location.x=x*(.42+.43*f)
        obj.location.z=z*(.42+.43*f)
        obj.scale=(math.sin(math.pi*f),)*3
    for obj in graph:
        obj.location.z=.105*math.sin(t*T)
    for obj in needles:
        obj.rotation_euler.y=.53+.34*math.sin(t*T)+.07*math.sin(t*3*T)
    for obj in rings:
        obj.rotation_euler.x=.3*math.sin(t*T)

if exporting:
    # Batch static parts per artefact, retaining independent pivots for animation.
    moving=set()
    for prefix,parts in [('Cursor',cursors),('Pixel',[p[0] for p in pixels]),
                         ('Pulse',[n[0] for n in nodes]),('Graph',graph),
                         ('Needle',needles),('Ring',rings)]:
        for i,obj in enumerate(parts):
            obj.name=f'{prefix}_{i}'
            moving.add(obj.name)
    for model in models:
        bpy.ops.object.select_all(action='DESELECT')
        for obj in model.children:
            obj.select_set(True)
            for modifier in obj.modifiers:
                if modifier.type=='BEVEL':
                    modifier.segments=1 if modifier.segments<3 else 2
            if obj.type=='FONT':
                obj.data.resolution_u=2
        bpy.context.view_layer.objects.active=model.children[0]
        bpy.ops.object.convert(target='MESH')
        parts=[obj for obj in model.children if obj.name not in moving]
        for obj in model.children:
            obj.select_set(obj in parts)
        bpy.context.view_layer.objects.active=parts[0]
        bpy.ops.object.join()
        parts[0].name='Body_'+model.name
    studio.BUILD=studio.BUILD/'previews'
    studio.export_glb('about_clusters',models+[child for model in models for child in model.children])
    sys.exit(0)

if motion:
    studio.PREVIEWS=studio.BUILD/'chrome-loop'
    studio.PREVIEWS.mkdir(exist_ok=True,parents=True)
    scene.cycles.samples=2
    scene.render.use_persistent_data=True
    for i in range(48):
        animate(i/48)
        render(f'{i:02}',720,608,9.4)
    sys.exit(0)

animate(0)
render('overview',1280,1080,9.4)
render('phone',540,660,9.7)
for obj in list(scene.objects):
    if obj.type not in ('LIGHT','CAMERA'):
        obj.hide_render=True
detail=True
for title,build,pos,rot in layout:
    closeup(title,build,rot)
