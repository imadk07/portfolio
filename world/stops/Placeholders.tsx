// Mounts the grey placeholder for each stop that has one (Output has none: its camera frames the whole loop).

import { Suspense } from 'react';
import { Clusters } from './embedding/Clusters';
import { TracesPlaceholder } from './traces/Placeholder';
import { LossPlaceholder } from './loss/Placeholder';
import { ToolsPlaceholder } from './tools/Placeholder';

export function Placeholders() {
  return (
    <>
      <Suspense fallback={null}>
        <Clusters />
      </Suspense>
      <TracesPlaceholder />
      <LossPlaceholder />
      <ToolsPlaceholder />
    </>
  );
}
