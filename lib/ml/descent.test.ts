// Golden checks for the gradient descent step.
import { describe, expect, it } from 'vitest';
import { createDescent, step, type DescentOptions } from './descent';
import { DEEP_MINIMUM, gradient } from './lossSurface';

function run(start: [number, number], options: DescentOptions, steps = 600) {
  let s = createDescent(...start);
  for (let i = 0; i < steps && !s.diverged; i++) s = step(s, gradient, options);
  return s;
}

describe('descent', () => {
  it('reaches the deeper minimum from a known start at learning rate 0.05', () => {
    const s = run([0.5, -0.5], { learningRate: 0.05 });
    expect(s.diverged).toBe(false);
    expect(s.x).toBeCloseTo(DEEP_MINIMUM.x, 2);
    expect(s.y).toBeCloseTo(DEEP_MINIMUM.y, 2);
  });

  it('diverges at learning rate 2 and then stops moving', () => {
    const s = run([0.5, -0.5], { learningRate: 2 });
    expect(s.diverged).toBe(true);
    expect(step(s, gradient, { learningRate: 2 })).toBe(s);
  });
});
