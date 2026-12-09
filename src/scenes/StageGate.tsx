import { lazy, Suspense, useEffect, useState } from 'react';
import { hasWebGL2, prefersReducedMotion, shouldMountStage } from '../fallback/webgl';
import { SceneBoundary } from './SceneBoundary';

const Stage = lazy(() => import('./Stage'));

/** Renders nothing on the server and on the first client render, so hydration matches. */
export function StageGate() {
  const [mount, setMount] = useState(false);

  useEffect(() => {
    // Deciding after hydration is the point: the server and first client render both return null.
    // oxlint-disable-next-line react/set-state-in-effect
    setMount(shouldMountStage({ webgl2: hasWebGL2(), reducedMotion: prefersReducedMotion() }));
  }, []);

  if (!mount) return null;
  // The boundary sits outside the chunk load and the Canvas, so any 3D failure leaves the text page up.
  return (
    <SceneBoundary>
      <Suspense fallback={null}>
        <Stage />
      </Suspense>
    </SceneBoundary>
  );
}
