import { describe, expect, it } from 'vitest';
import data from '../../public/data/attention.json';
import { coUsageWeights, softmaxRows } from './attention';

describe('golden: public/data/attention.json', () => {
  const t = data.tokens.length;
  const toScores = (m: (number | null)[][]) =>
    m.map((row) => row.map((v) => (v === null ? Number.NEGATIVE_INFINITY : v)));

  it('reproduces every head\'s softmax rows from its raw scores', () => {
    expect(data.rawScores).toHaveLength(9);
    data.rawScores.forEach((raw, head) => {
      const got = softmaxRows(toScores(raw), data.scale);
      expect(got).toHaveLength(t);
      got.forEach((row, i) => {
        row.forEach((w, j) => expect(Math.abs(w - data.weights[head]![i]![j]!)).toBeLessThan(1e-5));
      });
    });
  });

  it('returns a row of zeros, not NaN, for a fully masked row', () => {
    expect(softmaxRows([[Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY]])).toEqual([[0, 0]]);
    expect(coUsageWeights([['a']], ['a'])).toEqual([[0]]);
  });

  it('stays finite for large scores', () => {
    const [row] = softmaxRows([[1000, 1000]]);
    expect(row).toEqual([0.5, 0.5]);
  });
});
