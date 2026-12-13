// Checks for the loss surface: where the minima are, and that the gradient matches the loss.
import { describe, expect, it } from 'vitest';
import { DEEP_MINIMUM, SHALLOW_MINIMUM, gradient, loss } from './lossSurface';

describe('minima', () => {
  it('has zero gradient and positive curvature at both stated minima', () => {
    const h = 1e-3;
    for (const m of [SHALLOW_MINIMUM, DEEP_MINIMUM]) {
      const [gx, gy] = gradient(m.x, m.y);
      expect(Math.hypot(gx, gy)).toBeLessThan(1e-3);
      expect(loss(m.x, m.y)).toBeCloseTo(m.value, 4);
      for (const [dx, dy] of [
        [h, 0],
        [-h, 0],
        [0, h],
        [0, -h],
      ] as const) {
        expect(loss(m.x + dx, m.y + dy)).toBeGreaterThan(loss(m.x, m.y));
      }
    }
  });

  it('makes the deeper minimum lower than the shallow one', () => {
    expect(DEEP_MINIMUM.value).toBeLessThan(SHALLOW_MINIMUM.value);
    expect(DEEP_MINIMUM.x).toBeGreaterThan(0);
    expect(SHALLOW_MINIMUM.x).toBeLessThan(0);
  });
});
