// The 3D for the stops after the Input stop (About, Projects, Stack, Contact), all seen through the journey camera.
import { Output } from './output/Output';
import { useFrame } from '@react-three/fiber';
import { scrollState } from '../camera/scrollState';
import { useEffect, useState, Suspense } from 'react';
import { Clusters } from './embedding/Clusters';
import { SceneBoundary } from '../SceneBoundary';

import { Landscape } from './loss/Landscape';
import { Constellation } from './tools/Constellation';

export function Placeholders({ warm, prepared }: { warm: boolean; prepared: { current: boolean } }) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (!warm || stage > 0) return;
    const prepare = () => setStage((n) => Math.max(n, 1));
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prepare, { timeout: 600 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(prepare, 80);
    return () => clearTimeout(id);
  }, [warm, stage]);
  useFrame(() => {
    // Fast scrolling and direct links take priority over idle preparation.
    const t = scrollState.station + scrollState.travel;
    const next = t > 0.86 ? 2 : t > 0.015 ? 1 : 0;
    if (next > stage) setStage(next);
  });
  return (
    <>
      {/* A failed model loses only this stop's 3D, not the whole world. */}
      <SceneBoundary>
        <Suspense fallback={null}>{stage >= 1 && <Clusters prepared={prepared} />}</Suspense>
      </SceneBoundary>

      {stage >= 2 && <Landscape />}
      <Constellation />
      <Output />
    </>
  );
}
