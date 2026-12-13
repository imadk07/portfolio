'use client';
// The 3D stage: one fixed canvas behind the page, with the studio lighting, the hero core and the effects.
import { Suspense, lazy, useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { quality } from './quality';
import { QualityBridge } from './QualityBridge';
import { Studio } from './Studio';
import { Effects } from './Effects';
import { HeroCore } from './HeroCore';
import { Backdrop } from './Backdrop';
import { Placeholders } from './stops/Placeholders';
import { InitialCamera } from './camera/InitialCamera';
import { debugMode } from './debugMode';
import { STOPS } from './stations';

/** The debug view is dev-only: in a production build this is null and its chunk is not emitted. */
const DebugView = process.env.NODE_ENV === 'production' ? null : lazy(() => import('./DebugView'));
/** The ring's diameter in metres at the Input stop. */
const RING_METRES = 1.6;
const RING_PLACEMENT = { position: STOPS[0]!.position, scale: RING_METRES } as const;

export default function World() {
  const wrapper = useRef<HTMLDivElement>(null);
  const view = useMemo(() => debugMode(), []);
  return (
    <div ref={wrapper} className="fixed inset-0 -z-10" aria-hidden="true" data-quality={quality.level}>
      <Canvas
        dpr={[1, 2]}
        flat
        camera={{ position: [0, 0, 4], fov: 35, near: 0.1, far: 120 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <QualityBridge wrapper={wrapper} />
        <Studio />
        {view && DebugView ? (
          <Suspense fallback={null}>
            <DebugView mode={view} />
          </Suspense>
        ) : (
          <InitialCamera />
        )}
        <Backdrop fog={!view} />
        <Placeholders />
        <Suspense fallback={null}>
          <HeroCore placement={RING_PLACEMENT} />
        </Suspense>
        <Effects />
      </Canvas>
    </div>
  );
}
