'use client';
// Decides after hydration whether to load the 3D stage, so the server HTML and first client render match.
import { Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { flushSync } from 'react-dom';
import { hasWebGL2, prefersReducedMotion, shouldMountStage } from '@/lib/webgl';
import { emblemPath } from './emblemPath';
import { SceneBoundary } from './SceneBoundary';

const World = dynamic(() => import('./World'), { ssr: false });

/** The exported page can show the portrait before loading React or WebGL. */
export function StageGate() {
  const [intro, setIntro] = useState<'pending' | 'off' | 'waiting' | 'flying'>('pending');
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
    let showIntro = false;
    if (webgl2 && !motion.matches && !location.hash && window.scrollY === 0) {
      try {
        if (!sessionStorage.getItem('portfolio-intro')) {
          sessionStorage.setItem('portfolio-intro', '1');
          showIntro = true;
        }
      } catch {
        /* Storage blocked: keep the page available. */
      }
    }
    queueMicrotask(() => setIntro(showIntro ? 'waiting' : 'off'));
    motion.addEventListener('change', onMotion);
    // A busy renderer can defer media change events. Recheck the same
    // query on a slow timer so the static fallback is still reachable.
    let last = motion.matches;
    const watch = window.setInterval(() => {
      if (last === motion.matches) return;
      last = motion.matches;
      if (last) flushSync(() => setMount(false));
      else update();
    }, 500);
    return () => {
      clearInterval(watch);
      document.removeEventListener('webglcontextlost', lost, true);
      motion.removeEventListener('change', onMotion);
    };
  }, []);

  useEffect(() => {
    if (intro === 'off' || intro === 'pending') return;
    const skip = () => setIntro('off');
    const timer = window.setTimeout(skip, intro === 'waiting' ? 3600 : 1050);
    const events = ['pointerdown', 'keydown', 'wheel', 'scroll'];
    for (const event of events) window.addEventListener(event, skip, { passive: true });
    return () => {
      clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, skip);
    };
  }, [intro]);

  if (!mount && intro !== 'pending') return null;
  // The boundary sits outside the chunk load and the Canvas, so any 3D failure leaves the text page up.
  return (
    <SceneBoundary>
      {intro !== 'off' && (
        <div
          hidden={intro === 'pending'}
          suppressHydrationWarning
          className="eye-intro"
          data-intro={intro}
          aria-hidden="true"
        >
          <div className="eye-portrait" />
          <div className="eye-signal" />
          <svg viewBox="0 0 222 150" focusable="false">
            <path d={emblemPath} />
            <g className="eye-wing">
              <path d="M74 38 Q39 27 1 1 Q23 32 56 45 L19 34 Q38 55 64 56 L36 52 Q54 68 71 65Z" />
            </g>
            <g transform="translate(222 0) scale(-1 1)">
              <g className="eye-wing">
                <path d="M74 38 Q39 27 1 1 Q23 32 56 45 L19 34 Q38 55 64 56 L36 52 Q54 68 71 65Z" />
              </g>
            </g>
          </svg>
        </div>
      )}
      {mount && (
        <Suspense fallback={null}>
          <World ready={() => setIntro((current) => (current === 'waiting' ? 'flying' : current))} />
        </Suspense>
      )}
    </SceneBoundary>
  );
}
