import { expect, it } from 'vitest';
import { run, bend, surface, elevation } from './path';
it('keeps the route on the surface and downhill between every project', () => {
  let last = Infinity;
  for (let i = 0; i <= 256; i++) {
    const x = run * (i / 256 - 0.5);
    const height = surface(x, bend(x));
    expect(height).toBeCloseTo(elevation(x));
    expect(height).toBeLessThan(last);
    last = height;
  }
});
