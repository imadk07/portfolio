'use client';
// Decides after hydration whether to load the 3D stage, so the server HTML and first client render match.
import { Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { flushSync } from 'react-dom';
import { hasWebGL2, prefersReducedMotion, shouldMountStage } from '@/lib/webgl';
import { SceneBoundary } from './SceneBoundary';

const World = dynamic(() => import('./World'), { ssr: false });

/** Renders nothing on the server and on the first client render, so hydration matches. */
export function StageGate() {
  const [mount, setMount] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const webgl2 = hasWebGL2();
    const update = () => setMount(shouldMountStage({ webgl2, reducedMotion: prefersReducedMotion() }));
    // Stop rendering in the preference event itself. Otherwise a queued
    // React update can sit behind expensive software WebGL frames.
    const onMotion = (event: MediaQueryListEvent) => {
      if (event.matches) flushSync(() => setMount(false));
      else update();
    };
    // Fall back to the static portrait if the browser evicts this GPU context.
    const lost = (event: Event) => {
      if (event.target instanceof HTMLCanvasElement && event.target.closest('[data-quality]')) setMount(false);
    };
    document.addEventListener('webglcontextlost', lost, true);
    update();
    motion.addEventListener('change', onMotion);
    return () => {
      document.removeEventListener('webglcontextlost', lost, true);
      motion.removeEventListener('change', onMotion);
    };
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
