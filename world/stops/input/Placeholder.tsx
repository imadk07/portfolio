// Input stop placeholder: a small grey network (2, 8, 8 and 1 nodes) standing behind the ring, with lines between layers.
import { useMemo } from 'react';
import { Float32BufferAttribute, BufferGeometry } from 'three';
import { PLACEHOLDER_GREY } from '../../palette';
import { InstancedSpheres } from '../InstancedSpheres';
import { stopPosition } from '../stop';

/** Nodes per layer, front to back (the A1 network). */
const LAYERS = [2, 8, 8, 1] as const;
/** World z of the first and last layer, from the stream's start to just behind the ring. */
const Z_RANGE = [6, 13] as const;
/** Gap between neighbouring nodes in a layer, in metres. */
const NODE_GAP = 0.7;
/** Node radius, in metres. */
const NODE_RADIUS = 0.12;

const ORIGIN = stopPosition('input');

export function InputPlaceholder() {
  const { nodes, lines } = useMemo(() => {
    const layers = LAYERS.map((count, l) => {
      const z = Z_RANGE[0] + ((Z_RANGE[1] - Z_RANGE[0]) * l) / (LAYERS.length - 1) - ORIGIN[2];
      return Array.from({ length: count }, (_, i): [number, number, number] => [
        (i - (count - 1) / 2) * NODE_GAP,
        0,
        z,
      ]);
    });
    const segs: number[] = [];
    for (let l = 0; l < layers.length - 1; l++)
      for (const a of layers[l]!) for (const b of layers[l + 1]!) segs.push(...a, ...b);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(segs, 3));
    return { nodes: layers.flat(), lines: geometry };
  }, []);

  return (
    <group position={ORIGIN}>
      <InstancedSpheres points={nodes} radius={NODE_RADIUS} />
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={PLACEHOLDER_GREY} />
      </lineSegments>
    </group>
  );
}
