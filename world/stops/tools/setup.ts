// Prepares a clone of tools.glb for the Stack stop: its orbits and logos matched to the Stack controls, a chrome
// look on the logo faces (dimmable per orbit, lit per logo), and the buffers for the particle trails.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  DynamicDrawUsage,
  type Object3D,
} from 'three';
import { stack, tools } from '@/content/stack';
import { TOOL_HIGHLIGHT } from '../../palette';
import { STACK_ZOOM } from '../../stackZoom';
import { createZoom } from './zoom';

type Uniform = { value: number };
/** The glow of a mesh that is not a logo: never lit. */
const unlit: Uniform = { value: 0 };

/** A clone of `source` with a chrome look on the logo faces, dimmed by `dim` and lit by `glow` in `highlight`. */
function polish(
  source: MeshStandardMaterial,
  dim: Uniform,
  glow: Uniform,
  highlight: { value: Color },
): MeshStandardMaterial {
  const material = source.clone();
  material.envMapIntensity = 0.95;
  // Simulate the Blender strip lights on the faces without extra lights, geometry or render passes.
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { dim, glow, highlight });
    shader.vertexShader =
      'varying vec2 polish;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
            #include <begin_vertex>
            polish=vec2(.5+position.x*.11-position.z*.39+normalMatrix[2].x*.16,abs(normal.y));
          `,
      );
    shader.fragmentShader =
      'varying vec2 polish;\nuniform float dim;\nuniform float glow;\nuniform vec3 highlight;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
            float v=polish.x;
            float bright=1.-smoothstep(.0,.085,abs(v-.72));
            float low=1.-smoothstep(.0,.22,abs(v-.42));
            float edge=1.-smoothstep(.0,.052,abs(v-.18));
            vec3 chrome=diffuseColor.rgb*(.82-.64*low+.48*bright)+vec3(.57,.68,.91)*(bright*.85+edge*.49);
            outgoingLight=mix(min(outgoingLight,vec3(1.8)),chrome+min(outgoingLight,vec3(1.))* .34,smoothstep(.68,.99,polish.y)*.90);
            outgoingLight=outgoingLight*dim+highlight*glow;
            #include <opaque_fragment>
          `,
      );
  };
  return material;
}

// Blender axes become X, Z, -Y. These are the outer orbits in stack.py.
const paths = [
  [2.12, 1.37, 0.24],
  [2.04, 1.48, -0.21],
  [2.03, 1.26, -0.34],
  [2.08, 1.33, 0.19],
  [0.93, 0.76, 0.46],
] as const;
/** Trail points per orbit on the Medium and High levels. */
export const perOrbit = 24;

export function setup(source: Group) {
  const scene = source.clone();
  // Missing DOM is found here, during render, where the error boundary catches it, never inside the frame loop.
  const panel = document.querySelector<HTMLElement>('.stack-controls');
  if (!panel) throw new Error('Missing .stack-controls');
  const groups = paths.map((path, i) => {
    const orbit = scene.getObjectByName('Orbit_' + i)!;
    const desktop = orbit.position.clone();
    const group = stack.findIndex((g) => g.items.some((name) => orbit.getObjectByName(tools[name])));
    const logos = stack[group]!.items.map((item) => {
      const id = tools[item];
      const logo = orbit.getObjectByName(id)!;
      // A logo without a button (a renamed tool) still turns; it just has no tap target.
      const button = panel.querySelector<HTMLButtonElement>('[data-mark="' + id + '"]');
      const glow = { value: 0 };
      return { logo, button, id, glow, start: logo.position.clone(), base: logo.scale.x, turn: logo.rotation.y };
    });
    const caption = panel.querySelector<HTMLElement>('[data-label="' + group + '"]');
    // `dim` is the orbit's brightness; `focus` (0 to 1) how far it is the zoomed orbit (world/stops/tools/zoom.ts).
    return { orbit, desktop, logos, group, path, caption, dim: { value: 1 }, focus: 0 };
  });
  // The compressed extrusions share palette textures. Every mesh gets its own clone, so an orbit can dim and a logo
  // glow on its own; the clones share one shader program.
  const materials: MeshStandardMaterial[] = [];
  const highlight = { value: new Color(TOOL_HIGHLIGHT).multiplyScalar(STACK_ZOOM.glow) };
  const paint = (root: Object3D, dim: Uniform, glow: Uniform) =>
    root.traverse((obj) => {
      if (obj instanceof Mesh && obj.material instanceof MeshStandardMaterial && !obj.userData.polished) {
        obj.material = polish(obj.material, dim, glow, highlight);
        obj.userData.polished = true;
        materials.push(obj.material);
      }
    });
  for (const { orbit, logos, dim } of groups) {
    for (const { logo, glow } of logos) paint(logo, dim, glow);
    paint(orbit, dim, unlit);
  }
  paint(scene, { value: 1 }, unlit);
  const positions = new BufferAttribute(new Float32Array(perOrbit * 5 * 3), 3).setUsage(DynamicDrawUsage);
  const colors = new BufferAttribute(new Float32Array(perOrbit * 5 * 3), 3);
  const geometry = new BufferGeometry().setAttribute('position', positions).setAttribute('color', colors);
  return { scene, panel, groups, materials, positions, colors, geometry, point: new Vector3(), zoom: createZoom() };
}

export type ToolsState = ReturnType<typeof setup>;
