// React hooks that read the current quality level from the quality store.
import { useFrame } from '@react-three/fiber';
import { scrollState } from './camera/scrollState';
import { useState, useSyncExternalStore } from 'react';
import { quality, type QualityLevel } from './quality';

const subscribe = (onChange: () => void): (() => void) => quality.subscribe(onChange);
const read = (): QualityLevel => quality.level;

/**
 * For scene components that must swap structure on a level change (the effect
 * chain, the glass material). Per-frame values should read `quality.preset` in
 * `useFrame` instead.
 */
export function useQualityLevel(): QualityLevel {
  return useSyncExternalStore(subscribe, read, read);
}

// The return shot uses native MSAA and AgX. Leave adaptive pixel density
// independent so that skipping bloom never forces a lower resolution.
function closingShot() {
  return scrollState.station === 4 || (scrollState.station === 3 && scrollState.travel > 0.4);
}
export function useClosingShot() {
  const [closing, setClosing] = useState(closingShot);
  useFrame(() => {
    const next = closingShot();
    if (next !== closing) setClosing(next);
  });
  return closing;
}
