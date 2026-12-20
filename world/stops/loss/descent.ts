// How far the reader is through the project cards, as the ball's progress down the loss landscape. Measured from the
// DOM on layout changes by `DescentTracker` (mounted by World), read by the camera, the landscape and the connections.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { scrollState } from '../../camera/scrollState';
import { THRESHOLDS } from '../../thresholds';

/** Where the ball is: `progress` 0 at the first project card to 1 at the last, over `count` cards. */
export const descent = { progress: 0, count: 1 };

/** Damping rate for the ball following the reading position (higher settles faster). */
const FOLLOW_LAMBDA = 6;

/** How much the camera follows the descent at a scroll position: 0 away from Projects, 1 while holding there. */
export function descentWeight(station: number, travel: number): number {
  if (station === 1) return MathUtils.smoothstep(travel, THRESHOLDS.loss.followFrom, 1);
  if (station === 2) return 1 - MathUtils.smoothstep(travel, 0, THRESHOLDS.loss.followUntil);
  return 0;
}

/** Updates `descent` every frame from where the project cards sit in the viewport. Renders nothing. */
export function DescentTracker(): null {
  const projects = useMemo(() => Array.from(document.querySelectorAll<HTMLElement>('#projects article')), []);
  const bounds = useRef({ start: 0, length: 1, dirty: true });
  useEffect(() => {
    const mark = () => {
      bounds.current.dirty = true;
    };
    const observer = new ResizeObserver(mark);
    for (const project of projects) observer.observe(project);
    ScrollTrigger.addEventListener('refresh', mark);
    return () => {
      observer.disconnect();
      ScrollTrigger.removeEventListener('refresh', mark);
    };
  }, [projects]);
  useFrame((_, delta) => {
    const { station, travel } = scrollState;
    descent.count = projects.length;
    if (descentWeight(station, travel) > 0 && projects.length > 1) {
      // 0 when the first card's centre is at the viewport centre, 1 when the last card's is.
      const range = bounds.current;
      if (range.dirty) {
        const first = projects[0]!.getBoundingClientRect();
        const last = projects[projects.length - 1]!.getBoundingClientRect();
        range.start = scrollY + first.top + first.height / 2;
        range.length = Math.max(1, scrollY + last.top + last.height / 2 - range.start);
        range.dirty = false;
      }
      const t = MathUtils.clamp((scrollY + innerHeight / 2 - range.start) / range.length, 0, 1);
      descent.progress = MathUtils.damp(descent.progress, t, FOLLOW_LAMBDA, delta);
    } else descent.progress = station > 2 ? 1 : 0;
  });
  return null;
}
