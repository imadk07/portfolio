import { describe, expect, it } from 'vitest';
import { effectSettings } from './post';

describe('effectSettings (DESIGN 5.5, 5.6)', () => {
  it('runs full-resolution bloom and 0.04 grain on High', () => {
    expect(effectSettings('high')).toEqual({
      bloom: { luminanceThreshold: 1, mipmapBlur: true, intensity: 0.8, resolutionScale: 1 },
      noise: { opacity: 0.04 },
      toneMapping: 'agx',
    });
  });

  it('halves bloom resolution, lowers its intensity and turns grain off on Medium', () => {
    const m = effectSettings('medium');
    expect(m?.bloom.resolutionScale).toBe(0.5);
    expect(m?.bloom.intensity).toBeLessThan(0.8);
    expect(m?.noise).toBeNull();
    expect(m?.toneMapping).toBe('agx');
  });

  it('only blooms colours above 1, with the mipmap blur, at every level that has post', () => {
    for (const level of ['high', 'medium'] as const) {
      expect(effectSettings(level)?.bloom).toMatchObject({ luminanceThreshold: 1, mipmapBlur: true });
    }
  });

  it('turns post-processing off entirely on Low', () => {
    expect(effectSettings('low')).toBeNull();
  });
});
