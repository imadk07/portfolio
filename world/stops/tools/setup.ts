// Prepares a clone of tools.glb for the Stack stop: its orbits and logos matched to the Stack controls, a chrome
// look on the logo faces, and the buffers for the particle trails.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardMaterial, Vector3, DynamicDrawUsage } from 'three';
import { stack, tools } from '@/content/stack';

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
      return { logo, button, id, start: logo.position.clone(), base: logo.scale.x, turn: logo.rotation.y };
    });
    const caption = panel.querySelector<HTMLElement>('[data-label="' + group + '"]');
    return { orbit, desktop, logos, group, path, caption };
  });
  // The compressed extrusions share palette textures. Simulate the Blender
  // strip lights on their faces without extra lights, geometry or render passes.
  const materials = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  scene.traverse((obj) => {
    if (obj instanceof Mesh && obj.material instanceof MeshStandardMaterial) {
      let material = materials.get(obj.material);
      if (!material) {
        material = obj.material.clone();
        material.envMapIntensity = 0.95;
        material.onBeforeCompile = (shader) => {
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
            'varying vec2 polish;\n' +
            shader.fragmentShader.replace(
              '#include <opaque_fragment>',
              `
            float v=polish.x;
            float bright=1.-smoothstep(.0,.085,abs(v-.72));
            float low=1.-smoothstep(.0,.22,abs(v-.42));
            float edge=1.-smoothstep(.0,.052,abs(v-.18));
            vec3 chrome=diffuseColor.rgb*(.82-.64*low+.48*bright)+vec3(.57,.68,.91)*(bright*.85+edge*.49);
            outgoingLight=mix(min(outgoingLight,vec3(1.8)),chrome+min(outgoingLight,vec3(1.))* .34,smoothstep(.68,.99,polish.y)*.90);
            #include <opaque_fragment>
          `,
            );
        };
        materials.set(obj.material, material);
      }
      obj.material = material;
    }
  });
  const positions = new BufferAttribute(new Float32Array(perOrbit * 5 * 3), 3).setUsage(DynamicDrawUsage);
  const colors = new BufferAttribute(new Float32Array(perOrbit * 5 * 3), 3);
  const geometry = new BufferGeometry().setAttribute('position', positions).setAttribute('color', colors);
  return { scene, panel, groups, materials, positions, colors, geometry, point: new Vector3() };
}

export type ToolsState = ReturnType<typeof setup>;
