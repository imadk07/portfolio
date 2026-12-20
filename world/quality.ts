/**
 * Adaptive quality (DESIGN 5.6, N1, N2). A plain module store: `useFrame`
 * code reads `quality.preset` every frame, and only the few scene components
 * that must swap structure (the effect chain, the glass material) subscribe.
 * The DOM sections never re-render on a level change.
 */

import { softwareRendering } from '../lib/webgl';
export type QualityLevel = 'high' | 'medium' | 'low';

export interface QualityPreset {
  /** Particle count for the GPGPU simulation (feat/particles-hero). */
  particles: number;
  /** `transmission` is drei MeshTransmissionMaterial; `physical` is MeshPhysicalMaterial with transmission. */
  glass: 'transmission' | 'physical';
  glassSamples: number;
  glassResolution: number;
  /** Transmission objects allowed on screen at once (D11 caps this at 2). */
  maxGlass: number;
  /** The effect chain (bloom, grain, AgX) runs. High only; elsewhere the renderer applies AgX itself, so AgX never toggles. */
  post: boolean;
  bloomResolutionScale: number;
  bloomIntensity: number;
  grain: boolean;
  /** Upper bound on the device pixel ratio. */
  maxDpr: number;
  /** Environment cube re-renders: Infinity lets the Lightformers drift, 1 bakes them once. */
  envFrames: number;
}

export const QUALITY_PRESETS: Readonly<Record<QualityLevel, QualityPreset>> = Object.freeze({
  high: Object.freeze({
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
  }),
  medium: Object.freeze({
    particles: 16_384,
    glass: 'transmission',
    glassSamples: 4,
    glassResolution: 256,
    maxGlass: 1,
    post: false,
    bloomResolutionScale: 0,
    bloomIntensity: 0,
    grain: false,
    maxDpr: 1.5,
    envFrames: 1,
  }),
  low: Object.freeze({
    particles: 16_384,
    glass: 'physical',
    glassSamples: 0,
    glassResolution: 0,
    maxGlass: 1,
    post: false,
    bloomResolutionScale: 0,
    bloomIntensity: 0,
    grain: false,
    maxDpr: 0.8,
    envFrames: 1,
  }),
});

/** Pixel-ratio cap on the phone layout, whatever the level; the Low level uses the same figure. */
export const PHONE_MAX_DPR = 0.8;

/** The pixel-ratio cap for a level: the 0.8 cap applies on the phone layout and on Low only. */
export function maxDprFor(level: QualityLevel, phoneLayout: boolean): number {
  const max = QUALITY_PRESETS[level].maxDpr;
  return phoneLayout ? Math.min(max, PHONE_MAX_DPR) : max;
}

const ORDER: readonly QualityLevel[] = ['low', 'medium', 'high'];

/** Below this viewport width (CSS px) the phone layout and camera keyframes apply; matches the md breakpoint in styles/theme.css. */
export const PHONE_WIDTH = 768;

export function isPhone(env: { coarsePointer: boolean; viewportWidth: number }): boolean {
  return env.coarsePointer && env.viewportWidth < PHONE_WIDTH;
}

export function initialLevel(env: { phone: boolean }): QualityLevel {
  return env.phone ? 'medium' : 'high';
}

export interface QualityStore {
  readonly level: QualityLevel;
  readonly preset: QualityPreset;
  /** True once the monitor has flip-flopped too often or fallen back: Low for the rest of the visit. */
  readonly locked: boolean;
  decline(): void;
  incline(): void;
  fallback(): void;
  subscribe(listener: (level: QualityLevel) => void): () => void;
}

/**
 * A flip-flop is a level change in the opposite direction to the one before it.
 * After `maxFlipFlops` of them the store locks Low, matching drei
 * PerformanceMonitor's `flipflops={3}` and `onFallback` (DESIGN 5.6).
 */
export function createQualityStore(
  initial: QualityLevel,
  maxFlipFlops = 3,
  ceiling: QualityLevel = 'high',
): QualityStore {
  const maxIndex = ORDER.indexOf(ceiling);
  let index = Math.min(maxIndex, ORDER.indexOf(initial));
  let locked = false;
  let lastDirection: -1 | 0 | 1 = 0;
  let flipFlops = 0;
  const listeners = new Set<(level: QualityLevel) => void>();

  const current = (): QualityLevel => ORDER[index] ?? 'low';

  const setIndex = (next: number): void => {
    if (next === index) return;
    index = next;
    const level = current();
    listeners.forEach((fn) => fn(level));
  };

  const lockLow = (): void => {
    locked = true;
    setIndex(0);
  };

  const step = (direction: -1 | 1): void => {
    if (locked) return;
    const next = Math.min(maxIndex, Math.max(0, index + direction));
    if (next === index) return;
    if (lastDirection !== 0 && direction !== lastDirection) flipFlops += 1;
    lastDirection = direction;
    if (flipFlops >= maxFlipFlops) {
      lockLow();
      return;
    }
    setIndex(next);
  };

  return {
    get level() {
      return current();
    },
    get preset() {
      return QUALITY_PRESETS[current()];
    },
    get locked() {
      return locked;
    },
    decline: () => step(-1),
    incline: () => step(1),
    fallback: lockLow,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

function detectPhone(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return isPhone({
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    viewportWidth: window.innerWidth,
  });
}

/** Whether this visit is on a phone; read once, since it decides the glass material (DESIGN 5.3). */
export const phone: boolean = detectPhone();

// Stable Hero frames on a phone must not trigger allocation of the desktop
// HDR + multisample targets and bloom chain during the first swipe.
const ceiling = initialLevel({ phone });
export const quality: QualityStore = createQualityStore(softwareRendering ? 'low' : ceiling, 3, ceiling);
