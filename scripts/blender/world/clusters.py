"""Four About selections. Run with Blender 5.2 in background mode.
Local X is screen right, Z is up. The preview camera and type stay out of the GLB.
"""
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector, Matrix

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import studio

studio.clear_scene()
rng = random.Random(71)
tau = math.tau
scene = bpy.context.scene
items = [
    ("Origins", (-1.6, 0.3, 1.62), (0.25, 0.51, 1.0)),
    ("Experience", (1.48, -0.35, 1.33), (0.96, 0.055, 0.19)),
    ("How I learn", (-1.46, -0.48, -1.18), (0.52, 0.29, 1.0)),
    ("Direction", (1.62, 0.36, -1.55), (0.17, 0.78, 0.86)),
]


def bead(position, radius, stretch=(1,1,1), detail=1):
    if radius < 0.055:
        # Four-sided sparks need only four triangles, even at full zoom.
        points = [mesh.verts.new(Vector(position)+Vector(v)*radius) for v in
                  [(1,0,-0.55),(-0.5,0.86,-0.55),(-0.5,-0.86,-0.55),(0,0,1.2)]]
        for i in range(4):
            mesh.faces.new(points[:i]+points[i+1:])
        return
    verts = bmesh.ops.create_icosphere(mesh, subdivisions=detail, radius=radius)["verts"]
    for v in verts:
        v.co = Vector(position) + v.co * Vector(stretch)


def strand(points, thickness=0.009):
    previous = None
    for i, p in enumerate(points):
        tangent = (points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
        basis = tangent.to_track_quat('Z','Y')
        loop = [mesh.verts.new(p + basis @ Vector((math.cos(a)*thickness, math.sin(a)*thickness,0)))
                for a in (0,tau/3,2*tau/3)]
        if previous:
            for j in range(3):
                mesh.faces.new((previous[j-1],previous[j],loop[j],loop[j-1]))
        previous = loop


def orbit(radius, tilt, slope):
    rotation = Matrix.Rotation(slope,3,'Y') @ Matrix.Rotation(tilt,3,'X')
    path = [rotation @ Vector((radius*math.cos(i*tau/56),radius*math.sin(i*tau/56),0)) for i in range(57)]
    strand(path)
    for i in (6,23,40):
        bead(path[i],0.058,detail=2)


def origins():
    # A single seed surrounded by a loose shell of points.
    bead((0,0,0),0.42,detail=3)
    orbit(1.09,0.3,-0.42)
    orbit(0.88,0.62,0.88)
    for i in range(56):
        z = (i+0.5)/28-1
        r = math.sqrt(1-z*z)
        bead(Vector((r*math.cos(i*2.4),r*math.sin(i*2.4),z))*0.64,rng.uniform(0.018,0.05))


def systems():
    # A modular assembly with exposed links between the modules.
    rotation = Matrix.Rotation(-0.48,3,'X') @ Matrix.Rotation(0.68,3,'Z')
    for x in range(3):
        for y in range(3):
            for z in range(3):
                point = Vector((x-1,y-1,z-1))*0.49
                if (x,y,z) in [(0,0,2),(2,0,1),(2,2,0)]:
                    continue
                verts = bmesh.ops.create_cube(mesh,size=0.34)["verts"]
                edges = {edge for vert in verts for edge in vert.link_edges}
                result = bmesh.ops.bevel(mesh, geom=verts+list(edges), offset=0.026, segments=1, affect='EDGES')
                for v in result["verts"]:
                    v.co = rotation @ (v.co+point)
                for axis in range(3):
                    if point[axis]<0.48:
                        end = point.copy()
                        end[axis]+=0.49
                        strand([rotation@point,rotation@end],0.019)


def learning():
    for side in (0,math.pi):
        path = []
        for i in range(49):
            t = i/48
            a = 1.5*tau*t+side
            p = Vector((1.02*(2*t-1),0.43*math.cos(a),0.43*math.sin(a)+0.34*(2*t-1)))
            path.append(p)
            if i%3==0:
                bead(p,0.095,detail=2)
                if side==0:
                    strand([p,Vector((p.x,-p.y,0.68*(2*t-1)-p.z))])
        strand(path,0.018)


def direction():
    for i in range(17):
        a = i*2.4
        r = 0.18*math.sqrt(i)
        base = Vector((r*math.cos(a),r*math.sin(a),-0.54))
        height = 1.8-r*1.6+rng.uniform(-0.13,0.13)
        tip = mesh.verts.new(base+Vector((0.13,0,height)))
        bottom = mesh.verts.new(base-Vector((0,0,0.26)))
        belt = [mesh.verts.new(base+Vector((0.14*math.cos(j*tau/5),0.14*math.sin(j*tau/5),height*0.58))) for j in range(5)]
        for j in range(5):
            mesh.faces.new((belt[j-1],belt[j],tip))
            mesh.faces.new((belt[j],belt[j-1],bottom))
    orbit(1.02,0.26,0.16)


objects = []
for (name,center,color), build in zip(items,[origins,systems,learning,direction]):
    mesh = bmesh.new()
    build()
    for i in range(44):
        a = rng.random()*tau
        r = rng.uniform(0.83,1.33)
        bead((r*math.cos(a),rng.uniform(-0.85,0.85),0.76*r*math.sin(a)),rng.uniform(0.009,0.035))
    obj = studio.mesh_object(name,mesh)
    obj.location = center
    # Bake directional highlights into vertex colours so each selectable cluster
    # has one opaque material, with no shadow maps or texture requests.
    colors = obj.data.color_attributes.new(name="Tint",type='BYTE_COLOR',domain='CORNER')
    light = Vector((-0.55,-0.45,0.82)).normalized()
    for face in obj.data.polygons:
        face.use_smooth = name != "Experience" and name != "Direction"
        facing = max(0,face.normal.dot(light))
        edge = (1-abs(face.normal.y))**4
        fine = face.area<0.014
        amount = 0.12+0.79*facing+0.32*edge
        if fine:
            amount = 0.94
        for index in face.loop_indices:
            # Silver chamfers catch the strip lights. Darker facets retain the cluster tint.
            if name == "Experience" and fine:
                colors.data[index].color = (0.76,0.81,1,1)
                continue
            colors.data[index].color = (*[min(1,c*amount+(0 if fine else 0.39*facing**12)) for c in color],1)
    mat = studio.principled(name, **{"Metallic":0.73,"Roughness":0.145,"Coat Weight":0.48,"Coat Roughness":0.09})
    nodes = mat.node_tree.nodes
    tint = nodes.new('ShaderNodeVertexColor')
    tint.layer_name = "Tint"
    shader = nodes.get("Principled BSDF")
    mat.node_tree.links.new(tint.outputs[0],shader.inputs["Base Color"])
    obj.data.materials.append(mat)
    objects.append(obj)
bpy.context.view_layer.update()
# Keep studies outside the site's build/*.glb optimisation sweep.
studio.BUILD = studio.BUILD / 'previews'
studio.export_glb('about_clusters',objects)

studio.studio_world()
scene.render.engine = 'CYCLES'
scene.cycles.samples = 14
scene.cycles.max_bounces = 2
scene.cycles.use_denoising = True
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
camera = studio.camera_at((0,-12,0),(0,0,0),50)
camera.data.type = 'PERSP'
# The indigo falloff is a preview equivalent of the Hero glow card.
world = scene.world.node_tree
mix = next(node for node in world.nodes if node.type == "MIX")
distance = world.nodes.new("ShaderNodeVectorMath")
distance.operation = "DISTANCE"
distance.inputs[1].default_value = (0.48,0.55,0)
world.links.new(world.nodes.new("ShaderNodeTexCoord").outputs["Window"], distance.inputs[0])
halo = world.nodes.new("ShaderNodeValToRGB")
ramp = halo.color_ramp
ramp.interpolation = "EASE"
ramp.elements[0].color = (0.044,0.047,0.17,1)
ramp.elements[1].position = 0.64
ramp.elements[1].color = (0.003,0.002,0.013,1)
world.links.new(distance.outputs["Value"],halo.inputs[0])
world.links.new(halo.outputs[0],mix.inputs["B"])
# Studio lights approximate the site's environment for preview.
for x,z,energy in [(-3,6,1100),(4,-1,560),(-5,-2,440)]:
    lamp = bpy.data.lights.new("Softbox","AREA")
    lamp.energy = energy
    lamp.shape = "RECTANGLE"
    lamp.size = 5
    lamp.size_y = 1.2
    lamp.color = (0.58,0.68,1) if x<0 else (1,0.55,0.68)
    obj = bpy.data.objects.new("Softbox",lamp)
    scene.collection.objects.link(obj)
    obj.location = (x,-5,z)
    obj.rotation_euler = (-obj.location).to_track_quat('-Z','Y').to_euler()


def label(body,x,z,size,color):
    data = bpy.data.curves.new('Caption','FONT')
    data.align_x = 'CENTER'
    data.body = body
    data.size = size
    obj = bpy.data.objects.new('Caption',data)
    scene.collection.objects.link(obj)
    obj.location = (x,0,z)
    obj.rotation_euler.x = math.pi/2
    data.materials.append(studio.principled('Type',**{"Base Color":(0,0,0,1),"Emission Color":(*color,1),"Emission Strength":1.6}))
    return obj


def render(name,w,h,scale,x,z):
    camera.location = (x,-12,z)
    camera.data.lens = 12*camera.data.sensor_width/scale
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.filepath = str(studio.PREVIEWS / f"about-{name}.png")
    bpy.ops.render.render(write_still=True)


labels = [label(name,p[0],p[2]-1.23,0.24,(0.9,0.87,1)) for name,p,c in items]
render("overview",1200,1000,8.4,0,-0.12)
for caption in labels:
    caption.data.size = 0.32
render("phone",540,660,8.15,0,-0.12)
for caption in labels:
    caption.hide_render = True
for selected, (name, center, color) in enumerate(items):
    for index, obj in enumerate(objects):
        obj.hide_render = index != selected
    x, y, z = center
    caption = label(name,x,z-1.29,0.18,(0.9,0.87,1))
    render(name.lower().replace(" ","-"),1000,760,4.22,x,z-0.1)
    caption.hide_render = True
