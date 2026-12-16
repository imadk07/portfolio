import { Branches } from '../../Connections';
import { useMemo, useEffect, useRef, useState, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Vector3,
  DynamicDrawUsage,
} from 'three';
import { stack, tools } from '@/content/stack';
import { quality } from '../../quality';
import { isPhoneLayout } from '../../layout';
import { scrollState } from '../../camera/scrollState';
import { stopPosition } from '../stop';
import { SceneBoundary } from '../../SceneBoundary';

// Blender axes become X, Z, -Y. These are the outer orbits in stack.py.
const paths = [
  [2.12, 1.37, 0.24],
  [2.04, 1.48, -0.21],
  [2.03, 1.26, -0.34],
  [2.08, 1.33, 0.19],
  [0.93, 0.76, 0.46],
] as const;
const home = new Vector3(...stopPosition('tools'));
const origin = new Vector3();
const perOrbit = 24;
const pigments = [0x77bdff, 0x6cffe4, 0xffc47a, 0xcf8aff, 0xff4979];

function setup(source: Group) {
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

function animate(
  state: ReturnType<typeof setup>,
  root: Group,
  camera: PerspectiveCamera,
  size: { width: number; height: number },
  time: number,
  delta: number,
  showing: { current: boolean },
) {
  const { station, travel } = scrollState;
  const blend =
    station === 2
      ? MathUtils.smoothstep(travel, 0.46, 0.95)
      : station === 3
        ? 1 - MathUtils.smoothstep(travel, 0.06, 0.5)
        : 0;
  const { point, panel, groups, positions, colors, geometry } = state;
  const phone = isPhoneLayout();
  const inspect = !!panel.closest('[data-inspect]');
  const section = panel.closest('section')!;
  const top = phone && blend > 0.97 ? section.getBoundingClientRect().top : Infinity;
  const show = blend > 0.97 && !inspect && (!phone || Math.abs(top) < 80);
  root.visible = (station === 3 && travel < 0.78) || (station === 2 && travel > 0.12);
  if (!root.visible && !showing.current) return;
  const distance = home.distanceTo(camera.position);
  const h = 2 * distance * Math.tan(MathUtils.degToRad(camera.fov / 2));
  const w = h * camera.aspect;
  const single = phone && !inspect && blend > 0.5;
  const phoneCenter = (64 + Math.max(size.height * 0.43, 288)) / 2;
  const fit = single ? Math.min(w * 0.153, h * 0.079) : Math.min(w * (inspect ? 0.073 : 0.044), h * 0.074);
  point
    .set(single || inspect ? 0 : w * 0.172, single ? h * (0.5 - phoneCenter / size.height) : 0, -distance)
    .applyQuaternion(camera.quaternion)
    .add(camera.position);
  root.position.copy(home).lerp(point, blend);
  root.quaternion.identity().slerp(camera.quaternion, blend);
  root.scale.setScalar(MathUtils.lerp(0.42, fit, blend));
  root.updateWorldMatrix(true, false);

  const selected = Number(panel.dataset.group);
  const active = panel.dataset.tool;
  const count = quality.level === 'low' ? 9 : perOrbit;
  let cursor = 0;
  for (let i = 0; i < groups.length; i++) {
    const { orbit, desktop, logos, group, path, caption } = groups[i]!;
    const captionVisible = show && !phone && size.width >= 980;
    if (caption && !captionVisible && caption.style.display !== 'none') caption.style.display = 'none';
    orbit.visible = !single || selected === group;
    if (!orbit.visible) {
      for (const { button } of logos) if (button && button.style.display !== 'none') button.style.display = 'none';
      continue;
    }
    orbit.position.copy(single ? origin : desktop);
    orbit.scale.setScalar(single && i === 4 ? 1.63 : 1);
    orbit.rotation.z = 0.032 * Math.sin(0.44 * time + i);
    orbit.rotation.y = 0.085 * Math.sin(0.31 * time + 2 * i);
    orbit.updateMatrix();
    orbit.updateWorldMatrix(false, false);
    if (caption && captionVisible) {
      point
        .set(0, i === 4 ? -1.2 : -2.14, 0)
        .applyMatrix4(orbit.matrixWorld)
        .project(camera);
      if (caption.style.display !== 'block') caption.style.display = 'block';
      caption.style.transform =
        'translate3d(' +
        Math.round(((point.x + 1) * size.width) / 2) +
        'px,' +
        Math.round(((1 - point.y) * size.height) / 2) +
        'px,0) translate(-50%,-50%)';
    }
    for (let j = 0; j < logos.length; j++) {
      const { logo, start, base, turn, button, id } = logos[j]!;
      const focus = active === id;
      const theta = time * 0.55 + i + j;
      logo.position.copy(start);
      logo.position.x += 0.043 * Math.cos(theta);
      logo.position.y += 0.063 * Math.sin(theta);
      logo.rotation.y = turn + 0.125 * Math.sin(theta * 0.7);
      logo.scale.setScalar(MathUtils.damp(logo.scale.x, base * (focus ? 1.19 : 1), 9, delta));
      if (!button) continue;
      if (!show) {
        if (showing.current && button.style.display !== 'none') button.style.display = 'none';
        continue;
      }
      point.copy(logo.position).applyMatrix4(orbit.matrixWorld).project(camera);
      const x = Math.round(((1 + point.x) * size.width) / 2);
      const y = Math.round(((1 - point.y) * size.height) / 2);
      if (focus) button.style.setProperty('--shift', MathUtils.clamp(x, 96, size.width - 96) - x + 'px');
      const edge = Math.round(Math.max(44, ((base * fit * size.height) / h) * 0.87));
      if (button.style.display !== 'grid') button.style.display = 'grid';
      const transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      if (button.style.transform !== transform) button.style.transform = transform;
      if (button.style.width !== edge + 'px') button.style.width = button.style.height = edge + 'px';
    }
    if (blend === 0) continue;
    const [rx, rz, tilt] = path;
    const tint = pigments[i]!;
    for (let j = 0; j < count; j++) {
      const f = (time * (0.056 + i * 0.004) + Math.floor(j / 4) * 0.167 + (j % 4) * 0.008) % 1;
      const a = 0.91 * i + f * 2 * Math.PI * 0.94;
      const x = rx * Math.cos(a);
      point.set(x, rz * Math.sin(a) + tilt * x, -0.98 - 0.95 * Math.sin(a + 0.6 * i)).applyMatrix4(orbit.matrix);
      const gain = (0.34 + (j % 4) * 0.58) * Math.min(1, f * 14, (1 - f) * 14);
      positions.setXYZ(cursor, point.x, point.y, point.z);
      colors.setXYZ(
        cursor,
        ((tint >> 16) / 255) * gain,
        (((tint >> 8) & 255) / 255) * gain,
        ((tint & 255) / 255) * gain,
      );
      cursor++;
    }
  }
  showing.current = show;
  geometry.setDrawRange(0, cursor);
  if (cursor) {
    positions.needsUpdate = true;
    colors.needsUpdate = true;
  }
}
function Model() {
  const { scene } = useGLTF('/models/tools.glb', false, true);
  const state = useMemo(() => setup(scene), [scene]);
  const ref = useRef<Group>(null);
  const showing = useRef(false);
  useEffect(
    () => () => {
      for (const g of state.groups) for (const l of g.logos) if (l.button) l.button.style.display = '';
      for (const g of state.groups) if (g.caption) g.caption.style.display = '';
      for (const m of state.materials.values()) m.dispose();
      state.geometry.dispose();
    },
    [state],
  );
  useFrame(({ camera, size, clock }, delta) => {
    const root = ref.current;
    if (!root || !(camera instanceof PerspectiveCamera)) return;
    animate(state, root, camera, size, clock.elapsedTime, delta, showing);
  });
  return (
    <>
      {' '}
      <group ref={ref}>
        <primitive object={state.scene} dispose={null} />
        <points geometry={state.geometry} frustumCulled={false}>
          <pointsMaterial vertexColors size={2.6} sizeAttenuation={false} depthWrite={false} toneMapped={false} />
        </points>
      </group>
      <Branches root={ref} stop={3} orbits={state.groups} />
    </>
  );
}

// Defer download until Projects or a direct jump to the later stops.
export function Constellation() {
  const [ready, setReady] = useState(false);
  useFrame(() => {
    if (!ready && scrollState.station >= 2) setReady(true);
  });
  // A failed model loses only this stop's 3D, not the whole world.
  return ready ? (
    <SceneBoundary>
      <Suspense fallback={null}>
        <Model />
      </Suspense>
    </SceneBoundary>
  ) : null;
}
