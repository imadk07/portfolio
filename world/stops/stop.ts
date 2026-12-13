// Looks a stop up by id, so each placeholder can sit at its position from stations.ts.
import { STOPS, type StopId } from '../stations';

export function stopPosition(id: StopId): [number, number, number] {
  const stop = STOPS.find((s) => s.id === id);
  if (!stop) throw new Error(`No stop with id "${id}"`);
  return [...stop.position];
}
