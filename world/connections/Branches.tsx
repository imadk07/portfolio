// Lines from a stop's centre to each of its objects (the About clusters, the Stack orbits), shown near that stop.
import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  Float32BufferAttribute,
  Vector3,
  MathUtils,
  type Group,
  type Object3D,
  type LineSegments,
} from 'three';
import { scrollState } from '../camera/scrollState';
import { STOPS } from '../stations';
import { THRESHOLDS } from '../thresholds';
import { BRANCH_LINE } from '../palette';

const { fade } = THRESHOLDS.branches;

// The objects move to suit each viewport. Track their real centres with a
// single dynamic line buffer so changing aspect ratio never detaches a strand.
export function Branches({
  root,
  stop,
  orbits,
}: {
  root: RefObject<Group | null>;
  stop: 1 | 3;
  orbits?: readonly { orbit: Object3D }[];
}) {
  const ref = useRef<LineSegments>(null);
  const state = useMemo(
    () => ({
      home: new Vector3(...STOPS[stop]!.position),
      target: new Vector3(),
      geometry: new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(5 * 6), 3)),
    }),
    [stop],
  );
  useFrame(() => {
    const group = root.current,
      line = ref.current;
    if (!line || !group) return;
    const distance = Math.abs(scrollState.station + scrollState.travel - stop);
    line.visible = group.visible && distance < fade[1];
    if (!line.visible) return;
    const { target, home } = state;
    const attr = line.geometry.getAttribute('position');
    const count = orbits?.length ?? group.children.length;
    let n = 0;
    for (let i = 0; i < count; i++) {
      const child = orbits ? orbits[i]!.orbit : group.children[i]!;
      if (!child.visible) continue;
      child.getWorldPosition(target);
      attr.setXYZ(n++, home.x, home.y, home.z);
      attr.setXYZ(n++, target.x, target.y, target.z);
    }
    attr.needsUpdate = true;
    line.geometry.setDrawRange(0, n);
    if (!Array.isArray(line.material))
      line.material.opacity = 0.36 * (1 - MathUtils.smoothstep(distance, fade[0], fade[1]));
  });
  return (
    <lineSegments ref={ref} geometry={state.geometry} frustumCulled={false}>
      <lineBasicMaterial color={BRANCH_LINE} transparent depthWrite={false} />
    </lineSegments>
  );
}
