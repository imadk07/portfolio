import { describe, expect, it } from 'vitest';
import { createDescent, step, type DescentOptions } from './descent';
import { DEEP_MINIMUM, SHALLOW_MINIMUM, gradient } from './lossSurface';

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

  it('settles in the shallower minimum from a start on its side of the ridge', () => {
    const s = run([-0.1, 0.5], { learningRate: 0.05 });
    expect(s.x).toBeCloseTo(SHALLOW_MINIMUM.x, 2);
    expect(s.y).toBeCloseTo(SHALLOW_MINIMUM.y, 2);
  });

  it('diverges at learning rate 2 and then stops moving', () => {
    const s = run([0.5, -0.5], { learningRate: 2 });
    expect(s.diverged).toBe(true);
    expect(step(s, gradient, { learningRate: 2 })).toBe(s);
  });

  it('moves one step per call', () => {
    const a = createDescent(0.5, -0.5);
    expect(step(a, gradient, { learningRate: 0.05 }).steps).toBe(1);
    expect(a.steps).toBe(0);
  });

  it('takes a different path with momentum but still reaches the deep minimum', () => {
    const plain = step(createDescent(0.5, -0.5), gradient, { learningRate: 0.05 });
    const opts = { learningRate: 0.05, momentum: 0.9 };
    const first = step(createDescent(0.5, -0.5), gradient, opts);
    const second = step(first, gradient, opts);
    expect(first.x).toBeCloseTo(plain.x, 12);
    expect(second.vx).not.toBeCloseTo(step(plain, gradient, { learningRate: 0.05 }).vx, 6);
    const end = run([0.5, -0.5], opts, 2000);
    expect(end.diverged).toBe(false);
    expect(end.x).toBeCloseTo(DEEP_MINIMUM.x, 2);
  });

  it('flags a non-finite step as diverged', () => {
    const s = step(createDescent(0, 0), () => [Number.NaN, 0], { learningRate: 0.1 });
    expect(s.diverged).toBe(true);
  });
});
