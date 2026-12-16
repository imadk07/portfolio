// A shot the scroll camera holds instead of its scroll-driven one (a close-up such as the Stack zoom), read per frame.
import type { Keyframe } from '../stations';

type Shot = { position: [number, number, number]; target: [number, number, number]; fov: number };

const held: Shot = { position: [0, 0, 0], target: [0, 0, 0], fov: 0 };

/** The held shot (null while the camera follows the scroll), and whether the next change cuts instead of flying. */
export const focus: { shot: Keyframe | null; cut: boolean } = { shot: null, cut: false };

/** Holds `shot` (copied) until `releaseShot`. With `cut` the camera snaps to it; otherwise it flies there, damped. */
export function holdShot(shot: Keyframe, cut = false): void {
  held.position = [...shot.position];
  held.target = [...shot.target];
  held.fov = shot.fov;
  focus.shot = held;
  focus.cut = cut;
}

/** Hands the camera back to the scroll. With `cut` it snaps back; otherwise it flies back, damped. */
export function releaseShot(cut = false): void {
  if (!focus.shot) return;
  focus.shot = null;
  focus.cut = cut;
}

/** True once after a cut was asked for: the camera calls this each frame and snaps when it is true. */
export function takeCut(): boolean {
  const cut = focus.cut;
  focus.cut = false;
  return cut;
}
