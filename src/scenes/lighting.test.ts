import { describe, expect, it } from 'vitest';
import { AgXToneMapping, NoToneMapping } from 'three';
import { DRIFT_PERIODS, LIGHTFORMERS, dprFactor, driftOffset, toneMappingFor } from './stage';

describe('Lightformer studio (DESIGN 5.3)', () => {
  it('has two long #ece6ee strips at intensity 2 to 3, left and right', () => {
    const strips = LIGHTFORMERS.filter((l) => l.role === 'strip');
    expect(strips).toHaveLength(2);
    for (const s of strips) {
      expect(s.color).toBe('#ece6ee');
      expect(s.intensity).toBeGreaterThanOrEqual(2);
      expect(s.intensity).toBeLessThanOrEqual(3);
      expect(s.scale[1]).toBeGreaterThan(s.scale[0] * 4);
    }
    expect(Math.sign(strips[0]!.position[0])).toBe(-Math.sign(strips[1]!.position[0]));
  });

  it('has one overhead rectangle at 1.5 and one wide indigo panel behind', () => {
    const top = LIGHTFORMERS.filter((l) => l.role === 'overhead');
    expect(top).toHaveLength(1);
    expect(top[0]!.intensity).toBe(1.5);
    expect(top[0]!.position[1]).toBeGreaterThan(0);
    const rim = LIGHTFORMERS.filter((l) => l.role === 'rim');
    expect(rim).toHaveLength(1);
    expect(rim[0]!.color).toBe('#353e73');
    expect(rim[0]!.position[2]).toBeLessThan(0);
  });

  it('uses no crimson in the lighting', () => {
    for (const l of LIGHTFORMERS) expect(['#ece6ee', '#353e73']).toContain(l.color);
  });
});

describe('driftOffset', () => {
  it('drifts on 8 to 12 second cycles', () => {
    expect(DRIFT_PERIODS.every((p) => p >= 8 && p <= 12)).toBe(true);
  });

  it('is a sine of the given period and amplitude', () => {
    expect(driftOffset(0, 10, 0.5)).toBeCloseTo(0);
    expect(driftOffset(2.5, 10, 0.5)).toBeCloseTo(0.5);
    expect(driftOffset(7.5, 10, 0.5)).toBeCloseTo(-0.5);
    expect(driftOffset(10, 10, 0.5)).toBeCloseTo(0);
    expect(driftOffset(0, 10, 1, Math.PI / 2)).toBeCloseTo(1);
  });
});

describe('dprFactor', () => {
  it('scales the canvas pixel ratio down to the level cap', () => {
    expect(dprFactor(2, 2)).toBe(1);
    expect(dprFactor(1.5, 2)).toBe(0.75);
    expect(dprFactor(2, 1)).toBe(1);
    expect(dprFactor(1.5, 1)).toBe(1);
  });

  it('never returns zero, a negative or a non-number', () => {
    expect(dprFactor(1.5, 0)).toBe(1);
    expect(dprFactor(1.5, Number.NaN)).toBe(1);
  });
});

describe('toneMappingFor (DESIGN 5.3)', () => {
  it('leaves tone mapping to the effect chain while post-processing is on', () => {
    expect(toneMappingFor(true)).toBe(NoToneMapping);
  });

  it('uses the renderer AgX when post-processing is off', () => {
    expect(toneMappingFor(false)).toBe(AgXToneMapping);
  });
});
