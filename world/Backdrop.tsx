// The void around the stops: the plot grid on the floor and the distance fog.
import { useFrame } from '@react-three/fiber';
import { scrollState } from './camera/scrollState';
import { useMemo, useRef } from 'react';
import { MathUtils, BufferGeometry, Float32BufferAttribute, LineBasicMaterial } from 'three';
import { canvasBackground } from './background';
import { STREAM_COLOUR } from './palette';
import { QUALITY_PRESETS } from './quality';

import { useJourneyLighting, useQualityLevel } from './useQuality';

/** Plot grid: side length and height in metres, the minor cell, the major cell, and their opacities. */
const GRID = { size: 48, y: -5, minor: 1, major: 4, minorOpacity: 0.024, majorOpacity: 0.055 } as const;
/** Leave the active layers clear and fade distant geometry. */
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
  const journey = useJourneyLighting();
  const post = QUALITY_PRESETS[useQualityLevel()].post && !journey;
  const minor = useMemo(() => gridGeometry(GRID.minor, GRID.major), []);
  const major = useMemo(() => gridGeometry(GRID.major), []);
  return (
    <>
      {/* The fog fades to the same pre-compensated colour as the clear colour, so distant shapes vanish into it. */}
      {fog && <fog attach="fog" args={[canvasBackground(post), FOG.near, FOG.far]} />}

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
