// The post-processing chain: bloom, grain and tone mapping, chosen by quality level.
import { Bloom, EffectComposer, Noise, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { effectSettings } from './post';
import { useQualityLevel } from './useQuality';

/** MSAA samples for the effect composer's render target (the composer bypasses the canvas's own antialiasing). */
const MULTISAMPLING = 4;

/**
 * Bloom, grain and AgX tone mapping (D15), on the High level only. While this is
 * mounted the composer sets the renderer to NoToneMapping, so AgX runs once, here,
 * last. It does not depend on scroll, so tone mapping never changes mid-journey.
 */
export function Effects() {
  const level = useQualityLevel();
  const settings = effectSettings(level);
  if (!settings) return null;
  return (
    <EffectComposer multisampling={MULTISAMPLING}>
      <Bloom {...settings.bloom} />
      {settings.noise ? <Noise opacity={settings.noise.opacity} /> : null}
      <ToneMapping mode={ToneMappingMode.AGX} />
    </EffectComposer>
  );
}
