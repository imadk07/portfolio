// The Stack zoom in the 3D: while the Stack controls name a zoomed group (`data-zoom`), the constellation holds still,
// the camera holds a close-up of that orbit (world/camera/focus.ts), the other orbits dim and its logos lift.
import { MathUtils, Quaternion, Vector3, type Group, type PerspectiveCamera } from 'three';
import { holdShot, releaseShot } from '../../camera/focus';
import { STACK_ZOOM } from '../../stackZoom';
import type { ToolsState } from './setup';

const { shot: SHOT, ease, settled } = STACK_ZOOM;

export function createZoom() {
  return {
    /** The zoomed orbit's index in `groups`, or -1. */
    orbit: -1,
    /** 1 while the constellation is held still; eases to 0 as it is handed back to the camera after a zoom. */
    hold: 0,
    /** How far the other orbits are dimmed, 0 to 1. */
    amount: 0,
    /** Where the constellation is held, and the viewport shape it was held for. */
    position: new Vector3(),
    quaternion: new Quaternion(),
    scale: 1,
    aspect: 0,
    /** Set for the frame after a resize let go of a zoom: take the close-up again, with a cut. */
    refit: false,
  };
}

let motion: MediaQueryList | null = null;
function reducedMotion(): boolean {
  motion ??= window.matchMedia('(prefers-reduced-motion: reduce)');
  return motion.matches;
}

const centre = new Vector3();
const right = new Vector3();
const back = new Vector3();
const shot = { position: [0, 0, 0] as [number, number, number], target: [0, 0, 0] as [number, number, number], fov: 0 };

/** The close-up of orbit `i`: face on, its framed width filling the set share of the viewport, at the set place. */
function closeUp(state: ToolsState, i: number, root: Group, camera: PerspectiveCamera) {
  const { orbit, path } = state.groups[i]!;
  centre
    .copy(orbit.position)
    .setY(orbit.position.y - SHOT.drop)
    .applyMatrix4(root.matrixWorld);
  right.set(1, 0, 0).applyQuaternion(root.quaternion);
  back.set(0, 0, 1).applyQuaternion(root.quaternion);
  const tan = Math.tan(MathUtils.degToRad(camera.fov / 2));
  const span = Math.max(path[0] * SHOT.span.radii, SHOT.span.least) * root.scale.x;
  const distance = Math.max(span / (SHOT.width * 2 * tan * camera.aspect), span / (SHOT.height * 2 * tan));
  // Slide the camera sideways (not turning it) so the orbit's centre lands at SHOT.screenX, level with the middle.
  centre.addScaledVector(right, -SHOT.screenX * distance * tan * camera.aspect);
  centre.toArray(shot.target);
  centre.addScaledVector(back, distance).toArray(shot.position);
  shot.fov = camera.fov;
  return shot;
}

/** Drops any zoom at once, for frames where the constellation is away. */
export function dropZoom(state: ToolsState): void {
  const { zoom, groups } = state;
  if (zoom.orbit < 0 && zoom.hold === 0 && zoom.amount === 0) return;
  if (zoom.orbit >= 0) releaseShot(true);
  zoom.orbit = -1;
  zoom.hold = zoom.amount = 0;
  for (const g of groups) {
    g.focus = 0;
    g.dim.value = 1;
  }
}

/**
 * Runs after the constellation is placed in front of the camera for this frame: follows the zoom the Stack controls
 * ask for (`allowed` is false while the constellation is not fully in, and on phones, which show one orbit at a time
 * already), holds the constellation still while zoomed and eases the dim and lift. A keyboard zoom (`data-zoom-cut`)
 * or reduced motion cuts instead of easing.
 */
export function zoomRoot(
  state: ToolsState,
  root: Group,
  camera: PerspectiveCamera,
  allowed: boolean,
  delta: number,
): void {
  const { zoom, panel, groups } = state;
  const asked = allowed && panel.dataset.zoom ? Number(panel.dataset.zoom) : -1;
  const orbit = asked < 0 ? -1 : groups.findIndex((g) => g.group === asked);
  // The camera is back on the scroll since the resize below, so the constellation follows it again.
  const refit = zoom.refit;
  zoom.refit = false;
  if (refit) zoom.hold = 0;
  if (zoom.hold > 0) {
    root.position.lerp(zoom.position, zoom.hold);
    root.quaternion.slerp(zoom.quaternion, zoom.hold);
    root.scale.setScalar(MathUtils.lerp(root.scale.x, zoom.scale, zoom.hold));
    root.updateWorldMatrix(true, false);
  }
  // A resize while zoomed: the held place and the close-up belong to the old viewport. Hand the camera back at once
  // and take the close-up again next frame, from the new layout.
  if (zoom.orbit >= 0 && camera.aspect !== zoom.aspect) {
    releaseShot(true);
    zoom.orbit = -1;
    zoom.refit = true;
    return;
  }
  let cut = false;
  if (orbit !== zoom.orbit) {
    // Hold the constellation where it is now, so the camera can move without it following.
    zoom.position.copy(root.position);
    zoom.quaternion.copy(root.quaternion);
    zoom.scale = root.scale.x;
    zoom.aspect = camera.aspect;
    zoom.hold = 1;
    zoom.orbit = orbit;
    cut = refit || panel.dataset.zoomCut === 'true' || reducedMotion();
    if (orbit >= 0) holdShot(closeUp(state, orbit, root, camera), cut);
    else releaseShot(cut);
  }
  const damp = (from: number, to: number) => (cut ? to : MathUtils.damp(from, to, ease, delta));
  if (orbit < 0) {
    const hold = damp(zoom.hold, 0);
    zoom.hold = hold < settled ? 0 : hold;
  }
  zoom.amount = damp(zoom.amount, orbit < 0 ? 0 : 1);
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i]!;
    g.focus = damp(g.focus, i === orbit ? 1 : 0);
    g.dim.value = 1 - (1 - STACK_ZOOM.dim) * zoom.amount * (1 - g.focus);
  }
}
