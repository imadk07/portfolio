// The 3D for the stops after the Input stop (About, Projects, Stack, Contact), all seen through the journey camera.
import { Output } from './output/Output';
import { Suspense } from 'react';
import { Clusters } from './embedding/Clusters';
import { SceneBoundary } from '../SceneBoundary';

import { Landscape } from './loss/Landscape';
import { RingTargets } from './loss/RingTargets';
import { Constellation } from './tools/Constellation';

export function Placeholders() {
  return (
    <>
      {/* A failed model loses only this stop's 3D, not the whole world. */}
      <SceneBoundary>
        <Suspense fallback={null}>
          <Clusters />
        </Suspense>
      </SceneBoundary>

      <Landscape />
      <RingTargets />
      <Constellation />
      <Output />
    </>
  );
}
