// The glowing card mesh, with its softbox texture, that sits behind the hero core.
import { forwardRef, useEffect, useMemo } from 'react';
import { DataTexture, type Mesh, LinearFilter, RGBAFormat, SRGBColorSpace, UnsignedByteType } from 'three';
import { canvasBackground } from './background';
import { QUALITY_PRESETS } from './quality';
import { useQualityLevel } from './useQuality';

/** Lifted `--color-indigo`: the body of the glow. */
const LIFT = [0x4a, 0x4f, 0x92] as const;
/** Pale lavender from `--color-text`, for the bright core and the softbox bar. */
const PALE = [0xb9, 0xb2, 0xd8] as const;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * sRGB bytes for the card: a radial indigo glow with a pale core and one soft
 * vertical bar left of centre, which the ring's facets bend and split. No crimson:
 * the signal colour stays reserved (DESIGN 5.3).
 */
/** `edge` is the clear colour as sRGB bytes; the card fades to exactly it, so it has no edge. */
function glowData(size: number, edge: readonly [number, number, number]): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size - 0.5;
      const v = (y + 0.5) / size - 0.5;
      const r = Math.hypot(u, v) * 2;
      const body = (1 - smoothstep(0, 1, r)) ** 1.6;
      const core = (1 - smoothstep(0, 0.45, r)) ** 2 * 0.45;
      const bar = Math.exp(-(((u + 0.09) / 0.045) ** 2)) * (1 - smoothstep(0.1, 0.8, Math.abs(v) * 2)) * 0.4;
      const pale = Math.min(1, core + bar) * body;
      const o = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) {
        const lifted = edge[c]! + (LIFT[c]! - edge[c]!) * body;
        out[o + c] = Math.round(lifted + (PALE[c]! - lifted) * pale * 0.15);
      }
      out[o + 3] = 255;
    }
  }
  return out;
}

/**
 * A soft studio card behind the hero core (the "ring glow" of DESIGN 4.2). It is
 * opaque on purpose: three's transmission pass and MeshTransmissionMaterial both
 * refract only what is rendered behind the glass, and over the near-black clear
 * colour the glass read as dark. Untoned, and fading to the same clear colour the
 * QualityBridge sets, so the edge disappears whether AgX runs in the effect chain or not.
 */
export const GlowCard = forwardRef<Mesh, { size?: number }>(function GlowCard({ size = 3.2 }, ref) {
  const post = QUALITY_PRESETS[useQualityLevel()].post;
  const texture = useMemo(() => {
    const px = 128;
    const { r, g, b } = canvasBackground(post).clone().convertLinearToSRGB();
    const edge = [r, g, b].map((v) => Math.round(v * 255)) as [number, number, number];
    const t = new DataTexture(glowData(px, edge), px, px, RGBAFormat, UnsignedByteType);
    t.colorSpace = SRGBColorSpace;
    t.magFilter = LinearFilter;
    t.minFilter = LinearFilter;
    t.needsUpdate = true;
    return t;
  }, [post]);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh ref={ref} renderOrder={-1}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial transparent map={texture} toneMapped={false} depthWrite={false} />
    </mesh>
  );
});
