import { describe, expect, it, vi } from 'vitest';
import { QUALITY_PRESETS, createQualityStore, initialLevel, isPhone } from './quality';

describe('QUALITY_PRESETS (DESIGN 5.6)', () => {
  it('High runs the full desktop budget', () => {
    expect(QUALITY_PRESETS.high).toEqual({
      particles: 65_536,
      glass: 'transmission',
      glassSamples: 6,
      glassResolution: 512,
      maxGlass: 2,
      post: true,
      bloomResolutionScale: 1,
      bloomIntensity: 0.8,
      grain: true,
      maxDpr: 2,
      envFrames: Infinity,
    });
  });

  it('Medium has one glass at samples 4 and resolution 256, half-resolution bloom and no grain', () => {
    const m = QUALITY_PRESETS.medium;
    expect(m.particles).toBe(16_384);
    expect(m.glass).toBe('transmission');
    expect(m.glassSamples).toBe(4);
    expect(m.glassResolution).toBe(256);
    expect(m.maxGlass).toBe(1);
    expect(m.post).toBe(true);
    expect(m.bloomResolutionScale).toBe(0.5);
    expect(m.bloomIntensity).toBeLessThan(QUALITY_PRESETS.high.bloomIntensity);
    expect(m.grain).toBe(false);
    expect(m.maxDpr).toBe(1.5);
  });

  it('Low swaps glass to MeshPhysicalMaterial and turns post-processing off', () => {
    const l = QUALITY_PRESETS.low;
    expect(l.particles).toBe(16_384);
    expect(l.glass).toBe('physical');
    expect(l.post).toBe(false);
    expect(l.grain).toBe(false);
    expect(l.maxDpr).toBe(1.5);
    expect(l.envFrames).toBe(1);
  });
});

describe('start level', () => {
  it('treats a coarse pointer on a narrow viewport as a phone', () => {
    expect(isPhone({ coarsePointer: true, viewportWidth: 360 })).toBe(true);
    expect(isPhone({ coarsePointer: true, viewportWidth: 1024 })).toBe(false);
    expect(isPhone({ coarsePointer: false, viewportWidth: 360 })).toBe(false);
  });

  it('starts phones at Medium and everything else at High', () => {
    expect(initialLevel({ phone: true })).toBe('medium');
    expect(initialLevel({ phone: false })).toBe('high');
  });
});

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
