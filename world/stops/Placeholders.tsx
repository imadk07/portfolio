// Mounts the grey placeholder for each stop that has one (Output has none: its camera frames the whole loop).

import { Suspense } from 'react';
import { Clusters } from './embedding/Clusters';

import { Landscape } from './loss/Landscape';
import { ToolsPlaceholder } from './tools/Placeholder';

export function Placeholders() {
  return (
    <>
      <Suspense fallback={null}>
        <Clusters />
      </Suspense>

      <Landscape />
      <ToolsPlaceholder />
    </>
  );
}
