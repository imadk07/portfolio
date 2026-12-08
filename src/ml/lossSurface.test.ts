import { describe, expect, it } from 'vitest';
import { DEEP_MINIMUM, SHALLOW_MINIMUM, gradient, loss } from './lossSurface';

describe('gradient', () => {
  it('matches central finite differences on a grid', () => {
    const h = 1e-5;
    for (let x = -3; x <= 3; x += 0.5) {
      for (let y = -3; y <= 3; y += 0.5) {
        const [gx, gy] = gradient(x, y);
        const nx = (loss(x + h, y) - loss(x - h, y)) / (2 * h);
        const ny = (loss(x, y + h) - loss(x, y - h)) / (2 * h);
        expect(gx).toBeCloseTo(nx, 6);
        expect(gy).toBeCloseTo(ny, 6);
      }
    }
  });
});

describe('minima', () => {
  it('has zero gradient and positive curvature at both stated minima', () => {
    const h = 1e-3;
    for (const m of [SHALLOW_MINIMUM, DEEP_MINIMUM]) {
      const [gx, gy] = gradient(m.x, m.y);
      expect(Math.hypot(gx, gy)).toBeLessThan(1e-3);
      expect(loss(m.x, m.y)).toBeCloseTo(m.value, 4);
      for (const [dx, dy] of [[h, 0], [-h, 0], [0, h], [0, -h]] as const) {
        expect(loss(m.x + dx, m.y + dy)).toBeGreaterThan(loss(m.x, m.y));
      }
    }
  });

  it('makes the deeper minimum lower than the shallow one', () => {
    expect(DEEP_MINIMUM.value).toBeLessThan(SHALLOW_MINIMUM.value);
    expect(DEEP_MINIMUM.x).toBeGreaterThan(0);
    expect(SHALLOW_MINIMUM.x).toBeLessThan(0);
  });

  it('has a ridge between them: the straight line between the minima rises above both', () => {
    let peak = -Infinity;
    for (let t = 0.05; t < 0.95; t += 0.01) {
      const x = SHALLOW_MINIMUM.x + t * (DEEP_MINIMUM.x - SHALLOW_MINIMUM.x);
      const y = SHALLOW_MINIMUM.y + t * (DEEP_MINIMUM.y - SHALLOW_MINIMUM.y);
      peak = Math.max(peak, loss(x, y));
    }
    expect(peak).toBeGreaterThan(SHALLOW_MINIMUM.value + 0.2);
  });
});
