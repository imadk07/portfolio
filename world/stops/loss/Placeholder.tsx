// Loss landscape placeholder: a grey wireframe plane shaped by two fixed Gaussian valleys (no ML, D29).
import { useMemo } from 'react';
import { PlaneGeometry } from 'three';
import { LOSS_PLACEHOLDER } from '../../stations';
import { PlaceholderMaterial } from '../PlaceholderMaterial';
import { stopPosition } from '../stop';

/** Height of the landscape at a local (x, z): the sum of the valleys, each pulling the plane down. */
export function lossHeight(x: number, z: number): number {
  return LOSS_PLACEHOLDER.valleys.reduce(
    (h, v) => h - v.depth * Math.exp(-((x - v.x) ** 2 + (z - v.z) ** 2) / v.width),
    0,
  );
}

export function LossPlaceholder() {
  const geometry = useMemo(() => {
    const [w, d] = LOSS_PLACEHOLDER.size;
    const [sx, sz] = LOSS_PLACEHOLDER.segments;
    const g = new PlaneGeometry(w, d, sx, sz);
    g.rotateX(-Math.PI / 2); // lay it flat: the plane's y becomes -z
    const pos = g.attributes.position!;
    for (let i = 0; i < pos.count; i++) pos.setY(i, lossHeight(pos.getX(i), pos.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geometry} position={stopPosition('loss')}>
      <PlaceholderMaterial wireframe />
    </mesh>
  );
}
