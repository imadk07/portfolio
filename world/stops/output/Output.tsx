// The Output stop (Contact): the contact.glb piece, loaded once the visitor reaches the Stack stop.
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { scrollState } from '../../camera/scrollState';
import { usePhoneLayout } from '../../layout';
import { SceneBoundary } from '../../SceneBoundary';
import { STOPS } from '../../stations';
import { animate } from './animate';
import { CONTACT_DOTS } from '../../palette';
import { MODEL_SCALE } from './branches';
import { setup } from './setup';

const output = STOPS.find((stop) => stop.id === 'output')!;
const home = new Vector3(...output.position);
const shot = new Vector3(...output.camera.desktop.position);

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
        for (const prop of ['--cx', '--cy', '--hit']) b.anchor?.style.removeProperty(prop);
      }
      state.materials.forEach((m) => m.dispose());
      state.dots.dispose();
    },
    [state],
  );
  useFrame(({ camera, size, clock }, dt) => {
    const root = ref.current;
    if (!root || !(camera instanceof PerspectiveCamera)) return;
    animate(state, root, camera, size, clock.elapsedTime, dt);
  });
  return (
    <group ref={ref} position={home} scale={MODEL_SCALE} onUpdate={(group) => group.lookAt(shot)}>
      <primitive object={state.scene} dispose={null} />
      {state.branches.map((b) => (
        <lineSegments renderOrder={2} key={b.icon.name} geometry={b.wire} material={b.material} />
      ))}
      <points renderOrder={4} geometry={state.dots} frustumCulled={false}>
        <pointsMaterial
          transparent
          opacity={0.82}
          color={CONTACT_DOTS}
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
  const phone = usePhoneLayout();
  useFrame(() => {
    if (!ready && scrollState.station >= 3) setReady(true);
  });
  return ready ? (
    <SceneBoundary>
      <Suspense fallback={null}>
        <Model phone={phone} />
      </Suspense>
    </SceneBoundary>
  ) : null;
}
