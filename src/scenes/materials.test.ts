import { afterEach, describe, expect, it, vi } from 'vitest';
import { RepeatWrapping } from 'three';
import {
  BRUSHED_RANGE,
  CHROME,
  brushedRoughnessData,
  chromeParams,
  createBrushedRoughnessTexture,
  createChromeMaterial,
  glassPreset,
  trackTransmission,
  transmissionCount,
} from './materials';

describe('chrome (DESIGN 5.3)', () => {
  it('uses metalness 1, roughness 0.18, clearcoat 1 and clearcoat roughness 0.08', () => {
    expect(CHROME).toMatchObject({ metalness: 1, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
  });

  it('keeps clearcoat on High and Medium and drops it on Low', () => {
    expect(chromeParams('high').clearcoat).toBe(1);
    expect(chromeParams('medium').clearcoat).toBe(1);
    expect(chromeParams('low').clearcoat).toBe(0);
  });

  it('builds a material whose roughness comes from the brushed map', () => {
    const m = createChromeMaterial('high');
    expect(m.metalness).toBe(1);
    expect(m.roughness).toBe(1);
    expect(m.roughnessMap).not.toBeNull();
    expect(m.clearcoatRoughness).toBe(0.08);
  });
});

describe('brushed roughness texture', () => {
  const size = 64;
  const data = brushedRoughnessData(size, 7);
  const green = Array.from({ length: size * size }, (_, i) => data[i * 4 + 1] ?? 0);

  it('is RGBA, one texel per pixel', () => {
    expect(data).toBeInstanceOf(Uint8Array);
    expect(data.length).toBe(size * size * 4);
  });

  it('keeps every roughness value between 0.12 and 0.26', () => {
    expect(BRUSHED_RANGE).toEqual([0.12, 0.26]);
    const lo = Math.floor(0.12 * 255);
    const hi = Math.ceil(0.26 * 255);
    for (const g of green) {
      expect(g).toBeGreaterThanOrEqual(lo);
      expect(g).toBeLessThanOrEqual(hi);
    }
  });

  it('averages close to the chrome roughness of 0.18 and actually varies', () => {
    const mean = green.reduce((a, b) => a + b, 0) / green.length / 255;
    expect(mean).toBeGreaterThan(0.17);
    expect(mean).toBeLessThan(0.21);
    expect(Math.max(...green) - Math.min(...green)).toBeGreaterThan(0.08 * 255);
  });

  it('is deterministic for a seed and different for another', () => {
    expect(brushedRoughnessData(size, 7)).toEqual(data);
    expect(brushedRoughnessData(size, 8)).not.toEqual(data);
  });

  it('streaks along x: neighbours in a row are closer than neighbours in a column', () => {
    let dx = 0;
    let dy = 0;
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size - 1; x++) {
        const v = green[y * size + x] ?? 0;
        dx += Math.abs(v - (green[y * size + x + 1] ?? 0));
        dy += Math.abs(v - (green[(y + 1) * size + x] ?? 0));
      }
    }
    expect(dx).toBeLessThan(dy);
  });

  it('tiles: the last column runs into the first as smoothly as any neighbour pair', () => {
    let seam = 0;
    let inner = 0;
    for (let y = 0; y < size; y++) {
      seam += Math.abs((green[y * size + size - 1] ?? 0) - (green[y * size] ?? 0));
      inner += Math.abs((green[y * size + 10] ?? 0) - (green[y * size + 11] ?? 0));
    }
    expect(seam).toBeLessThan(inner * 3 + size);
  });

  it('wraps a repeating DataTexture with mipmaps', () => {
    const t = createBrushedRoughnessTexture(32);
    expect(t.image.width).toBe(32);
    expect(t.wrapS).toBe(RepeatWrapping);
    expect(t.wrapT).toBe(RepeatWrapping);
    expect(t.generateMipmaps).toBe(true);
  });
});

describe('glass (DESIGN 5.3, 5.6)', () => {
  it('uses MeshTransmissionMaterial at samples 6 and resolution 512 on High', () => {
    expect(glassPreset('high', false)).toEqual({
      kind: 'transmission',
      samples: 6,
      resolution: 512,
      thickness: 0.4,
      chromaticAberration: 0.04,
      backside: false,
      roughness: 0.05,
      ior: 1.5,
    });
  });

  it('drops to samples 4 and resolution 256 on Medium', () => {
    expect(glassPreset('medium', false)).toMatchObject({ kind: 'transmission', samples: 4, resolution: 256 });
  });

  it('swaps to MeshPhysicalMaterial with transmission on Low', () => {
    expect(glassPreset('low', false)).toEqual({
      kind: 'physical',
      transmission: 1,
      roughness: 0.05,
      thickness: 0.4,
      ior: 1.5,
    });
  });

  it('never gives a phone MeshTransmissionMaterial, even at High or Medium', () => {
    expect(glassPreset('high', true).kind).toBe('physical');
    expect(glassPreset('medium', true).kind).toBe('physical');
  });
});

describe('transmission counter (D11)', () => {
  const offs: (() => void)[] = [];
  afterEach(() => {
    offs.splice(0).forEach((off) => off());
    vi.restoreAllMocks();
  });

  it('counts mounted transmission objects up and down', () => {
    expect(transmissionCount()).toBe(0);
    offs.push(trackTransmission());
    offs.push(trackTransmission());
    expect(transmissionCount()).toBe(2);
    offs.pop()?.();
    expect(transmissionCount()).toBe(1);
  });

  it('warns once more than 2 are mounted', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    offs.push(trackTransmission(), trackTransmission());
    expect(warn).not.toHaveBeenCalled();
    offs.push(trackTransmission());
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('ignores a second call of the same release function', () => {
    const off = trackTransmission();
    off();
    off();
    expect(transmissionCount()).toBe(0);
  });
});
