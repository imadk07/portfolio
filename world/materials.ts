// Material builders for the chrome and glass, plus the counter that caps transmission materials.
import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshPhysicalMaterial,
  NoColorSpace,
  RGBAFormat,
  RepeatWrapping,
  UnsignedByteType,
  type MeshPhysicalMaterialParameters,
} from 'three';
import { QUALITY_PRESETS, type QualityLevel } from './quality';

/** Chrome from DESIGN 5.3. The brushed map replaces the flat 0.18 roughness when applied. */
export const CHROME = Object.freeze({
  color: '#ffffff',
  metalness: 1,
  roughness: 0.18,
  clearcoat: 1,
  clearcoatRoughness: 0.08,
} as const);

/** Roughness spread of the brushed map (DESIGN 5.3: variation 0.12 to 0.26). */
export const BRUSHED_RANGE: readonly [number, number] = [0.12, 0.26];

export function chromeParams(level: QualityLevel): MeshPhysicalMaterialParameters {
  // Clearcoat is a second specular lobe; Low saves it.
  return { ...CHROME, clearcoat: level === 'low' ? 0 : CHROME.clearcoat };
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Brushed-metal roughness as RGBA bytes (three reads roughness from G).
 * Each row is smooth value noise along x that wraps at the edge, and rows are
 * independent, so the streaks run along x and the tile repeats without a seam.
 */
export function brushedRoughnessData(
  size: number,
  seed: number,
  range: readonly [number, number] = BRUSHED_RANGE,
): Uint8Array {
  const rand = mulberry32(seed);
  const [lo, hi] = range;
  const knots = 8;
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const points = Array.from({ length: knots }, rand);
    const base = rand();
    for (let x = 0; x < size; x++) {
      const u = (x / size) * knots;
      const i = Math.floor(u);
      const f = u - i;
      const a = points[i % knots] ?? 0;
      const b = points[(i + 1) % knots] ?? 0;
      const s = (1 - Math.cos(f * Math.PI)) / 2;
      const v = 0.6 * (a + (b - a) * s) + 0.25 * base + 0.15 * rand();
      const byte = Math.round((lo + v * (hi - lo)) * 255);
      const o = (y * size + x) * 4;
      out[o] = byte;
      out[o + 1] = byte;
      out[o + 2] = byte;
      out[o + 3] = 255;
    }
  }
  return out;
}

export function createBrushedRoughnessTexture(size = 128, seed = 1): DataTexture {
  const texture = new DataTexture(brushedRoughnessData(size, seed), size, size, RGBAFormat, UnsignedByteType);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = NoColorSpace;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

let sharedBrushed: DataTexture | null = null;

/** One brushed texture shared by every chrome material. */
function brushedTexture(): DataTexture {
  sharedBrushed ??= createBrushedRoughnessTexture();
  return sharedBrushed;
}

export function createChromeMaterial(level: QualityLevel): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    ...chromeParams(level),
    // three multiplies roughness by the map's G channel, so 1 lets the map carry the 0.12 to 0.26 range.
    roughness: 1,
    roughnessMap: brushedTexture(),
    envMapIntensity: 1.6,
  });
}

export type GlassPreset =
  | {
      kind: 'transmission';
      samples: number;
      resolution: number;
      thickness: number;
      chromaticAberration: number;
      backside: false;
      roughness: number;
      ior: number;
      envMapIntensity: number;
    }
  | {
      kind: 'physical';
      transmission: 1;
      roughness: number;
      thickness: number;
      ior: number;
      envMapIntensity: number;
      clearcoat: number;
      clearcoatRoughness: number;
      specularIntensity: number;
    };

/**
 * Glass per level (DESIGN 5.3 and 5.6). Phones always get MeshPhysicalMaterial
 * with transmission, which avoids MeshTransmissionMaterial's extra render pass.
 */
export function glassPreset(level: QualityLevel, phone: boolean): GlassPreset {
  if (phone || level === 'low') {
    // Clearcoat and full specular give the cheap glass the crisp second highlight it otherwise lacks.
    return {
      kind: 'physical',
      transmission: 1,
      roughness: 0.05,
      thickness: 0.4,
      // A denser glass than the transmission path: more Fresnel and a stronger bend, so the
      // facets still read without MeshTransmissionMaterial's extra pass.
      ior: 1.7,
      envMapIntensity: 3,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      specularIntensity: 1,
    };
  }
  const high = level === 'high';
  const preset = QUALITY_PRESETS[level];
  return {
    kind: 'transmission',
    samples: preset.glassSamples,
    resolution: preset.glassResolution,
    thickness: 0.4,
    // Chromatic aberration only where there are samples to spare.
    chromaticAberration: high ? 0.04 : 0,
    backside: false,
    roughness: 0.05,
    ior: 1.5,
    envMapIntensity: 1.4,
  };
}

/** D11: at most 2 transmission objects. */
export const MAX_TRANSMISSION = 2;
let mounted = 0;

export function transmissionCount(): number {
  return mounted;
}

/** Call when a transmission material mounts; the returned function releases it. Warns in dev above 2. */
export function trackTransmission(): () => void {
  mounted += 1;
  if (process.env.NODE_ENV !== 'production' && mounted > MAX_TRANSMISSION) {
    console.warn(`D11: ${mounted} transmission materials mounted, the limit is ${MAX_TRANSMISSION}.`);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    mounted -= 1;
  };
}
