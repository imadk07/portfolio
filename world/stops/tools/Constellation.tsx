// The Stack stop: the tools.glb constellation, loaded once the visitor reaches Projects, with branches to its orbits.
import { Branches } from '../../connections/Branches';
import { useMemo, useEffect, useRef, useState, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Group, PerspectiveCamera } from 'three';
import { scrollState } from '../../camera/scrollState';
import { SceneBoundary } from '../../SceneBoundary';
import { animate } from './animate';
import { setup } from './setup';
import { dropZoom } from './zoom';

function Model() {
  const { scene } = useGLTF('/models/tools.glb', false, true);
  const state = useMemo(() => setup(scene), [scene]);
  const ref = useRef<Group>(null);
  const showing = useRef(false);
  useEffect(
    () => () => {
      // Hand the camera back if the constellation goes (a failure, or the world turning off) while zoomed.
      dropZoom(state);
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
