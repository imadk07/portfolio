import { describe, expect, it } from 'vitest';
import golden from './__fixtures__/mlp-golden.json';
import weightsJson from '../../public/data/mlp-weights.json';
import { forward, parseWeights, pointerToInput } from './mlp';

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

  it('returns activations shaped 2, 8, 8, 1 with an output probability in (0, 1)', () => {
    const acts = forward(weights, [0.5, 0.25]);
    expect(acts.map((a) => a.length)).toEqual([2, 8, 8, 1]);
    expect(acts[3]![0]).toBeGreaterThan(0);
    expect(acts[3]![0]).toBeLessThan(1);
  });

  it('rejects an input of the wrong length', () => {
    expect(() => forward(weights, [1, 2, 3])).toThrow(/input needs 2/);
  });
});

describe('parseWeights', () => {
  it('rejects mismatched layer shapes', () => {
    const bad = { ...weightsJson, biases: weightsJson.biases.slice(1) };
    expect(() => parseWeights(bad)).toThrow(/layer count/);
  });

  it('rejects an unknown activation name', () => {
    const bad = { ...weightsJson, activations: ['tanh', 'relu', 'sigmoid'] };
    expect(() => parseWeights(bad)).toThrow(/activation/i);
  });
});

function expectClose(actual: number[], expected: number[]) {
  actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i]!, 9));
}

describe('pointerToInput', () => {
  const { x, y } = weights.inputRange;

  it('maps the unit square corners to the input range (y up)', () => {
    expectClose(pointerToInput(weights, 0, 0), [x[0], y[1]]);
    expectClose(pointerToInput(weights, 1, 1), [x[1], y[0]]);
  });

  it('clamps pointer positions outside the unit square', () => {
    expectClose(pointerToInput(weights, -3, 4), [x[0], y[0]]);
  });
});
