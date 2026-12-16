"""Stack constellation. Blender background preview only, no live assets."""
import bpy,sys,math,random
from pathlib import Path
from mathutils import Vector
folder=Path(__file__).resolve().parent
sys.path.insert(0,str(folder.parent))
import studio
studio.clear_scene()
scene=bpy.context.scene
T=math.tau
rng=random.Random(520)
cos,sin=math.cos,math.sin
assets=folder/'stack-marks'
def finish(name,color,metal=.83,shine=.18,emit=.17):
    return studio.principled(name,**{'Base Color':(*color,1),'Metallic':metal,'Roughness':shine,
       'Coat Weight':.55,'Coat Roughness':.065,'Emission Color':(*color,1),'Emission Strength':emit})
silver=finish('Rhodium',(.73,.82,1),.985,.072,.085)
wire=finish('Twilight',(.12,.16,.33),.88,.19,.35)
ice=finish('Starlight',(.71,.86,1),.2,.22,1.4)
hues=[(.19,.61,1),(.05,.9,.73),(1,.52,.17),(.7,.38,1),(1,.064,.14)]
facets=[finish('Enamel',c,.88,.115,.19) for c in hues]
lights=[finish('Core',c,.14,.16,3.2) for c in hues]
font=bpy.data.fonts.load('/System/Library/Fonts/NewYork.ttf')
parts=[]
def bind(o,m,parent):
    o.parent=parent
    o.data.materials.clear()
    o.data.materials.append(m)
    parts.append(o)
    return o
def empty(name,p,parent=None):
    o=bpy.data.objects.new(name,None)
    scene.collection.objects.link(o)
    o.location=p
    o.parent=parent
    return o
def stroke(coords,mat,parent,r=.012,closed=False):
    data=bpy.data.curves.new('Filament','CURVE')
    data.dimensions='3D'
    data.bevel_resolution=0
    data.bevel_depth=r
    sp=data.splines.new('POLY')
    sp.points.add(len(coords)-1)
    for pt,p in zip(sp.points,coords):pt.co=(*p,1)
    sp.use_cyclic_u=closed
    o=bpy.data.objects.new('Filament',data)
    scene.collection.objects.link(o)
    return bind(o,mat,parent)
def bead(p,r,mat,parent):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=p)
    return bind(bpy.context.object,mat,parent)
def label(title,p,parent,size):
    d=bpy.data.curves.new('Caption','FONT')
    d.body=title
    d.font=font
    d.align_x='CENTER'
    d.align_y='CENTER'
    d.size=size
    o=bpy.data.objects.new('Caption',d)
    scene.collection.objects.link(o)
    o.rotation_euler.x=T/4
    o.location=p
    bind(o,ice,parent)
    parts.pop()
def mark(name,parent,mat):
    bpy.ops.object.select_all(action='DESELECT')
    before=set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=str(assets/(name+'.svg')))
    obj=next(o for o in bpy.data.objects if o not in before and o.type=='CURVE')
    obj.name=name
    d=obj.data
    d.resolution_u=5
    bpy.context.view_layer.update()
    centre=sum((Vector(v) for v in obj.bound_box),Vector())/8
    scale=1/max(obj.dimensions)
    for sp in d.splines:
        for pt in sp.bezier_points:
            l,h=(pt.handle_left-centre)*scale,(pt.handle_right-centre)*scale
            pt.co=(pt.co-centre)*scale
            pt.handle_left,pt.handle_right=l,h
    obj.location=(0,0,0)
    obj.scale=(1,1,1)
    obj.rotation_euler=(T/4,0,0)
    d.extrude=.074
    d.bevel_depth=.007 if name not in ('scikitlearn','amazonwebservices','react','express') else .002
    d.bevel_resolution=1
    bind(obj,mat,parent)
    # A diagonal studio reflection, can be approximated with a vertex ramp for future web shading.
    if sys.argv[-1] not in ('budget','export'):
        m=mat.copy()
        obj.data.materials[0]=m
        nt=m.node_tree
        bs=nt.nodes.get('Principled BSDF')
        color=tuple(bs.inputs['Base Color'].default_value)[:3]
        bs.inputs['Coat Weight'].default_value=.32
        bs.inputs['Metallic'].default_value=.92
        bs.inputs['Roughness'].default_value=.139
        coord=nt.nodes.new('ShaderNodeTexCoord')
        dot=nt.nodes.new('ShaderNodeVectorMath')
        dot.operation='DOT_PRODUCT'
        dot.inputs[1].default_value=(.22,.78,0)
        nt.links.new(coord.outputs['Generated'],dot.inputs[0])
        ramp=nt.nodes.new('ShaderNodeValToRGB')
        nt.links.new(dot.outputs['Value'],ramp.inputs[0])
        cr=ramp.color_ramp
        cr.elements.remove(cr.elements[1])
        # Alternating softbox reflections and dark flags on the polished faces.
        for j,(pos,gain,white) in enumerate([
            (0,.15,.05),(.13,.73,.2),(.22,.83,.74),(.255,.5,.02),
            (.43,.1,.01),(.49,.16,.02),(.57,.82,.08),(.69,1,.3),
            (.72,.84,.88),(.75,.77,.28),(.92,.28,.01),(1,.5,.23)]):
            el=cr.elements.new(pos) if j else cr.elements[0]
            el.color=(*(min(1.,c*gain+white) for c in color),1)
        nt.links.new(ramp.outputs[0],bs.inputs['Base Color'])
        if name in ('jupyter','scikitlearn','githubactions','amazonwebservices'):
            # Hold the thinnest strokes above the indigo background in every view.
            bs.inputs['Emission Color'].default_value=(*color,1)
        else:
            nt.links.new(ramp.outputs[0],bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value=.38
    # Thin silver shoulder behind each coloured face.
    rim=obj.copy()
    rim.data=d.copy()
    scene.collection.objects.link(rim)
    rim.location.y=.11
    rim.data.extrude=.062
    rim.data.bevel_depth*=1.85
    bind(rim,silver,parent)
    rims.append(rim)
def concept(name,parent,mat):
    def line(points,m=mat,w=.042):
        stroke([(x,0,z) for x,z in points],m,parent,w)
    def circle(x,z,r,m=mat):
        stroke([(x+r*cos(i*T/32),0,z+r*sin(i*T/32)) for i in range(32)],m,parent,.034,True)
    if name=='react':
        for j in range(3):
            a=j*T/6
            coords=[]
            for i in range(56):
                x,z=.5*cos(i*T/56),.187*sin(i*T/56)
                coords.append((x*cos(a)-z*sin(a),.032*(j-1),x*sin(a)+z*cos(a)))
            stroke(coords,mat,parent,.025,True)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.094)
        bind(bpy.context.object,mat,parent)
    if name=='retrieval':
        circle(-.11,.12,.31)
        line([(.1,-.1),(.44,-.45)],silver,.069)
    if name=='agents':
        for i in range(3):
            a=T*i/3+T/4
            x,z=.39*cos(a),.39*sin(a)
            line([(0,0),(x,z)],silver)
            bead((x,0,z),.13,mat,parent)
        bead((0,-.05,0),.145,silver,parent)
    if name=='evaluation':
        for i in range(3):
            x=-.38+.22*i
            line([(x,-.4),(x,-.18+.15*i)],silver,.063)
        line([(-.16,.27),(.035,.085),(.43,.495)],mat,.063)
    if name=='calling':
        for sign in (-1,1):
            line([(.26*sign,.28),(.49*sign,0),(.26*sign,-.28)],silver,.055)
        line([(-.115,-.42),(.115,.42)],mat,.06)
    if name=='local':
        for i in range(3):
            z=.23-.23*i
            line([(-.45,z),(0,z-.2),(.45,z)],silver if i else mat,.064)
        line([(-.45,.23),(0,.43),(.45,.23)],mat,.064)
    if name=='chroma':
        for i in range(3):
            bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.307,depth=.073,location=((i-1)*.2,-i*.055,0),rotation=(T/4,0,0))
            bind(bpy.context.object,[facets[4],facets[2],facets[0]][i],parent)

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


groups=[
 ('ML and data',(-3.16,.5,2.92),['python','pandas','numpy','scikitlearn','jupyter','chroma']),
 ('Web and backend',(3.14,-.92,1.76),['react','javascript','typescript','nodedotjs','express','nextdotjs','fastapi']),
 ('Cloud and delivery',(-3.58,-.45,-1.97),['docker','amazonwebservices','githubactions','git']),
 ('AI engineering and agents',(1.86,.64,-3.04),['agents','calling','evaluation','retrieval','local','opentelemetry']),
 ('Deep learning',(-.28,-1.74,.21),['pytorch'])]
# Each satellite has its own bearing, elevation and apparent weight.
# Coordinates are horizontal, depth, vertical and diameter.
layout=[
 [(-.24,-.78,.06,1.52),(-1.72,.66,.85,.84),(.88,-.55,1.31,1.04),(1.91,-.29,-.45,1.13),(.18,-.7,-1.32,.83),(-1.98,-.59,-.66,.8)],
 [(.21,-.86,.16,1.53),(-1.54,-.51,1.13,.99),(.64,.34,1.7,.8),(1.99,-.38,.68,.95),(1.52,.62,-1.1,.86),(-.91,-.42,-1.18,.87),(-1.92,-.48,-.38,.79)],
 [(.2,-.82,.04,1.67),(-1.53,-.41,1.06,1.14),(1.51,.35,.97,1.02),(-.88,-.26,-1.29,.97)],
 [(-.08,-.73,.14,1.41),(-1.73,-.51,.92,.97),(.77,-.56,1.35,.89),(2.12,.4,.12,1.01),(.8,-.48,-1.27,.91),(-1.45,-.42,-.93,.95)],
 [(0,-.18,.03,1.11)]]
roots=[]
links=[]
rims=[]
for k,(title,pos,names) in enumerate(groups):
    root=empty(title,pos)
    roots.append(root)
    central=k==4
    rx,rz=[(2.12,1.37),(2.04,1.48),(2.03,1.26),(2.08,1.33),(.93,.76)][k]
    tilt=[.24,-.21,-.34,.19,.46][k]
    def orbit(a):
        x=rx*cos(a)
        return (x,.98+.95*sin(a+.6*k),rz*sin(a)+tilt*x)
    # Open outer sweeps share the orbit but cross behind the hub in depth.
    for j in (0,1):
        coords=[]
        for i in range(65):
            a=.91*k+(.42 if j else 0)+T*i/64*(.52 if j else .94)
            x,y,z=orbit(a)
            coords.append((x*(1+.12*j),y+.62*j,z-j*(tilt*x+.49*cos(a+k))))
        stroke(coords,silver if j==0 else wire,root,.012 if j==0 else .009)
        bead(coords[0],.044,lights[k],root)
    for i,name in enumerate(names):
        x,y,z,size=layout[k][i]
        a=math.atan2(z,x)
        hub=empty(name,(x,y,z),root)
        hub.rotation_euler=(.19*sin(a+k)+.075,.115*sin(2*a+.4*k),(.31+.096*cos(a))*(1 if i%2 else -1))
        if name in ('githubactions','scikitlearn','express','jupyter'):
            hub.rotation_euler.z=.095
        mat=facets[k] if not i or i%2 else silver
        if name in ['scikitlearn','numpy','jupyter','express','githubactions','fastapi']:mat=finish(name,(.63,.75,.97),.84,.21,.28)
        if name=='javascript':mat=facets[2]
        if name=='typescript':mat=facets[0]
        hub.scale=(size,)*3
        if name!='react' and (assets/(name+'.svg')).exists():mark(name,hub,mat)
        else:concept(name,hub,mat)
        if i:
            stroke([(0,.4,0),(x*.58,.8,z*.58),(x,y+.2,z)],wire,root,.009)
            bead((x*.58,.8,z*.58),.037,lights[k],root)
        for j in range(7 if i else 21):
            b=a+.21+rng.random()**2*1.42
            u,v,w=orbit(b)
            bead((u+rng.uniform(-.19,.19),v+rng.uniform(-.5,.5),w+rng.uniform(-.19,.19)),rng.uniform(.007,.034),lights[k] if j%2 else silver,root)
    label(title,(0,.1,-1.17 if central else -2.12),root,.306 if central else .388)
    if not central:
        dx,dy,dz=Vector(groups[4][1])-Vector(pos)
        coords=[]
        for step in range(21):
            t=step/20
            coords.append((dx*t+.42*sin(t*T/2),1+dy*t,dz*t-.48*sin(t*T/2)))
        links.append(stroke(coords,wire,root,.012))
bpy.context.view_layer.update()
if sys.argv[-1] in ('budget','export'):
    # Geometry feasibility study only. Batch by cluster and omit separate chrome backs.
    selected=[o for o in parts if o not in rims and not (o.type=='MESH' and o.name.startswith('Icosphere') and o.dimensions.x<.12)]
    for o in selected:
        if o.type=='CURVE' and o.data.dimensions=='2D':
            o.data.bevel_depth=0
            o.data.resolution_u=2
            o.data.extrude=.094
    if sys.argv[-1]=='export':
        # Retain one pivot per tool. The browser draws the moving particles.
        export=[]
        for k,root in enumerate(roots):
            root.name='Orbit_'+str(k)
            export.append(root)
            hubs=[o for o in root.children if o.type=='EMPTY']
            for pivot in [root,*hubs]:
                batch=[o for o in pivot.children if o in selected and o not in links]
                bpy.ops.object.select_all(action='DESELECT')
                for o in batch:o.select_set(True)
                bpy.context.view_layer.objects.active=batch[0]
                bpy.ops.object.convert(target='MESH')
                if len(batch)>1:bpy.ops.object.join()
                obj=bpy.context.object
                obj.name='Frame_'+str(k) if pivot==root else 'Body_'+pivot.name
                export.append(obj)
                if pivot!=root:export.append(pivot)
        studio.BUILD=studio.BUILD/'stack-v2'
        studio.export_glb('tools',export)
        sys.exit(0)
    batches=[]
    for root in roots:
        bpy.ops.object.select_all(action='DESELECT')
        batch=[o for o in root.children_recursive if o in selected]
        for o in batch:o.select_set(True)
        bpy.context.view_layer.objects.active=batch[0]
        bpy.ops.object.convert(target='MESH')
        bpy.ops.object.join()
        o=bpy.context.object
        o.name='Cluster '+root.name
        batches.append(o)
    print('Triangles:',sum(sum(len(f.vertices)-2 for f in o.data.polygons) for o in batches))
    studio.BUILD=studio.BUILD/'stack-v2'
    studio.export_glb('prototype',batches)
    sys.exit(0)
def render(name,w,h,scale,x=0,z=0):
    scene.render.resolution_x=w
    scene.render.resolution_y=h
    distance=24 if name=='overview' else 42 if name=='phone' else 11
    camera.location=(x,-distance,z)
    camera.data.lens=camera.data.sensor_width*distance/scale
    scene.render.filepath=str(studio.PREVIEWS/('stack-v2-'+name+'.png'))
    bpy.ops.render.render(write_still=True)
render('overview',1536,1280,13.62,-.19,-.17)
for i,name in enumerate(['data','web','cloud','agents','learning']):
    for j,r in enumerate(roots):
        for o in r.children_recursive:o.hide_render=i!=j
    for o in links:o.hide_render=True
    x,y,z=roots[i].location
    render(name,1060,840,7.23 if i!=4 else 4.34,x,z-.14)
    if i==1:
        # Off-axis view for checking the thickness of the metal and the spacing of the rings.
        caption=next(o for o in roots[i].children if o.type=='FONT')
        caption.hide_render=True
        camera.location=(x+3.4,y-8.6,z+2.25)
        camera.rotation_euler=(Vector((x,y,z+.18))-camera.location).to_track_quat('-Z','Y').to_euler()
        camera.data.lens=51
        scene.render.resolution_x=1280
        scene.render.resolution_y=880
        scene.render.filepath=str(studio.PREVIEWS/'stack-v2-angle.png')
        bpy.ops.render.render(write_still=True)
        camera.rotation_euler=(T/4,0,0)
for j,r in enumerate(roots):
    for o in r.children_recursive:o.hide_render=False
    r.location=[(-.14,0,8.88),(.1,0,3.76),(-.15,0,-4.8),(.08,0,-9.46),(-.05,0,-.68)][j]
for o in links:o.hide_render=True
render('phone',720,2520,25.7,z=-.66)
