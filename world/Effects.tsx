// The post-processing chain: bloom, grain and tone mapping, chosen by quality level.
import { Bloom, EffectComposer, Noise, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { effectSettings } from './post';
import { useClosingShot, useQualityLevel } from './useQuality';

/**
 * Bloom, grain and AgX tone mapping (D15). While this is mounted the composer
 * sets the renderer to NoToneMapping, so AgX runs once, here, last.
 */
export function Effects() {
  const level = useQualityLevel();
  const closing = useClosingShot();
  const settings = effectSettings(level);
  if (closing || !settings) return null;
  return (
    <EffectComposer multisampling={level === 'high' ? 4 : 0}>
      <Bloom {...settings.bloom} />
      {settings.noise ? <Noise opacity={settings.noise.opacity} /> : null}
      <ToneMapping mode={ToneMappingMode.AGX} />
    </EffectComposer>
  );
}
