// The canvas background colour, shared so the renderer and the glow texture match the page.
import { Color, LinearSRGBColorSpace } from 'three';

/** `--color-bg-deep`, the colour the canvas must show behind everything. */
export const CANVAS_BG = '#100d26';

type Vec3 = [number, number, number];

/** GLSL-style mat3 from three columns. */
const mat =
  (c0: Vec3, c1: Vec3, c2: Vec3) =>
  (v: Vec3): Vec3 => [
    c0[0] * v[0] + c1[0] * v[1] + c2[0] * v[2],
    c0[1] * v[0] + c1[1] * v[1] + c2[1] * v[2],
    c0[2] * v[0] + c1[2] * v[1] + c2[2] * v[2],
  ];

// three r187 AgXToneMapping (tonemapping_pars_fragment), which postprocessing's AGX mode calls.
const toRec2020 = mat([0.6274, 0.0691, 0.0164], [0.3293, 0.9195, 0.088], [0.0433, 0.0113, 0.8956]);
const fromRec2020 = mat([1.6605, -0.1246, -0.0182], [-0.5876, 1.1329, -0.1006], [-0.0728, -0.0083, 1.1187]);
const inset = mat(
  [0.856627153315983, 0.137318972929847, 0.11189821299995],
  [0.0951212405381588, 0.761241990602591, 0.0767994186031903],
  [0.0482516061458583, 0.101439036467562, 0.811302368396859],
);
const outset = mat(
  [1.1271005818144368, -0.1413297634984383, -0.14132976349843826],
  [-0.11060664309660323, 1.157823702216272, -0.11060664309660294],
  [-0.016493938717834573, -0.016493938717834257, 1.2519364065950405],
);
const MIN_EV = -12.47393;
const MAX_EV = 4.026069;
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

function sigmoid(x: number): number {
  const x2 = x * x;
  const x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}

function agx(c: Vec3): Vec3 {
  const encoded = inset(toRec2020(c)).map((x) =>
    sigmoid(clamp01((Math.log2(Math.max(x, 1e-10)) - MIN_EV) / (MAX_EV - MIN_EV))),
  ) as Vec3;
  const linear = outset(encoded).map((x) => Math.max(0, x) ** 2.2) as Vec3;
  return fromRec2020(linear).map(clamp01) as Vec3;
}

/** Linear colour that AgX maps onto `target` (linear), found by damped multiplicative steps. */
function inverseAgX(target: Vec3): Vec3 {
  let guess: Vec3 = [...target];
  for (let i = 0; i < 200; i++) {
    const out = agx(guess);
    guess = guess.map((g, k) => g * Math.sqrt(target[k]! / Math.max(out[k]!, 1e-9))) as Vec3;
  }
  return guess;
}

const bg = new Color(CANVAS_BG);
/** Pre-compensated so the effect chain's AgX lands on `CANVAS_BG` instead of darkening it to about #03052a. */
const compensated = new Color().setRGB(...inverseAgX([bg.r, bg.g, bg.b]), LinearSRGBColorSpace);

/**
 * The clear colour (and the glow card's edge) for the current pipeline. With post-processing
 * the whole frame, background included, goes through AgX last; without it the renderer
 * leaves the clear colour untouched.
 */
export function canvasBackground(post: boolean): Color {
  return post ? compensated : bg;
}
