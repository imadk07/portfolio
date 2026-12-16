// The signal's route through the journey: four curves along the data stream, joined by the loss descent, and where
// along them the signal front is for a scroll position.
import { CatmullRomCurve3, Vector3, MathUtils } from 'three';
import { STOPS, STREAM } from './stations';
import { bend, elevation, run } from './stops/loss/path';

// Parameter 2..3 is the existing ball and illuminated descent trail.
export function signalAt(station: number, travel: number, descent: number) {
  const eased = MathUtils.smoothstep(travel, 0, 1);
  if (station === 2) return 2 + descent + (1 - descent) * eased + eased;
  if (station === 1) return 1 + eased * (1 + descent);
  // The input shader carries the pulse up to the first shared neuron.
  if (station === 0) return MathUtils.smoothstep(travel, 0.55, 1);
  return station === 3 ? 4 + eased : 5;
}

export function routes() {
  const points = STREAM.map((p) => new Vector3(...p));
  const loss = new Vector3(...STOPS[2]!.position);
  const edge = (x: number) => loss.clone().add(new Vector3(x, elevation(x) + 0.035, bend(x)));
  return [
    new CatmullRomCurve3(points.slice(0, 4)),
    new CatmullRomCurve3([...points.slice(3, 7), edge(-run / 2)]),
    new CatmullRomCurve3([edge(run / 2), ...points.slice(7, 10)]),
    new CatmullRomCurve3(points.slice(9)),
  ];
}
