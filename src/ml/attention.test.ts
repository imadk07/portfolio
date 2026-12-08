import { describe, expect, it } from 'vitest';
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
