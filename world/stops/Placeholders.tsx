// The three intermediate scenes share the journey camera.

import { Suspense } from 'react';
import { Clusters } from './embedding/Clusters';

import { Landscape } from './loss/Landscape';
import { Constellation } from './tools/Constellation';

export function Placeholders() {
  return (
    <>
      <Suspense fallback={null}>
        <Clusters />
      </Suspense>

      <Landscape />
      <Constellation />
    </>
  );
}
