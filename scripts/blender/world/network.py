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
    finish("Midnight pearl", (0.09, 0.13, 0.36), 0.04, 0.58),
    finish("Mist", (0.23, 0.42, 1.0), 2.7),
    finish("Signal", (1, 0.003, 0.058), 7),
    finish("Filament", (0.05, 0.075, 0.24), 0.32),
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
    # Larger foreground beads and finer distant halos reinforce the layer spacing.
    radius = 0.21 if point.y < 4 else 0.17
    sphere = bmesh.ops.create_icosphere(batches[0], subdivisions=2, radius=radius)
    bmesh.ops.translate(batches[0], verts=sphere["verts"], vec=point)
    channel = 2 if active else 1
    arc(point, radius*1.09, 0, TAU, 0.008, channel, 24)
    if active:
        arc(point+Vector((0,-radius*0.96,0)), radius*0.31, 0, TAU, 0.012, channel, 12)


# Two shallow fans open around the medallion. The active route converges at the rim.
layers = []
for depth, count, width, height in [(8,2,2.2,3.45),(5.7,8,3.65,2.22),(2.5,8,2.43,0.94)]:
    layer = []
    for i in range(count):
        t = 2*i/(count-1)-1
        p = Vector((width*t, depth+0.5*t*t, height-(2.7 if count>2 else 0)*t*t))
        layer.append(p)
        neuron(p, i in (0,count-1) if count==2 else i in (1,6))
    layers.append(layer)

for k, (left, right) in enumerate(zip(layers, layers[1:])):
    for i, a in enumerate(left):
        for j, b in enumerate(right):
            on = j in (1,6) and i == (j if k else int(j>3))
            # Leave sight lines through the middle of the fan.
            if k and abs(i-j)>3:
                continue
            wire([a,b], 0.016 if on else 0.005, 2 if on else 3)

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

def softbox(name, location, target, color, watts, size):
    light = bpy.data.lights.new(name, "AREA")
    light.energy = watts
    light.color = color
    light.shape = "DISK"
    light.size = size
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat("-Z", "Y").to_euler()


studio.studio_world()
softbox("Moon", (-4, -1, 6), (0, 3, 1), (0.48, 0.64, 1), 650, 4)
softbox("Ruby rim", (4, 3, 1.8), (0, 1, 0), (1, 0.025, 0.12), 340, 2)
softbox("Indigo rim", (-2, 7, 0), (0, 2, 1), (0.18, 0.2, 1), 450, 3)

# A soft pool behind the network. Only camera rays see this preview backdrop.
world = scene.world.node_tree
mix = next(node for node in world.nodes if node.type == "MIX")
distance = world.nodes.new("ShaderNodeVectorMath")
distance.operation = "DISTANCE"
world.links.new(world.nodes.new("ShaderNodeTexCoord").outputs["Window"], distance.inputs[0])
halo = world.nodes.new("ShaderNodeValToRGB")
ramp = halo.color_ramp
ramp.interpolation = "EASE"
ramp.elements[0].color = (0.061, 0.081, 0.255, 1)
ramp.elements[1].position = 0.54
ramp.elements[1].color = (0.003, 0.002, 0.013, 1)
ramp.elements.new(0.26).color = (0.022, 0.019, 0.092, 1)
world.links.new(distance.outputs["Value"], halo.inputs[0])
world.links.new(halo.outputs[0], mix.inputs["B"])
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
bloom.inputs["Strength"].default_value = 1.35
output = tree.nodes.new("NodeGroupOutput")
tree.links.new(source.outputs["Image"], bloom.inputs["Image"])
tree.links.new(bloom.outputs["Image"], output.inputs["Image"])
for name, width, height, location, target, lens in [
    ("opening",1280,800,(0,-5.8,0.3),(-1.26,0,0.12),30),
    ("reveal",1280,800,(5.6,-5.6,10.4),(0,4.1,1.4),29),
    ("phone",540,1170,(0,-10,1),(0,0,-3.3),25),
]:
    center = {"opening": (0.7,0.56,0), "reveal": (0.5,0.54,0), "phone": (0.5,0.76,0)}
    distance.inputs[1].default_value = center[name]
    studio.camera_at(location,target,lens)
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.filepath = str(studio.PREVIEWS/f"input-{name}.png")
    bpy.ops.render.render(write_still=True)
