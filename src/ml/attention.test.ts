import { describe, expect, it } from 'vitest';
import data from '../../public/data/attention.json';
import { coUsageMatrix, coUsageWeights, softmaxRows } from './attention';

describe('softmaxRows', () => {
  it('gives a uniform row for equal scores', () => {
    expect(softmaxRows([[3, 3, 3, 3]])[0]).toEqual([0.25, 0.25, 0.25, 0.25]);
  });

  it('matches hand-checked values: [0, ln 3] gives 0.25 and 0.75', () => {
    const [row] = softmaxRows([[0, Math.log(3)]]);
    expect(row![0]).toBeCloseTo(0.25, 12);
    expect(row![1]).toBeCloseTo(0.75, 12);
  });

  it('matches hand-checked values: [1, 2, 3]', () => {
    const [row] = softmaxRows([[1, 2, 3]]);
    expect(row![0]).toBeCloseTo(0.0900306, 6);
    expect(row![1]).toBeCloseTo(0.2447285, 6);
    expect(row![2]).toBeCloseTo(0.6652410, 6);
  });

  it('normalises each row independently', () => {
    for (const row of softmaxRows([[1, 2], [5, -5, 0]])) {
      expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    }
  });

  it('stays finite for large scores', () => {
    const [row] = softmaxRows([[1000, 1000]]);
    expect(row).toEqual([0.5, 0.5]);
  });

  it('applies the scale before the exponential', () => {
    // scale 0.5 on [0, 2 ln 3] is the same as scale 1 on [0, ln 3]
    const [row] = softmaxRows([[0, 2 * Math.log(3)]], 0.5);
    expect(row![1]).toBeCloseTo(0.75, 12);
  });

  it('gives masked (-Infinity) entries zero weight', () => {
    const [row] = softmaxRows([[2, Number.NEGATIVE_INFINITY, 2]]);
    expect(row).toEqual([0.5, 0, 0.5]);
  });
});

describe('co-usage weights', () => {
  const items = ['Python', 'FastAPI', 'Docker', 'Git'];
  const projects = [
    ['Python', 'FastAPI', 'Docker'],
    ['Python', 'Docker'],
  ];

  it('counts how many projects use each pair, with a zero diagonal', () => {
    expect(coUsageMatrix(projects, items)).toEqual([
      [0, 1, 2, 0],
      [1, 0, 1, 0],
      [2, 1, 0, 0],
      [0, 0, 0, 0],
    ]);
  });

  it('puts the largest weight on the most co-used tool and none on itself', () => {
    const w = coUsageWeights(projects, items, 1);
    const python = w[0]!;
    expect(python[0]).toBe(0);
    expect(python[2]!).toBeGreaterThan(python[1]!);
    expect(python[1]!).toBeGreaterThan(python[3]!);
    // hand-check: exp(2), exp(1), exp(0) normalised
    const z = Math.exp(2) + Math.exp(1) + 1;
    expect(python[2]).toBeCloseTo(Math.exp(2) / z, 12);
    expect(python.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });

  it('spreads weight evenly over the other tools for a tool used on its own', () => {
    const w = coUsageWeights(projects, items, 1)[3]!;
    expect(w[3]).toBe(0);
    expect(w[0]).toBeCloseTo(1 / 3, 12);
  });
});

describe('golden: public/data/attention.json', () => {
  const t = data.tokens.length;
  const toScores = (m: (number | null)[][]) =>
    m.map((row) => row.map((v) => (v === null ? Number.NEGATIVE_INFINITY : v)));

  it('describes grouped-query attention: 9 query heads over 3 key and value heads', () => {
    expect(data.numQueryHeads).toBe(9);
    expect(data.numKvHeads).toBe(3);
    expect(data.q).toHaveLength(9);
    expect(data.k).toHaveLength(3);
    expect(data.v).toHaveLength(3);
    expect(data.kvHeadOfQueryHead).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 2]);
    expect(data.revision).toMatch(/^[0-9a-f]{40}$/);
  });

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

  it('reproduces the scaled scores as raw scores times 1/sqrt(d)', () => {
    expect(data.scale).toBeCloseTo(1 / Math.sqrt(data.headDim), 12);
    const raw = data.rawScores[0]!;
    const scaled = data.scaledScores[0]!;
    const diffs = raw.flatMap((row, i) =>
      row.map((v, j) => (v === null ? (scaled[i]![j] === null ? 0 : 1) : Math.abs(v * data.scale - scaled[i]![j]!))),
    );
    expect(Math.max(...diffs)).toBeLessThan(1e-6);
  });

  it('reproduces the weighted sums as weights times V', () => {
    const head = 4;
    const v = data.v[data.kvHeadOfQueryHead[head]!]!;
    const w = data.weights[head]!;
    for (const i of [0, t - 1]) {
      for (const d of [0, 17, data.headDim - 1]) {
        let sum = 0;
        for (let j = 0; j < t; j++) sum += w[i]![j]! * v[j]![d]!;
        expect(Math.abs(sum - data.weightedSums[head]![i]![d]!)).toBeLessThan(1e-4);
      }
    }
  });
});
