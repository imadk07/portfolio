// The journey scenes share the journey camera.

import { Output } from './output/Output';
import { Suspense } from 'react';
import { Clusters } from './embedding/Clusters';
import { SceneBoundary } from '../SceneBoundary';

import { Landscape } from './loss/Landscape';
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
      <Constellation />
      <Output />
    </>
  );
}
