// Prepares a clone of contact.glb for the Output stop: its own materials, the link branches and the signal dots.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { BRANCH_NAMES, createBranch } from './branches';

export function setup(source: Group, phone: boolean) {
  const scene = source.clone();
  const materials: MeshStandardMaterial[] = [];
  scene.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshStandardMaterial) {
      const m = o.material.clone();
      o.material = m;
      materials.push(m);
      m.envMapIntensity = 1.25;
      if (m.name === 'Black ruthenium') {
        // Studio strip reflected along the turned profile and crown facets.
        m.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
            float band=abs(normal.x+.42+normal.y*.12);
            outgoingLight=outgoingLight*.64+vec3(.5,.63,.91)*(
              .68*(1.-smoothstep(.0,.12,band))+.22*pow(1.-abs(normal.z),3.));
            #include <opaque_fragment>
          `,
          );
        };
      }
    }
  });
  const branches = BRANCH_NAMES.map((name, i) => createBranch(scene, name, i, phone));
  const dots = new BufferGeometry();
  const pos = new BufferAttribute(new Float32Array(96 * 3), 3);
  dots.setAttribute('position', pos);
  for (let i = 24; i < 96; i++) {
    const a = i * 2.4,
      r = 1.56 + 0.79 * Math.sin(i * 4.6) ** 2;
    pos.setXYZ(i, r * Math.cos(a), r * Math.sin(a), Math.sin(i) * 0.9);
  }
  return {
    scene,
    materials,
    branches,
    dots,
    pos,
    king: scene.getObjectByName('King')!,
    rings: scene.getObjectByName('Membrane')!,
    crest: materials.find((m) => m.name === 'Crest'),
    point: new Vector3(),
  };
}

export type OutputState = ReturnType<typeof setup>;
