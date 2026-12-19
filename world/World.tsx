'use client';
// The 3D stage: one fixed canvas behind the page, with the studio lighting, the stops, the scroll camera and the effects.
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { scrollState } from './camera/scrollState';
import { type Group } from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { usePhoneLayout } from './layout';
import { PHONE_MAX_DPR, quality } from './quality';
import { QualityBridge } from './QualityBridge';
import { Studio } from './Studio';
import { Effects } from './Effects';
import { Network } from './stops/input/Network';
import { HeroCore } from './HeroCore';
import { Backdrop } from './Backdrop';
import { Placeholders } from './stops/Placeholders';
import { Hotspots } from './Hotspots';
import { StopCamera } from './camera/StopCamera';
import { DescentTracker } from './stops/loss/descent';
import { attachWorldScroll } from './camera/travel';
import { attachPointer } from './pointerState';
import { debugMode } from './debugMode';
import { Inspection } from './Inspection';
import { STOPS } from './stations';
import { THRESHOLDS } from './thresholds';

/** The debug view is dev-only: in a production build this is null and its chunk is not emitted. */
const DebugView = process.env.NODE_ENV === 'production' ? null : lazy(() => import('./DebugView'));
/** The ring's diameter in metres at the Input stop. */
const RING_METRES = 1.6;
const RING_PLACEMENT = { position: STOPS[0]!.position, scale: RING_METRES } as const;

// Keep distant stops and their DOM projections out of the opening portrait.
function Journey({ markers, select }: { markers: boolean; select: (index: number) => void }) {
  const group = useRef<Group>(null);
  const [visible, setVisible] = useState(false);
  useFrame(() => {
    const show = scrollState.station > 0 || scrollState.travel > THRESHOLDS.input.journeyShowsAfter;
    if (group.current) group.current.visible = show;
    if (show !== visible) setVisible(show);
  });
  return (
    <group ref={group}>
      <Backdrop />
      <Placeholders />
      {visible && markers && <Hotspots select={select} />}
    </group>
  );
}
function FirstFrames({ ready }: { ready: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current < 4 && ++frames.current === 4) ready();
  });
  return null;
}

export default function World({ ready }: { ready: () => void }) {
  const narrow = usePhoneLayout();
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
          dpr={narrow ? PHONE_MAX_DPR : [1, 2]}
          flat
          camera={{ position: [0, 0, 4], fov: 35, near: 0.1, far: 120 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <QualityBridge wrapper={wrapper} />
          <Studio />
          {/* Before the camera, so the camera and the loss stop read this frame's descent. */}
          <DescentTracker />
          {view && DebugView ? (
            <Suspense fallback={null}>
              <DebugView mode={view} />
            </Suspense>
          ) : (
            <StopCamera selected={selected} />
          )}
          <Journey markers={!view && selected === null} select={select} />
          <Suspense fallback={null}>
            <Network />
            <HeroCore placement={RING_PLACEMENT} />
            <FirstFrames ready={ready} />
          </Suspense>
          <Effects />
        </Canvas>
      </div>
      {!view && <Inspection selected={selected} select={select} />}
    </>
  );
}
