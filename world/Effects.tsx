// The post-processing chain: bloom, grain and tone mapping, chosen by quality level.
import { Bloom, EffectComposer, Noise, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode, type EffectComposer as Composer } from 'postprocessing';
import { effectSettings } from './post';
import { useQualityLevel } from './useQuality';

// The scene still depth-tests every sample. Only colour is consumed by the
// fullscreen passes, so avoid resolving and retaining the 4x depth attachment.
// Revisit if a depth-based effect is added.
function configureTargets(composer: Composer | null) {
  if (!composer) return;
  for (const target of [composer.inputBuffer, composer.outputBuffer]) {
    target.resolveDepthBuffer = false;
    target.storeMultisampledDepthBuffer = false;
  }
}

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
    // RenderPass clears the scene. Each bloom and output pass overwrites its full target.
    <EffectComposer autoClear={false} ref={configureTargets} multisampling={MULTISAMPLING}>
      <Bloom {...settings.bloom} />
      {settings.noise ? <Noise opacity={settings.noise.opacity} /> : null}
      <ToneMapping mode={ToneMappingMode.AGX} />
    </EffectComposer>
  );
}
