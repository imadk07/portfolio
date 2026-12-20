// Tests for the adaptive quality store.
import { describe, expect, it, vi } from 'vitest';
import { QUALITY_PRESETS, createQualityStore, maxDprFor } from './quality';

describe('createQualityStore (N2)', () => {
  it('steps High to Medium to Low on simulated low averages, and stops at Low', () => {
    const q = createQualityStore('high');
    q.decline();
    expect(q.level).toBe('medium');
    q.decline();
    expect(q.level).toBe('low');
    q.decline();
    expect(q.level).toBe('low');
    expect(q.preset).toBe(QUALITY_PRESETS.low);
  });

  it('steps up on incline and stops at High', () => {
    const q = createQualityStore('low');
    q.incline();
    expect(q.level).toBe('medium');
    q.incline();
    expect(q.level).toBe('high');
    q.incline();
    expect(q.level).toBe('high');
    expect(q.locked).toBe(false);
  });

  it('lets phones recover to Medium without allocating the High post chain', () => {
    const q = createQualityStore('medium', 3, 'medium');
    q.decline();
    expect(q.level).toBe('low');
    q.incline();
    q.incline();
    expect(q.level).toBe('medium');
    expect(q.preset.post).toBe(false);
  });

  it('locks Low after 3 flip-flops', () => {
    const q = createQualityStore('high');
    q.decline(); // medium
    q.incline(); // high, flip-flop 1
    q.decline(); // medium, flip-flop 2
    expect(q.locked).toBe(false);
    q.incline(); // flip-flop 3: lock
    expect(q.level).toBe('low');
    expect(q.locked).toBe(true);
  });

  it('stays at Low once locked, whatever the monitor reports next', () => {
    const q = createQualityStore('medium');
    q.incline();
    q.decline();
    q.incline();
    q.decline();
    expect(q.locked).toBe(true);
    q.incline();
    q.incline();
    expect(q.level).toBe('low');
  });

  it('does not count repeated steps in the same direction as flip-flops', () => {
    const q = createQualityStore('high');
    q.decline();
    q.decline();
    q.incline(); // 1
    q.incline();
    q.decline(); // 2
    expect(q.locked).toBe(false);
    expect(q.level).toBe('medium');
  });

  it('locks Low at once on fallback', () => {
    const q = createQualityStore('high');
    q.fallback();
    expect(q.level).toBe('low');
    expect(q.locked).toBe(true);
  });

  it('notifies subscribers once per real change and stops after unsubscribe', () => {
    const q = createQualityStore('high');
    const fn = vi.fn<(level: string) => void>();
    const off = q.subscribe(fn);
    q.incline(); // already high: no change
    expect(fn).not.toHaveBeenCalled();
    q.decline();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenLastCalledWith('medium');
    off();
    q.decline();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('honours a custom flip-flop limit', () => {
    const q = createQualityStore('high', 1);
    q.decline();
    q.incline();
    expect(q.locked).toBe(true);
    expect(q.level).toBe('low');
  });
});

describe('look tiers (decision H)', () => {
  it('runs the effect chain, bloom and grain on High only', () => {
    expect(QUALITY_PRESETS.high.post).toBe(true);
    expect(QUALITY_PRESETS.high.grain).toBe(true);
    for (const level of ['medium', 'low'] as const) {
      expect(QUALITY_PRESETS[level].post).toBe(false);
      expect(QUALITY_PRESETS[level].grain).toBe(false);
      expect(QUALITY_PRESETS[level].bloomIntensity).toBe(0);
    }
  });

  it('caps the pixel ratio at 0.8 on the phone layout and on Low only', () => {
    expect(maxDprFor('high', false)).toBe(2);
    expect(maxDprFor('medium', false)).toBe(1.5);
    expect(maxDprFor('low', false)).toBe(0.8);
    expect(maxDprFor('high', true)).toBe(0.8);
    expect(maxDprFor('medium', true)).toBe(0.8);
  });
});
