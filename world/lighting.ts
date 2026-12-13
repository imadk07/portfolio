// Lighting and renderer numbers: lightformer layout, drift periods, pixel ratio and tone mapping per quality level.
import { AgXToneMapping, NoToneMapping, type ToneMapping } from 'three';

type Vec3 = readonly [number, number, number];

export interface LightformerSpec {
  role: 'strip' | 'overhead' | 'rim' | 'key';
  form: 'rect';
  color: string;
  intensity: number;
  position: Vec3;
  rotation: Vec3;
  scale: readonly [number, number];
}

/**
 * The softbox studio (DESIGN 5.3). Light only from `text` white and the
 * indigo rim; the crimson signal colour stays out of the lighting.
 */
export const LIGHTFORMERS: readonly LightformerSpec[] = [
  {
    role: 'strip',
    form: 'rect',
    color: '#ece6ee',
    intensity: 2.5,
    position: [-3, 0, 1.5],
    rotation: [0, Math.PI / 2, 0],
    scale: [1.6, 10],
  },
  {
    role: 'strip',
    form: 'rect',
    color: '#ece6ee',
    intensity: 2.5,
    position: [3, 0, 1.5],
    rotation: [0, -Math.PI / 2, 0],
    scale: [1.6, 10],
  },
  {
    role: 'overhead',
    form: 'rect',
    color: '#ece6ee',
    intensity: 1.5,
    position: [0, 4, 1],
    rotation: [Math.PI / 2, 0, 0],
    scale: [5, 2.5],
  },
  // Low frontal softbox behind the camera: something for the chrome band and the front facets to mirror.
  {
    role: 'key',
    form: 'rect',
    color: '#ece6ee',
    intensity: 1.2,
    position: [0, 0.8, 6],
    rotation: [0, Math.PI, 0],
    scale: [10, 4],
  },
  {
    role: 'rim',
    form: 'rect',
    color: '#353e73',
    intensity: 1.5,
    position: [0, 0, -5],
    rotation: [0, 0, 0],
    scale: [12, 5],
  },
];

/** Drift cycle lengths in seconds, one per moving strip group (DESIGN 5.3: 8 to 12 s). */
export const DRIFT_PERIODS: readonly number[] = [8, 10, 12];

export function driftOffset(seconds: number, periodSeconds: number, amplitude: number, phase = 0): number {
  return amplitude * Math.sin((seconds / periodSeconds) * Math.PI * 2 + phase);
}

/**
 * Factor for R3F's `performance.current`, which drei `AdaptiveDpr` multiplies by
 * the canvas's initial pixel ratio. Caps the ratio at the quality level's `maxDpr`.
 */
export function dprFactor(maxDpr: number, initialDpr: number): number {
  if (!Number.isFinite(initialDpr) || initialDpr <= 0) return 1;
  return Math.min(1, maxDpr / initialDpr);
}

/** AgX is applied once: by the effect chain when it runs, otherwise by the renderer (DESIGN 5.3). */
export function toneMappingFor(post: boolean): ToneMapping {
  return post ? NoToneMapping : AgXToneMapping;
}
