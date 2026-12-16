// How far the reader is through the project cards, as the ball's progress down the loss landscape. Measured from the
// DOM once per frame by `DescentTracker` (mounted by World), read by the camera, the landscape and the connections.
import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { scrollState } from '../../camera/scrollState';

/** Where the ball is: `progress` 0 at the first project card to 1 at the last, over `count` cards. */
export const descent = { progress: 0, count: 1 };

/** Damping rate for the ball following the reading position (higher settles faster). */
const FOLLOW_LAMBDA = 6;
/** The camera starts following the descent this far into the travel to Projects, and stops this far into the next. */
const FOLLOW = { from: 0.55, until: 0.55 } as const;

/** How much the camera follows the descent at a scroll position: 0 away from Projects, 1 while holding there. */
export function descentWeight(station: number, travel: number): number {
  if (station === 1) return MathUtils.smoothstep(travel, FOLLOW.from, 1);
  if (station === 2) return 1 - MathUtils.smoothstep(travel, 0, FOLLOW.until);
  return 0;
}

/** Updates `descent` every frame from where the project cards sit in the viewport. Renders nothing. */
export function DescentTracker(): null {
  const projects = useMemo(() => Array.from(document.querySelectorAll<HTMLElement>('#projects article')), []);
  useFrame((_, delta) => {
    const { station, travel } = scrollState;
    descent.count = projects.length;
    if (descentWeight(station, travel) > 0 && projects.length > 1) {
      // 0 when the first card's centre is at the viewport centre, 1 when the last card's is.
      const first = projects[0]!.getBoundingClientRect();
      const last = projects[projects.length - 1]!.getBoundingClientRect();
      const start = first.top + first.height / 2;
      const end = last.top + last.height / 2;
      const t = MathUtils.clamp((innerHeight / 2 - start) / Math.max(1, end - start), 0, 1);
      descent.progress = MathUtils.damp(descent.progress, t, FOLLOW_LAMBDA, delta);
    } else descent.progress = station > 2 ? 1 : 0;
  });
  return null;
}
