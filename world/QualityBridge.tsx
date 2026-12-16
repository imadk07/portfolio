// Connects the frame-rate monitor to the quality store and applies each level to the renderer.
import { useJourneyLighting } from './useQuality';
import { useEffect, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { QUALITY_PRESETS, quality, type QualityLevel } from './quality';
import { dprFactor, toneMappingFor } from './lighting';
import { canvasBackground } from './background';

const decline = (): void => quality.decline();
const incline = (): void => quality.incline();
const fallback = (): void => quality.fallback();

/**
 * Connects drei PerformanceMonitor to the quality store and applies each level
 * to the renderer: pixel ratio through R3F's performance factor (which
 * `AdaptiveDpr` turns into `setDpr`), the tone mapping owner and the clear colour
 * that lands on `--color-bg-deep` after it.
 */
export function QualityBridge({ wrapper }: { wrapper: RefObject<HTMLDivElement | null> }) {
  const journey = useJourneyLighting();
  const set = useThree((s) => s.set);
  const get = useThree((s) => s.get);
  const initialDpr = useThree((s) => s.viewport.initialDpr);

  useEffect(() => {
    const apply = (level: QualityLevel): void => {
      const preset = QUALITY_PRESETS[level];
      const factor = dprFactor(preset.maxDpr, initialDpr);
      set((s) => ({ performance: { ...s.performance, current: factor, max: factor, min: Math.min(factor, 0.5) } }));
      // The renderer is three's own object, not React state; R3F expects it to be configured in place.
      const { gl, scene } = get();
      gl.toneMapping = toneMappingFor(preset.post && !journey);
      scene.background = canvasBackground(preset.post && !journey);
      wrapper.current?.setAttribute('data-quality', level);
    };
    apply(quality.level);
    return quality.subscribe(apply);
  }, [set, get, initialDpr, wrapper, journey]);

  return (
    <>
      <PerformanceMonitor flipflops={3} onDecline={decline} onIncline={incline} onFallback={fallback} />
      <AdaptiveDpr />
    </>
  );
}
