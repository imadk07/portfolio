// Dev-only layout views: ?view=top (orthographic, straight down) and ?view=persp (three-quarter, south-west), with a label per stop.
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Html, OrthographicCamera, PerspectiveCamera } from '@react-three/drei';
import type { OrthographicCamera as Ortho, PerspectiveCamera as Persp } from 'three';
import { content } from '@/content/profile';
import type { DebugMode } from './debugMode';
import { STOPS } from './stations';

/** The middle of the loop on the floor plan, and how much of it each view must fit (half-extent in metres). */
const CENTRE = [0.5, 0, 0.5] as const;
const TOP_HALF_EXTENT = 22;
const TOP_HEIGHT = 80;
/** Three-quarter view: elevation in degrees, distance from the centre, and field of view. */
const PERSP = { elevation: 35, distance: 70, fov: 40 } as const;

function Labels() {
  // Portal to the body so the labels sit over the page text, not behind it in the canvas layer.
  const body = useMemo(() => ({ current: document.body }), []);
  return STOPS.map((stop, i) => (
    <Html
      key={stop.id}
      position={[...stop.position]}
      center
      portal={body}
      zIndexRange={[1000, 900]}
      style={{ pointerEvents: 'none' }}
    >
      <span className="whitespace-nowrap rounded bg-black/70 px-2 py-1 font-mono text-xs text-white">
        {i + 1} {content.stops[stop.id]}
      </span>
    </Html>
  ));
}

function TopCamera() {
  const ref = useRef<Ortho>(null);
  const zoom = useThree((s) => Math.min(s.size.width, s.size.height) / (2 * TOP_HALF_EXTENT));
  useLayoutEffect(() => {
    ref.current?.lookAt(...CENTRE);
    ref.current?.updateProjectionMatrix();
  }, [zoom]);
  // Up is north (-z), so the loop reads like the plan in DESIGN 5.0.
  return (
    <OrthographicCamera
      ref={ref}
      makeDefault
      position={[CENTRE[0], TOP_HEIGHT, CENTRE[2]]}
      up={[0, 0, -1]}
      zoom={zoom}
      near={0.1}
      far={200}
    />
  );
}

function PerspCamera() {
  const ref = useRef<Persp>(null);
  const lift = (PERSP.elevation * Math.PI) / 180;
  const flat = Math.cos(lift) * PERSP.distance;
  // South-west of the centre: west is -x and south is +z.
  const position: [number, number, number] = [
    CENTRE[0] - flat / Math.SQRT2,
    Math.sin(lift) * PERSP.distance,
    CENTRE[2] + flat / Math.SQRT2,
  ];
  useLayoutEffect(() => {
    ref.current?.lookAt(...CENTRE);
  }, []);
  return <PerspectiveCamera ref={ref} makeDefault position={position} fov={PERSP.fov} near={0.1} far={300} />;
}

export default function DebugView({ mode }: { mode: DebugMode }) {
  return (
    <>
      {mode === 'top' ? <TopCamera /> : <PerspCamera />}
      <Labels />
    </>
  );
}
