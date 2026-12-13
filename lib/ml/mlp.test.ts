// Golden checks that the TypeScript network matches the Python one.
import { describe, expect, it } from 'vitest';
import golden from './__fixtures__/mlp-golden.json';
import weightsJson from '@/public/data/mlp-weights.json';
import { forward, parseWeights } from './mlp';

const weights = parseWeights(weightsJson);

describe('forward', () => {
  it('reproduces the Python golden outputs to within 1e-5', () => {
    expect(golden.cases).toHaveLength(10);
    for (const c of golden.cases) {
      const acts = forward(weights, c.input);
      expect(acts).toHaveLength(4);
      expect(acts[0]).toEqual(c.input);
      acts[1]!.forEach((v, i) => expect(Math.abs(v - c.hidden1[i]!)).toBeLessThan(1e-5));
      acts[2]!.forEach((v, i) => expect(Math.abs(v - c.hidden2[i]!)).toBeLessThan(1e-5));
      expect(Math.abs(acts[3]![0]! - c.output)).toBeLessThan(1e-5);
    }
  });
});
