// The scroll camera: holds at each stop and flies the travel paths between them, damped, with a slow hold drift
// and, on desktop, a few degrees of pointer parallax about the target. Replaces the fixed starting camera.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import { driftOffset } from '../lighting';
import { pointerState } from '../pointerState';
import { usePhoneLayout } from '../layout';
import { STOPS } from '../stations';
import { cameraAt } from './flight';
import { scrollState } from './scrollState';
import { bend, elevation, run } from '../stops/loss/path';
import { descent, descentWeight } from '../stops/loss/descent';
import { BRANCH_FIT } from '../stops/output/branches';
import { THRESHOLDS } from '../thresholds';

/** Damping rate for position, target, field of view and parallax (higher settles faster). */
const LAMBDA = 4;
/** Hold drift: how far the camera wanders (metres) and how long one loop takes (seconds). */
const DRIFT = { metres: 0.15, seconds: 12 } as const;
/** Largest pointer parallax, in radians (4 degrees), at the viewport edge. */
const PARALLAX = MathUtils.degToRad(4);
/** Smallest field of view change (degrees) worth a new projection matrix. */
const FOV_STEP = 1e-3;
const { cameraArrives } = THRESHOLDS.output;
const UP = new Vector3(0, 1, 0);
/** Where the ball's path starts in the loss stop's coordinates: the camera keyframe frames the ball there. */
const PATH_START = -run / 2;
/**
 * Off-axis framing at the Output stop, as a share of the viewport: on desktop the shot moves left so the piece clears
 * the text column; on phones it moves down below the reading column, less while inspecting.
 */
const OUTPUT_VIEW_OFFSET = { desktopX: -0.18, phoneY: 0.245, phoneInspectY: 0.07 } as const;
/** Smallest framing (0 to 1) still worth an off-axis view; below it the view offset is cleared. */
const FRAMING_EPSILON = 0.0001;

/** The damped camera state kept between frames, plus scratch vectors. */
function createRig() {
  return {
    framing: 0,
    position: new Vector3(),
    target: new Vector3(),
    fov: 0,
    yaw: 0,
    pitch: 0,
    offset: new Vector3(),
    axis: new Vector3(),
  };
}

export function StopCamera({ selected }: { selected: number | null }) {
  const phone = usePhoneLayout();
  const rigRef = useRef<ReturnType<typeof createRig>>(null);

  const contact = useMemo(() => document.getElementById('contact'), []);
  // While inspecting a stop the camera holds that stop's inspection shot (world/stations.ts).
  const inspection = useMemo(() => {
    if (selected === null) return null;
    const { inspect } = STOPS[selected]!;
    return phone ? inspect.phone : inspect.desktop;
  }, [selected, phone]);
  useFrame(({ camera, clock, size }, delta) => {
    // A backgrounded tab can resume with seconds of elapsed time.
    delta = Math.min(delta, 0.08);
    const goal = inspection ?? cameraAt(scrollState.station, scrollState.travel, phone);
    const { station, travel } = scrollState;
    // At Projects the camera follows the ball down the loss landscape (world/stops/loss/descent.ts).
    const x = run * (descent.progress - 0.5);
    const follow = inspection ? 0 : descentWeight(station, travel);
    const dx = (x - PATH_START) * follow,
      dy = elevation(x) * follow,
      dz = bend(x) * follow;
    let rig = rigRef.current;
    if (!rig) {
      // Start exactly on the goal, so the first frame shows the stop rather than flying in from the origin.
      rig = rigRef.current = createRig();
      rig.position.set(goal.position[0] + dx, goal.position[1] + dy, goal.position[2] + dz);
      rig.target.set(goal.target[0] + dx, goal.target[1] + dy, goal.target[2] + dz);
      rig.fov = goal.fov;
      rig.framing = station === 4 ? 1 : 0;
    }
    // Track the closer foreground strands without letting the gaze lag behind the turn.
    const lock = !inspection
      ? MathUtils.smoothstep(station + travel, 0.31, 0.47) * (1 - MathUtils.smoothstep(station + travel, 1.76, 2))
      : 0;
    const rate = station === 0 && !inspection ? 6.5 + 8 * lock : station === 1 ? LAMBDA + 10 * lock : LAMBDA;
    const damp = (from: number, to: number): number => MathUtils.damp(from, to, rate, delta);
    rig.position.set(
      damp(rig.position.x, goal.position[0] + dx),
      damp(rig.position.y, goal.position[1] + dy),
      damp(rig.position.z, goal.position[2] + dz),
    );
    rig.target.set(
      damp(rig.target.x, goal.target[0] + dx),
      damp(rig.target.y, goal.target[1] + dy),
      damp(rig.target.z, goal.target[2] + dz),
    );
    const arrival =
      station === 4 ? 1 : station === 3 ? MathUtils.smoothstep(travel, cameraArrives[0], cameraArrives[1]) : 0;
    // Fit the fixed-width branches even on narrow tablets: the vertical field of view that shows their full width.
    const halfWidth = phone ? BRANCH_FIT.halfWidth.phone : BRANCH_FIT.halfWidth.desktop;
    const fit = (2 * Math.atan(halfWidth / ((BRANCH_FIT.distance * size.width) / size.height)) * 180) / Math.PI;
    rig.fov = damp(rig.fov, MathUtils.lerp(goal.fov, Math.max(goal.fov, fit), arrival));

    // Parallax: a mouse inside the window on a wide screen turns the camera a little about its target.
    const parallax = lock < 0.1 && !phone && pointerState.inside && pointerState.type === 'mouse';
    rig.yaw = damp(rig.yaw, parallax ? pointerState.ndcX * PARALLAX : 0);
    rig.pitch = damp(rig.pitch, parallax ? pointerState.ndcY * PARALLAX : 0);
    const offset = rig.offset.subVectors(rig.position, rig.target).applyAxisAngle(UP, rig.yaw);
    const axis = rig.axis.crossVectors(offset, UP);
    if (axis.lengthSq() > 0) offset.applyAxisAngle(axis.normalize(), rig.pitch);

    const t = clock.elapsedTime;
    camera.position
      .copy(rig.target)
      .add(offset)
      .add(
        rig.axis.set(
          driftOffset(t, DRIFT.seconds, DRIFT.metres * (1 - lock)),
          driftOffset(t, DRIFT.seconds, DRIFT.metres * (1 - lock), Math.PI / 2),
          0,
        ),
      );
    camera.lookAt(rig.target);

    const cam = camera as PerspectiveCamera;
    if (Math.abs(cam.fov - rig.fov) > FOV_STEP) {
      cam.fov = rig.fov;
      cam.updateProjectionMatrix();
    }
    // Off-axis framing leaves the camera looking down the last connection.
    // On portrait screens scroll the shot away with the reading column.
    rig.framing = damp(rig.framing, arrival);
    if (rig.framing > FRAMING_EPSILON) {
      const top = phone && !inspection ? Math.min(0, contact?.getBoundingClientRect().top ?? 0) : 0;
      const x = phone || inspection ? 0 : OUTPUT_VIEW_OFFSET.desktopX * size.width;
      const shift = inspection ? OUTPUT_VIEW_OFFSET.phoneInspectY : OUTPUT_VIEW_OFFSET.phoneY;
      const y = phone ? shift * size.height - top : 0;
      cam.setViewOffset(size.width, size.height, x * rig.framing, y * rig.framing, size.width, size.height);
    } else if (cam.view?.enabled) cam.clearViewOffset();
  });
  return null;
}
