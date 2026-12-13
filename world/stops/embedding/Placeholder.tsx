// Embedding space placeholder: 600 grey points in 4 loose clusters inside an 8 m sphere, in one instanced draw.
import { useMemo } from 'react';
import { InstancedSpheres } from '../InstancedSpheres';
import { seeded } from '../rng';
import { stopPosition } from '../stop';

const COUNT = 600;
/** Cluster centres, relative to the stop, in metres (each within 2.4 m of the middle). */
const CENTRES = [
  [-1.6, 0.8, 1.2],
  [1.8, -0.6, 0.6],
  [0.2, 1.8, -1.8],
  [0.4, -1.4, -1.6],
] as const;
/** Spread of a cluster (per-axis, average of three random numbers), and the sphere the points stay inside. */
const SPREAD = 1.3;
const SPHERE_RADIUS = 4;
const POINT_RADIUS = 0.05;
const SEED = 7;

export function EmbeddingPlaceholder() {
  const points = useMemo(() => {
    const rand = seeded(SEED);
    const bell = (): number => (rand() + rand() + rand() - 1.5) * SPREAD;
    return Array.from({ length: COUNT }, (_, i): [number, number, number] => {
      const c = CENTRES[i % CENTRES.length]!;
      const p: [number, number, number] = [c[0] + bell(), c[1] + bell(), c[2] + bell()];
      const len = Math.hypot(...p);
      if (len > SPHERE_RADIUS) for (let k = 0; k < 3; k++) p[k] = (p[k]! * SPHERE_RADIUS) / len;
      return p;
    });
  }, []);
  return (
    <group position={stopPosition('embedding')}>
      <InstancedSpheres points={points} radius={POINT_RADIUS} />
    </group>
  );
}
