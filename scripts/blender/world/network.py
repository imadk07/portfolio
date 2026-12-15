"""Input study. Run headless with Blender. Only the network goes to build/.
The portrait, existing glass ring and studio lighting are preview context.
"""
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import hero_core
import studio

TAU = math.tau
scene = bpy.context.scene
ring = hero_core.build()
for piece in ring:
    piece.scale = (1.6,) * 3

# Opaque polished nodes avoid a refraction pass per neuron.
def finish(name, color, strength, metal=0.2):
    return studio.principled(name, **{
        "Base Color": (*color, 1), "Metallic": metal, "Roughness": 0.2,
        "Emission Color": (*color, 1), "Emission Strength": strength,
    })


materials = [
    finish("Midnight pearl", (0.045, 0.065, 0.21), 0.08, 0.76),
    finish("Mist", (0.34, 0.47, 1.0), 2),
    finish("Signal", (1, 0.008, 0.075), 5),
    finish("Filament", (0.085, 0.105, 0.32), 0.42),
]
batches = [bmesh.new() for _ in materials]


def wire(points, radius, material, sides=4):
    """Sweep a light tube through the path with shared vertices at each joint."""
    mesh = batches[material]
    previous = None
    for i, point in enumerate(points):
        tangent = (points[min(i+1, len(points)-1)] - points[max(0, i-1)]).normalized()
        axis = Vector((0, 1, 0)) if abs(tangent.y) < 0.9 else Vector((0, 0, 1))
        u = tangent.cross(axis).normalized() * radius
        v = tangent.cross(u)
        loop = [mesh.verts.new(point + u*math.cos(TAU*j/sides) + v*math.sin(TAU*j/sides)) for j in range(sides)]
        if previous:
            for j in range(sides):
                mesh.faces.new((previous[j-1], previous[j], loop[j], loop[j-1]))
        previous = loop


def arc(center, radius, start, end, thickness, material, segments):
    angles = [start+(end-start)*j/segments for j in range(segments+1)]
    wire([center + Vector((radius*math.cos(a), 0, radius*math.sin(a))) for a in angles], thickness, material)


def neuron(point, active):
    sphere = bmesh.ops.create_icosphere(batches[0], subdivisions=2, radius=0.139)
    bmesh.ops.translate(batches[0], verts=sphere["verts"], vec=point)
    channel = 2 if active else 1
    arc(point, 0.148, 0, TAU, 0.009, channel, 24)
    arc(point+Vector((0,-0.132,0)), 0.049, 0, TAU, 0.009, channel, 12)


# Two shallow fans open around the medallion. The active route converges at the rim.
layers = []
for depth, count, width, height in [(8,2,1.8,2.55),(5.6,8,3.35,1.85),(2.7,8,2.62,1.03)]:
    layer = []
    for i in range(count):
        t = 2*i/(count-1)-1
        p = Vector((width*t, depth+0.5*t*t, height-(2.35 if count>2 else 0)*t*t))
        layer.append(p)
        neuron(p, i in (0,count-1) if count==2 else i in (1,6))
    layers.append(layer)

for k, (left, right) in enumerate(zip(layers, layers[1:])):
    for i, a in enumerate(left):
        for j, b in enumerate(right):
            on = j in (1,6) and i == (j if k else int(j>3))
            wire([a,b], 0.014 if on else 0.005, 2 if on else 3)

for i, p in enumerate(layers[-1]):
    angle = math.atan2(p.z,p.x)
    end = Vector((0.79*math.cos(angle),0,0.79*math.sin(angle)))
    wire([p,end],0.012 if i in (1,6) else 0.006,2 if i in (1,6) else 1)

for i in range(8):
    a = TAU*i/8
    arc(Vector((0,-0.06,0)),0.842,a+0.024,a+TAU/8-0.024,0.006,2 if i in (0,3,4,7) else 1,14)
    for j in range(7):
        angle = a+TAU*j/56
        ray = Vector((math.cos(angle),0,math.sin(angle)))
        wire([ray*0.88,ray*(0.95 if j==0 else 0.9)],0.004,1)

objects = []
for mesh, material in zip(batches,materials):
    obj = studio.mesh_object(material.name,mesh)
    obj.data.materials.append(material)
    for face in obj.data.polygons:
        face.use_smooth = True
    objects.append(obj)
studio.export_glb("input_network",objects)

# Portrait is a preview proxy for the site's existing image.
bpy.ops.mesh.primitive_circle_add(vertices=64,radius=0.548,fill_type='NGON',rotation=(math.pi/2,0,0))
portrait = bpy.context.object
mat = finish("Portrait",(1,1,1),1.15)
nodes = mat.node_tree.nodes
texture = nodes.new("ShaderNodeTexImage")
texture.image = bpy.data.images.load(str(studio.ROOT/"docs/mockups/assets/avatar.jpg"))
links = mat.node_tree.links
links.new(nodes.new("ShaderNodeTexCoord").outputs["Generated"],texture.inputs[0])
shader = nodes.get("Principled BSDF")
links.new(texture.outputs[0],shader.inputs["Emission Color"])
shader.inputs["Base Color"].default_value = (0,0,0,1)
shader.inputs["Specular IOR Level"].default_value = 0
portrait.data.materials.append(mat)

studio.studio_world()
scene.render.engine = "CYCLES"
scene.cycles.samples = 16
scene.cycles.max_bounces = 5
scene.cycles.use_denoising = True
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
studio.PREVIEWS.mkdir(exist_ok=True,parents=True)
# Soft halation for the stills only. The asset has no compositor dependency.
tree = bpy.data.node_groups.new("Preview bloom", "CompositorNodeTree")
scene.compositing_node_group = tree
tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
source = tree.nodes.new("CompositorNodeRLayers")
bloom = tree.nodes.new("CompositorNodeGlare")
bloom.inputs["Type"].default_value = "Fog Glow"
bloom.inputs["Threshold"].default_value = 0.85
bloom.inputs["Strength"].default_value = 0.55
output = tree.nodes.new("NodeGroupOutput")
tree.links.new(source.outputs["Image"], bloom.inputs["Image"])
tree.links.new(bloom.outputs["Image"], output.inputs["Image"])
for name, width, height, location, target, lens in [
    ("opening",1280,800,(0,-5.8,0.3),(-1.26,0,0.12),30),
    ("reveal",1280,800,(3.2,-5.2,10.5),(0,4.1,1),30),
    ("phone",540,1170,(0,-10,1),(0,0,-3.4),27),
]:
    studio.camera_at(location,target,lens)
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.filepath = str(studio.PREVIEWS/f"input-{name}.png")
    bpy.ops.render.render(write_still=True)
