/**
 * A3: the loss surface. Two Gaussian wells of different depth, a ridge between
 * them, a weak bowl and a quartic wall that keeps the surface bounded and
 * makes oversized learning rates blow up near the edge.
 */

type Well = { cx: number; cy: number; depth: number; width: number };

const WELLS: readonly Well[] = [
  { cx: -1.2, cy: 0.3, depth: 0.8, width: 0.7 }, // shallow
  { cx: 1.2, cy: -0.3, depth: 1.4, width: 0.6 }, // deep
];
const BOWL = 0.02;
const WALL = 0.08;

/** Half-width of the drawn surface. A ball outside this square has left it. */
export const SURFACE_EXTENT = 4;

export type Point = { x: number; y: number };

/** The two local minima, found by Newton's method and rounded to 5 decimals. */
export const SHALLOW_MINIMUM: Point & { value: number } = { x: -0.97753, y: 0.28651, value: -0.66732 };
export const DEEP_MINIMUM: Point & { value: number } = { x: 1.07962, y: -0.2939, value: -1.24049 };

export function loss(x: number, y: number): number {
  let v = BOWL * (x * x + y * y) + WALL * (x ** 4 + y ** 4);
  for (const w of WELLS) {
    const d2 = (x - w.cx) ** 2 + (y - w.cy) ** 2;
    v -= w.depth * Math.exp(-d2 / (2 * w.width ** 2));
  }
  return v;
}

/** Analytic gradient [df/dx, df/dy]. */
export function gradient(x: number, y: number): [number, number] {
  let gx = 2 * BOWL * x + 4 * WALL * x ** 3;
  let gy = 2 * BOWL * y + 4 * WALL * y ** 3;
  for (const w of WELLS) {
    const d2 = (x - w.cx) ** 2 + (y - w.cy) ** 2;
    const e = (w.depth * Math.exp(-d2 / (2 * w.width ** 2))) / w.width ** 2;
    gx += e * (x - w.cx);
    gy += e * (y - w.cy);
  }
  return [gx, gy];
}
