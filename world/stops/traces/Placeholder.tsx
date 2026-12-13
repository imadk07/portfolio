// Agent trace graph placeholder: 7 thin tubes forking from one root over 3 levels, 2 of them in the signal colour.
import { useMemo } from 'react';
import { LineCurve3, TubeGeometry, Vector3 } from 'three';
import { SIGNAL } from '../../palette';
import { PlaceholderMaterial } from '../PlaceholderMaterial';
import { stopPosition } from '../stop';

type P = readonly [number, number, number];
/** One tube: from, to, and whether it stands in for an uncovered path. Positions are relative to the stop, in metres. */
const EDGES: readonly { a: P; b: P; signal?: boolean }[] = [
  { a: [-4, 0, 0], b: [-1.5, 0, 0] }, // root
  { a: [-1.5, 0, 0], b: [1, 1.2, 1.6] }, // level 2
  { a: [-1.5, 0, 0], b: [1, -1.2, -1.6] },
  { a: [1, 1.2, 1.6], b: [4, 2.2, 2.6] }, // level 3
  { a: [1, 1.2, 1.6], b: [4, 0.6, 0.4], signal: true },
  { a: [1, -1.2, -1.6], b: [4, -0.6, -0.4] },
  { a: [1, -1.2, -1.6], b: [4, -2.2, -2.8], signal: true },
];
const TUBE_RADIUS = 0.03;

export function TracesPlaceholder() {
  const tubes = useMemo(
    () =>
      EDGES.map((e) => ({
        geometry: new TubeGeometry(new LineCurve3(new Vector3(...e.a), new Vector3(...e.b)), 1, TUBE_RADIUS, 6),
        signal: e.signal === true,
      })),
    [],
  );
  return (
    <group position={stopPosition('traces')}>
      {tubes.map((t, i) => (
        <mesh key={i} geometry={t.geometry}>
          <PlaceholderMaterial color={t.signal ? SIGNAL : undefined} />
        </mesh>
      ))}
    </group>
  );
}
