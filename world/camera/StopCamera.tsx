import { bend, elevation, run, descent } from '../stops/loss/path';
// The scroll camera: holds at each stop and flies the travel paths between them, damped, with a slow hold drift
// and, on desktop, a few degrees of pointer parallax about the target. Replaces the fixed starting camera.
import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import { driftOffset } from '../lighting';
import { pointerState } from '../pointerState';
import { PHONE_WIDTH } from '../quality';
import { STOPS } from '../stations';
import { cameraAt } from './travel';
import { scrollState } from './scrollState';

/** Damping rate for position, target, field of view and parallax (higher settles faster). */
const LAMBDA = 4;
/** Hold drift: how far the camera wanders (metres) and how long one loop takes (seconds). */
const DRIFT = { metres: 0.15, seconds: 12 } as const;
/** Largest pointer parallax, in radians (4 degrees), at the viewport edge. */
const PARALLAX = MathUtils.degToRad(4);
/** Smallest field of view change (degrees) worth a new projection matrix. */
const FOV_STEP = 1e-3;
const UP = new Vector3(0, 1, 0);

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

// Inspect the network from the reveal angle. Centre the other subjects in the reading space.
function inspectionAt(index: number, phone: boolean) {
  if (index === 0 && !phone) {
    // The approved Blender three-quarter shot, in the Input stop's Y-up coordinates.
    return { position: [5.6, 11.4, 19.6] as const, target: [0, 2.4, 9.9] as const, fov: 46 };
  }
  if (index === 0) {
    return { position: [2, 13, 19] as const, target: [0, 1.9, 10] as const, fov: 65 };
  }
  const stop = STOPS[index]!;
  const shot = phone ? stop.camera.phone : stop.camera.desktop;
  return {
    ...shot,
    target: stop.position,
    fov: phone ? shot.fov + 10 : shot.fov * 0.86,
  };
}

export function StopCamera({ selected }: { selected: number | null }) {
  const phone = useThree((s) => s.size.width < PHONE_WIDTH);
  const rigRef = useRef<ReturnType<typeof createRig>>(null);

  const contact = useMemo(() => document.getElementById('contact'), []);
  const projects = useMemo(() => Array.from(document.querySelectorAll<HTMLElement>('#projects article')), []);
  const inspection = useMemo(() => (selected === null ? null : inspectionAt(selected, phone)), [selected, phone]);
  useFrame(({ camera, clock, size }, delta) => {
    const goal = inspection ?? cameraAt(scrollState.station, scrollState.travel, phone);
    const { station, travel } = scrollState;
    const weight =
      station === 1
        ? MathUtils.smoothstep(travel, 0.55, 1)
        : station === 2
          ? 1 - MathUtils.smoothstep(travel, 0, 0.55)
          : 0;
    descent.count = projects.length;
    if (weight > 0 && projects.length > 1) {
      const first = projects[0]!.getBoundingClientRect();
      const last = projects[projects.length - 1]!.getBoundingClientRect();
      const start = first.top + first.height / 2;
      const end = last.top + last.height / 2;
      const t = MathUtils.clamp((innerHeight / 2 - start) / Math.max(1, end - start), 0, 1);
      descent.progress = MathUtils.damp(descent.progress, t, 6, delta);
    } else descent.progress = station > 2 ? 1 : 0;
    const x = run * (descent.progress - 0.5);
    const follow = inspection ? 0 : weight;
    const dx = (x + 4) * follow,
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
    const damp = (from: number, to: number): number => MathUtils.damp(from, to, LAMBDA, delta);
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
    const arrival = station === 4 ? 1 : station === 3 ? MathUtils.smoothstep(travel, 0.56, 1) : 0;
    // Fit the fixed-width branches even on narrow tablets.
    const fit = (2 * Math.atan((phone ? 1.03 : 3.32) / ((6.12 * size.width) / size.height)) * 180) / Math.PI;
    rig.fov = damp(rig.fov, MathUtils.lerp(goal.fov, Math.max(goal.fov, fit), arrival));

    // Parallax: a mouse inside the window on a wide screen turns the camera a little about its target.
    const parallax = !phone && pointerState.inside && pointerState.type === 'mouse';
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
          driftOffset(t, DRIFT.seconds, DRIFT.metres),
          driftOffset(t, DRIFT.seconds, DRIFT.metres, Math.PI / 2),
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
    if (rig.framing > 0.0001) {
      const top = phone && !inspection ? Math.min(0, contact?.getBoundingClientRect().top ?? 0) : 0;
      const x = phone || inspection ? 0 : -0.18 * size.width;
      const y = phone ? (inspection ? 0.07 : 0.245) * size.height - top : 0;
      cam.setViewOffset(size.width, size.height, x * rig.framing, y * rig.framing, size.width, size.height);
    } else if (cam.view?.enabled) cam.clearViewOffset();
  });
  return null;
}
