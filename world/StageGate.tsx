'use client';
// Decides after hydration whether to load the 3D stage, so the server HTML and first client render match.
import { Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { hasWebGL2, prefersReducedMotion, shouldMountStage } from '@/lib/webgl';
import { SceneBoundary } from './SceneBoundary';

const World = dynamic(() => import('./World'), { ssr: false });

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
        <World />
      </Suspense>
    </SceneBoundary>
  );
}
