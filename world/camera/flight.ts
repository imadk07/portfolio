// The camera's flight between stops: a curved path per travel, and the camera goal for a scroll position.
import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';
import { STOPS, TRAVELS, keyframe, type Keyframe, type Travel, type Vec3 } from '../stations';

import { routes } from '../signal';

type Paths = { position: CatmullRomCurve3; target: CatmullRomCurve3 };

const curve = (points: readonly Vec3[]): CatmullRomCurve3 =>
  new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    false,
    'centripetal',
  );

export function travelPath(t: Travel, from: Keyframe, to: Keyframe): Paths {
  return {
    position: curve([from.position, ...t.via, to.position]),
    target: curve([from.target, ...t.targetVia, to.target]),
  };
}

/** Paths per breakpoint, built the first time that breakpoint is used. */
const cache: { desktop?: Paths[]; phone?: Paths[] } = {};
function pathsFor(phone: boolean): Paths[] {
  const kind = phone ? 'phone' : 'desktop';
  return (cache[kind] ??= TRAVELS.map((t, i) =>
    travelPath(
      phone && t.phoneVia ? { ...t, via: t.phoneVia } : t,
      keyframe(STOPS[i]!, phone),
      keyframe(STOPS[i + 1]!, phone),
    ),
  ));
}

const point = new Vector3();
const position: [number, number, number] = [0, 0, 0];
const target: [number, number, number] = [0, 0, 0];
const goal = { position, target, fov: 0 };

const connection = routes()[1]!;
const anchor = new Vector3();

// Fly just above the strand. As it dives below the first contour, ease the
// dolly to a stop while the gaze continues to follow the pulse to the ball.
function followConnection(travel: number, u: number, phone: boolean, from: Keyframe) {
  const to = keyframe(STOPS[2]!, phone);
  const approach = MathUtils.smoothstep(travel, 0, 0.4);
  const settle = MathUtils.smoothstep(travel, 0.59, 0.97);
  const along = Math.max(0, u - 0.155);
  const brake = Math.max(0, along - 0.34);
  const distance = along - brake + 0.12 * (1 - Math.exp(-brake / 0.12));
  connection.getPointAt(distance, point);
  point.y += 0.46;
  point.z += 0.5;
  point
    .lerp(anchor.fromArray(from.position), 1 - approach)
    .lerp(anchor.fromArray(to.position), settle)
    .toArray(position);

  connection.getPointAt(u, point);
  point.y += 0.13 * approach;
  point.lerp(anchor.fromArray(to.target), MathUtils.smoothstep(travel, 0.72, 1)).toArray(target);
  goal.fov = MathUtils.lerp(from.fov, to.fov, u) + (phone ? 1 : 4) * approach * (1 - settle);
}

/** The camera goal at a scroll position. The returned object is reused on every call, so copy what you keep. */
export function cameraAt(station: number, travel: number, phone: boolean): Keyframe {
  const from = keyframe(STOPS[station]!, phone);
  const paths = pathsFor(phone)[station];
  if (travel <= 0 || !paths) return from;
  // Eased, so the camera leaves and reaches each stop gently and moves most while the empty spacer fills the screen.
  const u = MathUtils.smoothstep(travel, 0, 1);
  if (station === 1) {
    followConnection(travel, u, phone, from);
    return goal;
  }
  // Pair the first flight's gaze with each waypoint to keep the lens aligned
  // with the openings between the layers. Other flights use arc-length sampling.
  if (station === 0) {
    paths.position.getPoint(u, point).toArray(position);
    paths.target.getPoint(u, point).toArray(target);
  } else {
    paths.position.getPointAt(u, point).toArray(position);
    paths.target.getPointAt(u, point).toArray(target);
  }
  goal.fov = MathUtils.lerp(from.fov, keyframe(STOPS[station + 1]!, phone).fov, u);
  return goal;
}
