// How far the Stack constellation has flown into the reading space, from the scroll alone (no three, so the Stack
// section can ask too).
import { scrollState } from '../../camera/scrollState';
import { THRESHOLDS, type Window } from '../../thresholds';

const T = THRESHOLDS.tools;

/** The same curve as three's MathUtils.smoothstep. */
function smoothstep(x: number, [from, to]: Window): number {
  if (x <= from) return 0;
  if (x >= to) return 1;
  const t = (x - from) / (to - from);
  return t * t * (3 - 2 * t);
}

/** 0 at the stop, 1 once the constellation sits in the reading space beside the Stack text. */
export function toolsBlend(): number {
  const { station, travel } = scrollState;
  if (station === 2) return smoothstep(travel, T.arrive);
  if (station === 3) return 1 - smoothstep(travel, T.leave);
  return 0;
}

/** True while a Stack zoom may hold: the constellation is (all but) fully in. */
export function zoomHolds(): boolean {
  return toolsBlend() > T.zoomHoldsAbove;
}
