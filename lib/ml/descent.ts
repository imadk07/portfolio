/** A3: plain gradient descent with optional momentum, one step per call. */

import { SURFACE_EXTENT } from './lossSurface';

export type DescentState = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  steps: number;
  diverged: boolean;
};

export type DescentOptions = {
  learningRate: number;
  /** 0 (default) is plain gradient descent. */
  momentum?: number;
  /** The ball counts as diverged outside [-bound, bound] on either axis. */
  bound?: number;
};

export type Gradient = (x: number, y: number) => [number, number];

export function createDescent(x: number, y: number): DescentState {
  return { x, y, vx: 0, vy: 0, steps: 0, diverged: false };
}

/** One step. Returns a new state; a diverged state is returned unchanged. */
export function step(state: DescentState, grad: Gradient, options: DescentOptions): DescentState {
  if (state.diverged) return state;
  const { learningRate, momentum = 0, bound = SURFACE_EXTENT } = options;
  const [gx, gy] = grad(state.x, state.y);
  const vx = momentum * state.vx - learningRate * gx;
  const vy = momentum * state.vy - learningRate * gy;
  const x = state.x + vx;
  const y = state.y + vy;
  const diverged =
    !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > bound || Math.abs(y) > bound;
  return { x, y, vx, vy, steps: state.steps + 1, diverged };
}
