// The post-processing settings for each quality level.
import { QUALITY_PRESETS, type QualityLevel } from './quality';

export interface EffectSettings {
  bloom: { luminanceThreshold: 1; mipmapBlur: true; intensity: number; resolutionScale: number };
  noise: { opacity: 0.04 } | null;
  toneMapping: 'agx';
}

/**
 * The post chain per level (DESIGN 5.5, decision H): bloom only above luminance 1, so only
 * HDR colours such as the signals glow; film grain at 0.04; AgX last. Only High runs it; Medium and Low get AgX from the renderer.
 */
export function effectSettings(level: QualityLevel): EffectSettings | null {
  const p = QUALITY_PRESETS[level];
  if (!p.post) return null;
  return {
    bloom: {
      luminanceThreshold: 1,
      mipmapBlur: true,
      intensity: p.bloomIntensity,
      resolutionScale: p.bloomResolutionScale,
    },
    noise: p.grain ? { opacity: 0.04 } : null,
    toneMapping: 'agx',
  };
}
