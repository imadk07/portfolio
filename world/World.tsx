'use client';
// The 3D stage: one fixed canvas behind the page, with the studio lighting, the stops, the scroll camera and the effects.
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { quality } from './quality';
import { QualityBridge } from './QualityBridge';
import { Studio } from './Studio';
import { Effects } from './Effects';
import { HeroCore } from './HeroCore';
import { Backdrop } from './Backdrop';
import { Placeholders } from './stops/Placeholders';
import { Hotspots } from './Hotspots';
import { StopCamera } from './camera/StopCamera';
import { attachWorldScroll } from './camera/travel';
import { attachPointer } from './pointerState';
import { debugMode } from './debugMode';
import { Inspection } from './Inspection';
import { STOPS } from './stations';

/** The debug view is dev-only: in a production build this is null and its chunk is not emitted. */
const DebugView = process.env.NODE_ENV === 'production' ? null : lazy(() => import('./DebugView'));
/** The ring's diameter in metres at the Input stop. */
const RING_METRES = 1.6;
const RING_PLACEMENT = { position: STOPS[0]!.position, scale: RING_METRES } as const;

export default function World() {
  const [selected, select] = useState<number | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const view = useMemo(() => debugMode(), []);
  // Scroll and pointer tracking live and die with the stage: if the 3D layer fails or unmounts, the
  // spacers collapse again. Attached here, inside the lazy chunk, so GSAP never reaches the first load.
  useEffect(() => {
    const detachPointer = attachPointer();
    const detachScroll = attachWorldScroll();
    return () => {
      detachScroll();
      detachPointer();
    };
  }, []);
  return (
    <>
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
            <StopCamera selected={selected} />
          )}
          <Backdrop fog={!view} />
          <Placeholders />
          {!view && selected === null && <Hotspots select={select} />}
          <Suspense fallback={null}>
            <HeroCore placement={RING_PLACEMENT} />
          </Suspense>
          <Effects />
        </Canvas>
      </div>
      {!view && <Inspection selected={selected} select={select} />}
    </>
  );
}
