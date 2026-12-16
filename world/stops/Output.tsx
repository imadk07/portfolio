import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  MathUtils,
  LineBasicMaterial,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  QuadraticBezierCurve3,
  Vector3,
} from 'three';
import { scrollState } from '../camera/scrollState';
import { PHONE_WIDTH } from '../quality';
import { SceneBoundary } from '../SceneBoundary';
import { stopPosition } from './stop';

const home = new Vector3(...stopPosition('output'));
function setup(source: Group, phone: boolean) {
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
  const branches = ['Email', 'GitHub'].map((name, i) => {
    const sign = i ? 1 : -1;
    const icon = scene.getObjectByName(name)!;
    if (phone) icon.position.set(sign * 1.21, -2.37, 0.15);
    const anchor = document.querySelector<HTMLAnchorElement>('[data-channel="' + name + '"]')!;
    const vertices: Vector3[] = [];
    const curves = [-1, 0, 1].map((j) => {
      const start = phone
        ? new Vector3(sign * (0.65 + j * 0.17), -1.29, 0.19)
        : new Vector3(sign * 1.45, sign * 0.19 + j * 0.18, 0.17);
      const end = icon.position.clone().add(phone ? new Vector3(0, 0.35, 0) : new Vector3(-sign * 0.45, 0, 0));
      const mid = start.clone().lerp(end, 0.5);
      mid.y += j * 0.27;
      mid.x += sign * j * 0.24;
      mid.z += 0.27;
      const curve = new QuadraticBezierCurve3(start, mid, end);
      const points = curve.getPoints(24);
      for (let k = 1; k < points.length; k++) vertices.push(points[k - 1]!, points[k]!);
      return curve;
    });
    return {
      material: new LineBasicMaterial({ color: 0xa4caff, transparent: true, depthWrite: false }),
      icon,
      anchor,
      curves,
      wire: new BufferGeometry().setFromPoints(vertices),
      heat: 0,
      x: NaN,
      y: NaN,
      hit: 0,
    };
  });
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
    section: document.getElementById('contact')!,
  };
}

function animate(
  state: ReturnType<typeof setup>,
  root: Group,
  camera: PerspectiveCamera,
  size: { width: number; height: number },
  phone: boolean,
  time: number,
  dt: number,
) {
  const { station, travel } = scrollState;
  const blend = station === 4 ? 1 : station === 3 ? MathUtils.smoothstep(travel, 0.43, 0.97) : 0;
  const html = document.documentElement;
  const active = blend > 0.98;
  if (html.hasAttribute('data-output') !== active) html.toggleAttribute('data-output', active);
  root.visible = blend > 0;
  if (!root.visible) return;
  const { point, king, rings, branches, pos, crest } = state;
  const inspect = state.section.closest('main')?.hasAttribute('data-inspect');
  const t = time;
  const h = 22 * Math.tan((camera.fov * Math.PI) / 360),
    w = h * camera.aspect;
  const offset = phone && !inspect ? Math.min(0, state.section.getBoundingClientRect().top) : 0;
  const scale = phone ? Math.min(w * 0.225, h * 0.083) : Math.min(w * 0.066, h * 0.177);
  point
    .set(phone || inspect ? 0 : w * 0.18, phone ? h * ((inspect ? 0.07 : 0.245) - offset / size.height) : 0, -11)
    .applyQuaternion(camera.quaternion)
    .add(camera.position);
  root.position.copy(home).lerp(point, blend);
  root.quaternion.copy(camera.quaternion);
  root.scale.setScalar(scale * blend);
  root.updateWorldMatrix(true, false);
  king.rotation.y = 0.04 + 0.23 * Math.sin(t * 0.53);
  king.position.y = 0.046 * Math.sin(t * 1.14);
  rings.rotation.z = 0.13 * Math.sin(t * 0.42);
  if (crest) crest.emissiveIntensity = blend * (1.4 + 0.6 * Math.sin(t * 1.6));
  for (let i = 0; i < branches.length; i++) {
    const b = branches[i]!;
    const hot = b.anchor.matches(':hover,:focus-visible,:active');
    b.heat = MathUtils.damp(b.heat, hot ? 1 : 0, 10, dt);
    b.icon.scale.setScalar(1 + b.heat * 0.15);
    b.material.opacity = 0.44 + 0.55 * b.heat;
    if (active) {
      point.copy(b.icon.position).applyMatrix4(root.matrixWorld).project(camera);
      const x = Math.round((1 + point.x) * size.width * 0.5);
      const y = Math.round((1 - point.y) * size.height * 0.5);
      const hit = Math.max(48, Math.round((scale / h) * size.height * 1.23));
      if (x !== b.x || y !== b.y || hit !== b.hit) {
        b.x = x;
        b.y = y;
        b.hit = hit;
        b.anchor.style.setProperty('--cx', x + 'px');
        b.anchor.style.setProperty('--cy', y + 'px');
        b.anchor.style.setProperty('--hit', hit + 'px');
      }
    }
    for (let j = 0; j < 12; j++) {
      b.curves[j % 3]!.getPoint(1 - ((t * 0.28 + j * 0.31) % 1), point);
      pos.setXYZ(i * 12 + j, point.x, point.y, point.z);
    }
  }
  pos.needsUpdate = true;
}

function Model({ phone }: { phone: boolean }) {
  const { scene } = useGLTF('/models/contact.glb', false, true);
  const state = useMemo(() => setup(scene, phone), [scene, phone]);
  const ref = useRef<Group>(null);
  useEffect(
    () => () => {
      document.documentElement.removeAttribute('data-output');
      for (const b of state.branches) {
        b.wire.dispose();
        b.material.dispose();
        for (const prop of ['--cx', '--cy', '--hit']) b.anchor.style.removeProperty(prop);
      }
      state.materials.forEach((m) => m.dispose());
      state.dots.dispose();
    },
    [state],
  );
  useFrame(({ camera, size, clock }, dt) => {
    const root = ref.current;
    if (!root || !(camera instanceof PerspectiveCamera)) return;
    animate(state, root, camera, size, phone, clock.elapsedTime, dt);
  });
  return (
    <group ref={ref}>
      <primitive object={state.scene} dispose={null} />
      {state.branches.map((b) => (
        <lineSegments renderOrder={2} key={b.icon.name} geometry={b.wire} material={b.material} />
      ))}
      <mesh position={[0, 0, -1.95]} renderOrder={1}>
        <planeGeometry args={[14, 12]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader="varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader="varying vec2 p;void main(){float d=length(p);gl_FragColor=vec4(mix(vec3(.032,.048,.115),vec3(.004,.004,.018),smoothstep(.02,.29,d)),.99*(1.-smoothstep(.21,.49,d)));}"
        />
      </mesh>
      <points renderOrder={4} geometry={state.dots} frustumCulled={false}>
        <pointsMaterial
          transparent
          opacity={0.82}
          color="#d7eaff"
          size={2.3}
          sizeAttenuation={false}
          depthWrite={false}
        />
      </points>
      <mesh renderOrder={3}>
        <sphereGeometry args={[1.53, 48, 32]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader="varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}"
          fragmentShader="varying vec3 n,v;void main(){vec3 a=normalize(n);float f=1.-max(0.,dot(a,normalize(v)));float strip=pow(max(0.,dot(a,normalize(vec3(-.57,.74,.29)))),48.);gl_FragColor=vec4(.56,.72,1.,.012+.89*pow(f,5.)+.65*strip);}"
        />
      </mesh>
    </group>
  );
}
export function Output() {
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState(false);
  useFrame(({ size }) => {
    if (!ready && scrollState.station >= 3) setReady(true);
    const narrow = size.width < PHONE_WIDTH;
    if (phone !== narrow) setPhone(narrow);
  });
  return ready ? (
    <SceneBoundary>
      <Suspense fallback={null}>
        <Model phone={phone} />
      </Suspense>
    </SceneBoundary>
  ) : null;
}
