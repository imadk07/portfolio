// The loss landscape's shape in the loss stop's local coordinates (metres; the ball rolls along x): the path bends
// across the surface and drops along it. Shared by the mesh, the rolling ball, the camera and the landscape shader.

/** Length of the ball's path along x, centred on the stop: it runs from x = -run / 2 to x = run / 2. */
export const run = 8;
/** The rolling ball's radius. */
export const radius = 0.32;
/** The radius of the ring the landscape shader draws round each project's checkpoint (world/stops/loss/rings.ts). */
export const ringRadius = 0.49;
/** The path's sideways bend: z = amplitude * sin(x * frequency). */
const BEND = { amplitude: 0.88, frequency: 0.95 } as const;

export function bend(x: number) {
  return BEND.amplitude * Math.sin(x * BEND.frequency);
}
export function elevation(x: number) {
  return -0.29 * x - 0.13 * Math.sin(1.5 * x);
}
export function surface(x: number, z: number) {
  const dz = z - bend(x);
  return (
    elevation(x) +
    (dz > 0 ? 0.34 : 1) *
      (1 - Math.exp(-dz * dz * 0.29)) *
      (1.42 + 0.62 * Math.cos(x * 1.35 + z * 0.55) + 0.45 * Math.sin(z * 1.8))
  );
}

/** A number as a GLSL float literal, which needs a decimal point. */
const glslFloat = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));

/** The same path for a shader: the constants `RUN` and `RING` and the function `bend(x)`. Put it before `main`. */
export const PATH_GLSL = `
 const float RUN=${glslFloat(run)};
 const float RING=${glslFloat(ringRadius)};
 float bend(float x){return ${glslFloat(BEND.amplitude)}*sin(x*${glslFloat(BEND.frequency)});}
`;
