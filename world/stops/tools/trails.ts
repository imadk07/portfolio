// The Stack stop's particle trails: short coloured streaks that run around each orbit while the constellation is near.
import type { Matrix4 } from 'three';
import type { ToolsState } from './setup';

/** One colour per orbit, in orbit order. */
const pigments = [0x77bdff, 0x6cffe4, 0xffc47a, 0xcf8aff, 0xff4979];

/** Writes `count` trail points for orbit `i` from `cursor` on, and returns the next free cursor. */
export function writeTrails(
  state: ToolsState,
  i: number,
  orbitMatrix: Matrix4,
  path: readonly [number, number, number],
  time: number,
  count: number,
  cursor: number,
): number {
  const { point, positions, colors } = state;
  const [rx, rz, tilt] = path;
  const tint = pigments[i]!;
  for (let j = 0; j < count; j++) {
    const f = (time * (0.056 + i * 0.004) + Math.floor(j / 4) * 0.167 + (j % 4) * 0.008) % 1;
    const a = 0.91 * i + f * 2 * Math.PI * 0.94;
    const x = rx * Math.cos(a);
    point.set(x, rz * Math.sin(a) + tilt * x, -0.98 - 0.95 * Math.sin(a + 0.6 * i)).applyMatrix4(orbitMatrix);
    const gain = (0.34 + (j % 4) * 0.58) * Math.min(1, f * 14, (1 - f) * 14);
    positions.setXYZ(cursor, point.x, point.y, point.z);
    colors.setXYZ(cursor, ((tint >> 16) / 255) * gain, (((tint >> 8) & 255) / 255) * gain, ((tint & 255) / 255) * gain);
    cursor++;
  }
  return cursor;
}
