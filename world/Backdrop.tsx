// The void around the stops: the data stream line, the plot grid on the floor and the distance fog.
import { useFrame } from '@react-three/fiber';
import { scrollState } from './camera/scrollState';
import { useMemo, useRef } from 'react';
import {
  MathUtils,
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  Line,
  LineBasicMaterial,
  Vector3,
} from 'three';
import { canvasBackground } from './background';
import { STREAM_COLOUR } from './palette';
import { QUALITY_PRESETS } from './quality';
import { STREAM } from './stations';
import { useClosingShot, useQualityLevel } from './useQuality';

/** Line samples along the stream curve. */
const STREAM_SAMPLES = 240;
const STREAM_OPACITY = 0.6;
/** Plot grid: side length and height in metres, the minor cell, the major cell, and their opacities. */
const GRID = { size: 48, y: -5, minor: 1, major: 4, minorOpacity: 0.06, majorOpacity: 0.12 } as const;
/** Fog from this near distance (full clarity) to this far one (fully faded), in metres. The Output view sees the
 *  loop from 35 to 65 m away, so the fog starts past the stop cameras (13 to 25 m) and ends inside the camera's far 120. */
const FOG = { near: 30, far: 110 } as const;

/** Grid lines (as segment pairs) every `step` metres, skipping multiples of `skip` when it is set. */
function gridGeometry(step: number, skip?: number): BufferGeometry {
  const half = GRID.size / 2;
  const v: number[] = [];
  for (let i = -half; i <= half; i += step) {
    if (skip !== undefined && (i + half) % skip === 0) continue;
    v.push(i, 0, -half, i, 0, half, -half, 0, i, half, 0, i);
  }
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(v, 3));
}

export function Backdrop({ fog = true }: { fog?: boolean }) {
  const fine = useRef<LineBasicMaterial>(null);
  const coarse = useRef<LineBasicMaterial>(null);
  const grids = useMemo(() => [fine, coarse], []);
  useFrame(() => {
    const { station, travel } = scrollState;
    const fade = station === 4 ? 0 : station === 3 ? 1 - MathUtils.smoothstep(travel, 0.3, 0.85) : 1;
    for (const ref of grids) {
      if (ref.current) {
        ref.current.visible = fade > 0;
        ref.current.opacity = (ref === fine ? GRID.minorOpacity : GRID.majorOpacity) * fade;
      }
    }
  });
  const closing = useClosingShot();
  const post = QUALITY_PRESETS[useQualityLevel()].post && !closing;
  const stream = useMemo(() => {
    const curve = new CatmullRomCurve3(STREAM.map((p) => new Vector3(...p)));
    const material = new LineBasicMaterial({ color: STREAM_COLOUR, transparent: true, opacity: STREAM_OPACITY });
    return new Line(new BufferGeometry().setFromPoints(curve.getPoints(STREAM_SAMPLES)), material);
  }, []);
  const minor = useMemo(() => gridGeometry(GRID.minor, GRID.major), []);
  const major = useMemo(() => gridGeometry(GRID.major), []);
  return (
    <>
      {/* The fog fades to the same pre-compensated colour as the clear colour, so distant shapes vanish into it. */}
      {fog && <fog attach="fog" args={[canvasBackground(post), FOG.near, FOG.far]} />}
      <primitive object={stream} />
      <lineSegments geometry={minor} position-y={GRID.y}>
        <lineBasicMaterial
          color={STREAM_COLOUR}
          transparent
          ref={fine}
          opacity={GRID.minorOpacity}
          depthWrite={false}
        />
      </lineSegments>
      <lineSegments geometry={major} position-y={GRID.y}>
        <lineBasicMaterial
          color={STREAM_COLOUR}
          transparent
          ref={coarse}
          opacity={GRID.majorOpacity}
          depthWrite={false}
        />
      </lineSegments>
    </>
  );
}
