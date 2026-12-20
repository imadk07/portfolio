// Connects the frame-rate monitor to the quality store and applies each level to the renderer.
import { useEffect, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import { PhoneFrames } from './PhoneFrames';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { phone, QUALITY_PRESETS, maxDprFor, quality, type QualityLevel } from './quality';
import { isPhoneLayout, subscribePhoneLayout } from './layout';
import { dprFactor, toneMappingFor } from './lighting';
import { canvasBackground } from './background';

const decline = (): void => quality.decline();
const incline = (): void => quality.incline();
const fallback = (): void => quality.fallback();

/**
 * Connects drei PerformanceMonitor to the quality store and applies each level
 * to the renderer: pixel ratio through R3F's performance factor (which
 * `AdaptiveDpr` turns into `setDpr`; capped at 0.8 on the phone layout and on Low),
 * the tone mapping owner (the effect chain on High, the renderer otherwise; never scroll) and the clear colour
 * that lands on `--color-bg-deep` after it.
 */
export function QualityBridge({ wrapper }: { wrapper: RefObject<HTMLDivElement | null> }) {
  const set = useThree((s) => s.set);
  const get = useThree((s) => s.get);
  const initialDpr = useThree((s) => s.viewport.initialDpr);

  useEffect(() => {
    const apply = (level: QualityLevel): void => {
      const preset = QUALITY_PRESETS[level];
      const factor = dprFactor(maxDprFor(level, isPhoneLayout()), initialDpr);
      set((s) => ({ performance: { ...s.performance, current: factor, max: factor, min: Math.min(factor, 0.5) } }));
      // The renderer is three's own object, not React state; R3F expects it to be configured in place.
      const { gl, scene } = get();
      // Keep the chrome composite at canvas resolution. Only the scene
      // refracted inside the small glass shell needs a smaller texture.
      if (phone) gl.transmissionResolutionScale = 0.75;
      gl.toneMapping = toneMappingFor(preset.post);
      scene.background = canvasBackground(preset.post);
      wrapper.current?.setAttribute('data-quality', level);
    };
    apply(quality.level);
    const off = quality.subscribe(apply);
    const offLayout = subscribePhoneLayout(() => apply(quality.level));
    return () => {
      off();
      offLayout();
    };
  }, [set, get, initialDpr, wrapper]);

  return (
    <>
      {phone ? (
        <PhoneFrames />
      ) : (
        <PerformanceMonitor flipflops={3} onDecline={decline} onIncline={incline} onFallback={fallback} />
      )}
      <AdaptiveDpr />
    </>
  );
}
