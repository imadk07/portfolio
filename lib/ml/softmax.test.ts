// Checks for softmax and the co-usage weights.
import { describe, expect, it } from 'vitest';
import { coUsageWeights, softmaxRows } from './softmax';

// Guards for the A5 co-usage weights. The SmolLM2 attention golden data was removed by D27.
describe('softmax', () => {
  it('returns a row of zeros, not NaN, for a fully masked row', () => {
    expect(softmaxRows([[Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY]])).toEqual([[0, 0]]);
    expect(coUsageWeights([['a']], ['a'])).toEqual([[0]]);
  });

  it('stays finite for large scores', () => {
    const [row] = softmaxRows([[1000, 1000]]);
    expect(row).toEqual([0.5, 0.5]);
  });
});
