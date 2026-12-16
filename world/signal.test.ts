import { describe, it, expect } from 'vitest';
import { Vector3 } from 'three';
import { routes, signalAt } from './signal';
import { STOPS } from './stations';
import { bend, elevation, run } from './stops/loss/path';
describe('continuous network', () => {
  it('meets each junction and the two ends of the descent', () => {
    const paths = routes();
    const point = (i: number) => new Vector3(...STOPS[i]!.position);
    const check = (i: number, t: number, p: Vector3) =>
      expect(paths[i]!.getPointAt(t).distanceTo(p)).toBeLessThan(0.0001);
    check(0, 0, new Vector3(-2.2, 4.45, 5.5));
    check(0, 1, point(1));
    check(1, 0, point(1));
    for (const x of [-run / 2, run / 2])
      check(x < 0 ? 1 : 2, x < 0 ? 1 : 0, point(2).add(new Vector3(x, elevation(x) + 0.035, bend(x))));
    check(2, 1, point(3));
    check(3, 0, point(3));
    check(3, 1, point(4));
  });
  it('hands the pulse to the rolling ball, including in reverse', () => {
    for (const d of [0, 0.5, 1]) {
      expect(signalAt(1, 1, d)).toBe(signalAt(2, 0, d));
      expect(signalAt(2, 0, d)).toBe(2 + d);
      expect(signalAt(2, 1, d)).toBe(signalAt(3, 0, d));
    }
    expect(signalAt(0, 1, 0)).toBe(signalAt(1, 0, 0));
    expect(signalAt(3, 1, 1)).toBe(signalAt(4, 0, 1));
  });
});
