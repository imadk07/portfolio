// React hooks that read the current quality level from the quality store.
import { useFrame } from '@react-three/fiber';
import { pastHero } from './camera/scrollState';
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

// True after leaving the Hero: the studio lighting stops drifting and bakes once.
// Tone mapping does not follow this; it is fixed by the quality level.
export function useJourneyLighting() {
  const [active, setActive] = useState(pastHero);
  useFrame(() => {
    const next = pastHero();
    if (next !== active) setActive(next);
  });
  return active;
}
