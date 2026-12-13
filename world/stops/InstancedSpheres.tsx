// Many small spheres in one draw call, used by the embedding points and the tool constellation.
import { useLayoutEffect, useRef } from 'react';
import { Object3D, type InstancedMesh } from 'three';
import { PlaceholderMaterial } from './PlaceholderMaterial';

/** Sphere detail: few segments, since the spheres are small on screen. */
const SEGMENTS = [10, 8] as const;
const dummy = new Object3D();

export function InstancedSpheres({
  points,
  radius,
}: {
  points: readonly (readonly [number, number, number])[];
  radius: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    points.forEach((p, i) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [points]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, points.length]} frustumCulled={false}>
      <sphereGeometry args={[radius, SEGMENTS[0], SEGMENTS[1]]} />
      <PlaceholderMaterial />
    </instancedMesh>
  );
}
