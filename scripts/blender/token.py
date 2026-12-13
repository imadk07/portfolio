"""Stack token (DESIGN 5.4): one bevelled chrome pill about 0.12 units across,
instanced for every tool in A5. Its face looks down Blender's -Y axis, which the
+Y-up glTF export turns into three.js +Z, towards the camera.

Run only as:
    /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python scripts/blender/token.py

Writes docs/previews/token.png and build/token.glb (1 unit = 1 metre).
"""

import math
import sys
from pathlib import Path

import bmesh

sys.path.insert(0, str(Path(__file__).resolve().parent))
import studio  # noqa: E402

WIDTH = 0.12
HEIGHT = 0.048
THICKNESS = 0.02
CAP_SEGMENTS = 10  # per rounded end, before bevelling


def stadium() -> bmesh.types.BMesh:
    """A stadium outline in the XZ plane, extruded along Y and centred on the origin."""
    radius = HEIGHT / 2
    centre = WIDTH / 2 - radius
    outline = []
    for side, start in ((1, -math.pi / 2), (-1, math.pi / 2)):
        for k in range(CAP_SEGMENTS + 1):
            a = start + math.pi * k / CAP_SEGMENTS
            outline.append((side * centre + radius * math.cos(a), radius * math.sin(a)))
    bm = bmesh.new()
    half = THICKNESS / 2
    front = [bm.verts.new((x, -half, z)) for x, z in outline]
    back = [bm.verts.new((x, half, z)) for x, z in outline]
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    n = len(outline)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((front[j], front[i], back[i], back[j]))
    return bm


def main() -> None:
    studio.clear_scene()
    token = studio.mesh_object("Token", stadium())
    token.data.materials.append(studio.chrome_material())
    studio.bevel_and_weight(token, width=0.0045, segments=4)

    studio.studio_world()
    studio.camera_at((0.07, -0.36, 0.09), (0.0, 0.0, 0.0), lens=85)
    print("preview:", studio.render_preview("token").relative_to(studio.ROOT))
    print("glb:", studio.export_glb("token", [token]).relative_to(studio.ROOT))


main()
