// The journey's connection network as two static batches (edges and nodes), built once along the signal routes.
import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
import { fibreGeometry } from './fibre';
import { routes } from '../signal';

// Two static batches. Each vertex carries its distance along the journey.
// Adjacent neural layers share endpoints, including the two ends of each flight.
export function buildConnections() {
  const edges: number[] = [],
    nodes: number[] = [];
  const up = new Vector3(0, 1, 0);
  const put = (out: number[], p: Vector3, t: number, power: number) => out.push(p.x, p.y, p.z, t, power);
  const paths = routes();
  paths.forEach((curve, index) => {
    const base = index < 2 ? index : index + 1;
    const count = [6, 10, 7, 9][index]!;
    let prev: Vector3[] = [];
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const center = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u);
      const side = tangent.clone().cross(up).normalize();
      const vertical = side.clone().cross(tangent);
      const layer = [center];
      if (i > 0 && i < count) {
        const spread = Math.min(1, Math.sin(u * Math.PI) * 2);
        for (let j = 0; j < 3; j++) {
          const angle = j * 2.094 + i * 0.39 + index;
          const r = spread * (1.16 + 0.48 * Math.sin(i * 1.6 + j));
          layer.push(
            center
              .clone()
              .addScaledVector(side, r * Math.cos(angle))
              .addScaledVector(vertical, r * Math.sin(angle)),
          );
        }
      }
      layer.forEach((p, j) => {
        if ((i !== 0 && i !== count) || (i === count && (base === 0 || base === 3)))
          put(nodes, p, base + u, j === 0 ? 1 : 0.6);
        // Short samples on the centre edge create a continuous moving highlight.
        if (j === 0 && i > 0)
          for (let step = 0; step < 16; step++) {
            put(
              nodes,
              index === 1 ? curve.getPointAt((i - 1 + step / 16) / count) : prev[0]!.clone().lerp(p, step / 16),
              base + (i - 1 + step / 16) / count,
              -1,
            );
          }
        prev.forEach((from, k) => {
          if (j !== k && layer.length > 1 && prev.length > 1 && j !== (k + 1) % 4) return;
          if (index === 1 && j === 0 && k === 0) {
            // Subdivide the backbone and flank it with two slender axons.
            for (const lane of [-1, 0, 1]) {
              let last = from;
              for (let sample = 1; sample <= 12; sample++) {
                const a = (i - 1 + sample / 12) / count;
                const point = curve.getPointAt(a);
                const angle = a * 13 + lane;
                const spread = lane * 0.14 * Math.sin((Math.PI * sample) / 12);
                point
                  .addScaledVector(side, spread * Math.cos(angle))
                  .addScaledVector(vertical, spread * Math.sin(angle));
                const power = lane === 0 ? 0.47 : 0.26;
                put(edges, last, 1 + a - 1 / (12 * count), power);
                put(edges, point, 1 + a, power);
                last = point;
              }
            }
            return;
          }
          const strength = j === 0 && k === 0 ? 1 : j === k ? 0.48 : 0.26;
          put(edges, from, base + (i - 1) / count, strength);
          put(edges, p, base + u, strength);
        });
      });
      prev = layer;
    }
  });
  function batch(data: number[]) {
    const positions: number[] = [],
      values: number[] = [];
    for (let i = 0; i < data.length; i += 5) {
      positions.push(data[i]!, data[i + 1]!, data[i + 2]!);
      values.push(data[i + 3]!, data[i + 4]!);
    }
    return new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(positions, 3))
      .setAttribute('signal', new Float32BufferAttribute(values, 2));
  }
  return {
    fibre: fibreGeometry(paths[1]!),
    edges: batch(edges),
    nodes: batch(nodes),
    uniforms: { front: { value: 0 }, breath: { value: 0 }, density: { value: 1 }, phone: { value: 0 } },
  };
}

/** The uniforms both connection materials share. */
export type ConnectionUniforms = ReturnType<typeof buildConnections>['uniforms'];
