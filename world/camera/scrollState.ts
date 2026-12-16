// Where the page is scrolled, for the camera: a plain mutable object read inside `useFrame` (DESIGN 7.3).
// Never replaced and never React state: world/camera/travel.ts writes it through `writeScroll`.
import { THRESHOLDS } from '../thresholds';

/** The last stop index (camera order, 0 to 4). */
export const LAST_STATION = 4;

export const scrollState: { page: number; station: number; travel: number } = {
  /** 0 at the top of the page, 1 at the bottom. */
  page: 0,
  /** Index of the last stop whose anchor has passed the viewport top, 0 to 4. */
  station: 0,
  /** 0 to 1 inside the travel after `station`; 0 while holding at the stop. */
  travel: 0,
};

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function writeScroll(next: { page?: number; station?: number; travel?: number }): void {
  if (next.page !== undefined && Number.isFinite(next.page)) scrollState.page = clamp01(next.page);
  if (next.station !== undefined && Number.isInteger(next.station)) {
    scrollState.station = Math.min(LAST_STATION, Math.max(0, next.station));
  }
  if (next.travel !== undefined && Number.isFinite(next.travel)) {
    // The last stop has no travel after it.
    scrollState.travel = scrollState.station === LAST_STATION ? 0 : clamp01(next.travel);
  }
}

// The portrait is behind the camera after the first bank.
export function pastHero() {
  return scrollState.station > 0 || scrollState.travel > THRESHOLDS.input.ringHidesAfter;
}
