// The rolling ball's track down the loss landscape: 257 samples of its position and accumulated roll.
import { Quaternion, Vector3 } from 'three';
import { bend, elevation, radius, run } from './path';

// Sample arc length and orientation once so reversing the scroll retraces the same roll.
export function track() {
  const axis = new Vector3(),
    step = new Quaternion(),
    q = new Quaternion();
  const samples = [];
  for (let i = 0; i <= 256; i++) {
    const x = run * (i / 256 - 0.5);
    const slope = (elevation(x + 0.001) - elevation(x - 0.001)) / 0.002;
    const up = new Vector3(-slope, 1, 0).normalize();
    const pos = new Vector3(x, elevation(x), bend(x)).addScaledVector(up, radius);
    if (i) {
      axis.subVectors(pos, samples[i - 1]!.pos);
      const angle = axis.length() / radius;
      axis.crossVectors(up, axis).normalize();
      q.premultiply(step.setFromAxisAngle(axis, angle));
    }
    samples.push({ pos, q: q.clone() });
  }
  return samples;
}
