// Where each project's checkpoint ring sits on the loss landscape (the shader's waypoints, world/stops/loss/shader.ts),
// and the camera's close-up of one, framed beside an open case study panel.
import { MathUtils, Vector3 } from 'three';
import type { Keyframe } from '../../stations';
import { PROJECT_PANEL } from '../../projectPanelSettings';
import { stopPosition } from '../stop';
import { bend, elevation, run } from './path';

const home = stopPosition('loss');
const UP = new Vector3(0, 1, 0);
const ring = new Vector3();
const offset = new Vector3();
const right = new Vector3();

/** Ring `index` of `count`, in world coordinates: the shader marks the path at index / (count - 1) of its run. */
export function ringPosition(index: number, count: number, out: Vector3): Vector3 {
  const x = run * ((count > 1 ? index / (count - 1) : 0) - 0.5);
  return out.set(home[0] + x, home[1] + elevation(x), home[2] + bend(x));
}

/** The close-up of ring `index` of `count`, the ring's centre at normalised screen x `screenX` (-1 left to 1 right). */
export function ringShot(index: number, count: number, aspect: number, screenX: number): Keyframe {
  const { fov } = PROJECT_PANEL.shot;
  ringPosition(index, count, ring);
  offset.set(...PROJECT_PANEL.shot.offset);
  const position = ring.clone().add(offset);
  // Aim beside the ring, along the camera's right, so the ring lands at screenX rather than in the middle.
  right.crossVectors(UP, offset).normalize();
  const side = -screenX * Math.tan(MathUtils.degToRad(fov / 2)) * aspect * offset.length();
  const target = ring.addScaledVector(right, side);
  return { position: position.toArray(), target: target.toArray(), fov };
}
