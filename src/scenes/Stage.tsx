import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { quality } from './quality';
import { QualityBridge } from './QualityBridge';
import { Studio } from './Studio';
import { Effects } from './Effects';
import { HeroCore } from './HeroCore';

export default function Stage() {
  const wrapper = useRef<HTMLDivElement>(null);
  return (
    <div ref={wrapper} className="fixed inset-0 -z-10" aria-hidden="true" data-quality={quality.level}>
      <Canvas
        dpr={[1, 2]}
        flat
        camera={{ position: [0, 0, 4], fov: 35, near: 0.1, far: 50 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#100d26']} />
        <QualityBridge wrapper={wrapper} />
        <Studio />
        <Suspense fallback={null}>
          <HeroCore />
        </Suspense>
        <Effects />
      </Canvas>
    </div>
  );
}
