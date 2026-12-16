"""Shared helpers for the headless asset scripts (DESIGN 5.4).

Run each asset script only as:
    /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python scripts/blender/<asset>.py

Everything is built in code: no downloaded models, textures, HDRIs or add-ons.
The preview lighting mirrors the site's Lightformer studio (DESIGN 5.3) with a
procedural world, so nothing is loaded from disk.
"""

from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
PREVIEWS = ROOT / "docs" / "previews"
# Open fonts (SIL OFL 1.1) baked into the 3D type; licences sit beside them in scripts/blender/fonts.
SERIF_FONT = ROOT / "scripts" / "blender" / "fonts" / "Newsreader72pt-Regular.ttf"
MONO_FONT = ROOT / "scripts" / "blender" / "fonts" / "JetBrainsMono-Regular.ttf"
BUILD = ROOT / "build"

BG_DEEP = (0.0052, 0.0040, 0.0194)  # #100d26 in linear
STRIP = (0.83, 0.79, 0.85)  # #ece6ee in linear
INDIGO = (0.036, 0.048, 0.168)  # #353e73 in linear


def clear_scene() -> None:
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for block in list(coll):
            coll.remove(block)


def mesh_object(name: str, bm: bmesh.types.BMesh) -> bpy.types.Object:
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def bevel_and_weight(obj: bpy.types.Object, width: float, segments: int) -> None:
    """Bevel, then Weighted Normal, both applied (DESIGN 5.4 step 3)."""
    for poly in obj.data.polygons:
        poly.use_smooth = True
    bevel = obj.modifiers.new("Bevel", "BEVEL")
    bevel.width = width
    bevel.segments = segments
    bevel.limit_method = "ANGLE"
    bevel.harden_normals = True
    weighted = obj.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
    weighted.keep_sharp = True
    bpy.context.view_layer.objects.active = obj
    for obj_ in bpy.context.view_layer.objects:
        obj_.select_set(obj_ is obj)
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def principled(name: str, **inputs: object) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    for key, value in inputs.items():
        bsdf.inputs[key].default_value = value
    return mat


def glass_material() -> bpy.types.Material:
    mat = principled(
        "glass",
        **{"Base Color": (0.95, 0.95, 1.0, 1.0), "Roughness": 0.05, "IOR": 1.5, "Transmission Weight": 1.0},
    )
    if hasattr(mat, "surface_render_method"):
        mat.surface_render_method = "DITHERED"
    if hasattr(mat, "use_raytrace_refraction"):
        mat.use_raytrace_refraction = True
    return mat


def chrome_material() -> bpy.types.Material:
    return principled(
        "chrome",
        **{
            "Base Color": (1.0, 1.0, 1.0, 1.0),
            "Metallic": 1.0,
            "Roughness": 0.18,
            "Coat Weight": 1.0,
            "Coat Roughness": 0.08,
        },
    )


def _math(nodes, links, op, a, b=None):
    node = nodes.new("ShaderNodeMath")
    node.operation = op
    for i, value in enumerate((a, b)):
        if value is None:
            continue
        if isinstance(value, (int, float)):
            node.inputs[i].default_value = value
        else:
            links.new(value, node.inputs[i])
    return node.outputs[0]


def _band(nodes, links, value, lo, hi):
    return _math(nodes, links, "MULTIPLY", _math(nodes, links, "GREATER_THAN", value, lo), _math(nodes, links, "LESS_THAN", value, hi))


def studio_world() -> None:
    """Procedural softboxes: two side strips, an overhead panel and an indigo rim
    behind. The camera itself sees only the deep background colour."""
    world = bpy.data.worlds.new("Studio")
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    nodes.clear()
    coord = nodes.new("ShaderNodeTexCoord")
    sep = nodes.new("ShaderNodeSeparateXYZ")
    links.new(coord.outputs["Generated"], sep.inputs[0])
    x, y, z = sep.outputs["X"], sep.outputs["Y"], sep.outputs["Z"]
    ax = _math(nodes, links, "ABSOLUTE", x)
    az = _math(nodes, links, "ABSOLUTE", z)

    side = _math(nodes, links, "MULTIPLY", _band(nodes, links, ax, 0.3, 0.75), _math(nodes, links, "LESS_THAN", az, 0.7))
    side = _math(nodes, links, "MULTIPLY", side, _math(nodes, links, "LESS_THAN", y, 0.3))
    top = _math(nodes, links, "MULTIPLY", _math(nodes, links, "GREATER_THAN", z, 0.85), _math(nodes, links, "LESS_THAN", ax, 0.45))
    rim = _math(nodes, links, "MULTIPLY", _math(nodes, links, "GREATER_THAN", y, 0.55), _math(nodes, links, "LESS_THAN", az, 0.55))

    def scaled(mask, colour, strength):
        vec = nodes.new("ShaderNodeVectorMath")
        vec.operation = "SCALE"
        vec.inputs[0].default_value = tuple(c * strength for c in colour)
        links.new(mask, vec.inputs["Scale"])
        return vec.outputs[0]

    def add(a, b):
        vec = nodes.new("ShaderNodeVectorMath")
        vec.operation = "ADD"
        links.new(a, vec.inputs[0])
        links.new(b, vec.inputs[1])
        return vec.outputs[0]

    base = nodes.new("ShaderNodeVectorMath")
    base.operation = "ADD"
    base.inputs[0].default_value = BG_DEEP
    base.inputs[1].default_value = (0.0, 0.0, 0.0)
    lit = add(add(add(base.outputs[0], scaled(side, STRIP, 3.0)), scaled(top, STRIP, 1.5)), scaled(rim, INDIGO, 0.6))

    path = nodes.new("ShaderNodeLightPath")
    mix = nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    links.new(path.outputs["Is Camera Ray"], mix.inputs["Factor"])
    links.new(lit, mix.inputs["A"])
    mix.inputs["B"].default_value = (*BG_DEEP, 1.0)
    bg = nodes.new("ShaderNodeBackground")
    links.new(mix.outputs["Result"], bg.inputs["Color"])
    out = nodes.new("ShaderNodeOutputWorld")
    links.new(bg.outputs[0], out.inputs[0])


def camera_at(location: tuple[float, float, float], target: tuple[float, float, float], lens: float) -> bpy.types.Object:
    cam_data = bpy.data.cameras.new("PreviewCamera")
    cam_data.lens = lens
    cam = bpy.data.objects.new("PreviewCamera", cam_data)
    bpy.context.scene.collection.objects.link(cam)
    cam.location = location
    direction = Vector(target) - Vector(location)
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    return cam


def _strip_metadata(render) -> None:
    """No stamp or metadata in the PNG: the file path would carry the account name."""
    render.use_stamp = False
    for attr in dir(render):
        if attr.startswith("use_stamp_") and isinstance(getattr(render, attr), bool):
            setattr(render, attr, False)


def render_preview(asset: str, size: int = 1024) -> Path:
    scene = bpy.context.scene
    render = scene.render
    engines = {item.identifier for item in render.bl_rna.properties["engine"].enum_items}
    render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in engines else "BLENDER_EEVEE_NEXT"
    eevee = scene.eevee
    eevee.taa_render_samples = 64
    if hasattr(eevee, "use_raytracing"):
        eevee.use_raytracing = True
    scene.view_settings.view_transform = "AgX"
    render.resolution_x = size
    render.resolution_y = size
    render.resolution_percentage = 100
    render.film_transparent = False
    render.image_settings.file_format = "PNG"
    render.image_settings.color_mode = "RGB"
    _strip_metadata(render)
    PREVIEWS.mkdir(parents=True, exist_ok=True)
    out = PREVIEWS / f"{asset}.png"
    render.filepath = str(out)
    bpy.ops.render.render(write_still=True)
    return out


def export_glb(asset: str, objects: list[bpy.types.Object]) -> Path:
    """glTF 2.0 binary, +Y up, modifiers applied, meshes only (DESIGN 5.4 step 5)."""
    BUILD.mkdir(parents=True, exist_ok=True)
    for obj in bpy.context.view_layer.objects:
        obj.select_set(obj in objects)
    bpy.context.view_layer.objects.active = objects[0]
    out = BUILD / f"{asset}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(out),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_extras=False,
        export_animations=False,
        export_materials="EXPORT",
    )
    return out
