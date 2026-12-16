"""Hero core (DESIGN 5.4): a faceted, bevelled octagonal glass ring with a chrome
inner edge. It frames the portrait medallion, so its axis faces the camera:
Blender's Y axis, which the +Y-up glTF export turns into three.js Z.

Run only as:
    /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python scripts/blender/hero_core.py

Writes docs/previews/hero_core.png and build/hero_core.glb (1 unit = 1 metre).
"""

import math
import sys
from pathlib import Path

import bmesh

sys.path.insert(0, str(Path(__file__).resolve().parent))
import studio  # noqa: E402

SIDES = 8
OUTER = 0.5  # circumradius, metres
INNER = 0.36
DEPTH = 0.12
RIDGE = 0.035  # how far the facet crest stands out from each face
# The chrome band lines the inner wall and stands a little proud of both faces.
CHROME_INNER = 0.34
CHROME_OUTER = 0.362
CHROME_DEPTH = 0.14


def octagon_ring(r_in: float, r_out: float, depth: float, ridge: float = 0.0) -> bmesh.types.BMesh:
    """A closed octagonal ring around the Y axis, flat side at the top. With a
    ridge, each face rises to a crest at mid radius, so every side has two
    facets per face that catch the studio strips at different angles."""
    bm = bmesh.new()
    half = depth / 2
    r_mid = (r_in + r_out) / 2
    angles = [2 * math.pi * i / SIDES + math.pi / SIDES for i in range(SIDES)]

    def loop(radius: float, y: float):
        return [bm.verts.new((radius * math.cos(a), y, radius * math.sin(a))) for a in angles]

    of, ob = loop(r_out, -half), loop(r_out, half)
    inf, ib = loop(r_in, -half), loop(r_in, half)
    mf = loop(r_mid, -half - ridge) if ridge else None
    mb = loop(r_mid, half + ridge) if ridge else None
    for i in range(SIDES):
        j = (i + 1) % SIDES
        if mf and mb:
            bm.faces.new((of[i], of[j], mf[j], mf[i]))
            bm.faces.new((mf[i], mf[j], inf[j], inf[i]))
            bm.faces.new((ob[j], ob[i], mb[i], mb[j]))
            bm.faces.new((mb[j], mb[i], ib[i], ib[j]))
        else:
            bm.faces.new((of[i], of[j], inf[j], inf[i]))
            bm.faces.new((ob[j], ob[i], ib[i], ib[j]))
        bm.faces.new((of[j], of[i], ob[i], ob[j]))
        bm.faces.new((inf[i], inf[j], ib[j], ib[i]))
    return bm


def build():
    studio.clear_scene()
    glass = studio.mesh_object("HeroCore_Glass", octagon_ring(INNER, OUTER, DEPTH, ridge=RIDGE))
    glass.data.materials.append(studio.glass_material())
    studio.bevel_and_weight(glass, width=0.018, segments=2)

    chrome = studio.mesh_object("HeroCore_Chrome", octagon_ring(CHROME_INNER, CHROME_OUTER, CHROME_DEPTH))
    chrome.data.materials.append(studio.chrome_material())
    studio.bevel_and_weight(chrome, width=0.004, segments=2)
    return [glass, chrome]


def glow_card() -> None:
    """Preview only, never exported: the site's glow card (world/GlowCard.tsx), an
    emissive radial gradient behind the ring that the glass refracts."""
    import bpy

    bpy.ops.mesh.primitive_plane_add(size=3.2, location=(0.0, 0.9, 0.0), rotation=(math.pi / 2, 0.0, 0.0))
    card = bpy.context.active_object
    card.name = "PreviewGlowCard"
    mat = bpy.data.materials.new("preview_glow")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    coord = nodes.new("ShaderNodeTexCoord")
    centre = nodes.new("ShaderNodeVectorMath")
    centre.operation = "MULTIPLY_ADD"
    centre.inputs[1].default_value = (2.0, 2.0, 0.0)
    centre.inputs[2].default_value = (-1.0, -1.0, 0.0)
    links.new(coord.outputs["Generated"], centre.inputs[0])
    grad = nodes.new("ShaderNodeTexGradient")
    grad.gradient_type = "SPHERICAL"
    links.new(centre.outputs[0], grad.inputs["Vector"])
    ramp = nodes.new("ShaderNodeValToRGB")
    elems = ramp.color_ramp.elements
    elems[0].position, elems[0].color = 0.0, (*studio.BG_DEEP, 1.0)
    elems[1].position, elems[1].color = 1.0, (0.3, 0.28, 0.45, 1.0)  # pale lavender core
    mid = elems.new(0.55)
    mid.color = (0.05, 0.056, 0.2, 1.0)  # lifted indigo, a little under #4a4f92 in linear
    edge = elems.new(0.2)
    edge.color = (0.012, 0.011, 0.04, 1.0)  # close to the canvas colour, as on the site
    links.new(grad.outputs["Fac"], ramp.inputs["Fac"])
    emit = nodes.new("ShaderNodeEmission")
    links.new(ramp.outputs["Color"], emit.inputs["Color"])
    out = nodes.new("ShaderNodeOutputMaterial")
    links.new(emit.outputs[0], out.inputs["Surface"])
    card.data.materials.append(mat)


def main() -> None:
    meshes = build()
    glow_card()
    studio.studio_world()
    studio.camera_at((0.75, -3.1, 0.45), (0.0, 0.0, 0.0), lens=85)
    print("preview:", studio.render_preview("hero_core").relative_to(studio.ROOT))
    print("glb:", studio.export_glb("hero_core", meshes).relative_to(studio.ROOT))


if __name__ == "__main__":
    main()
