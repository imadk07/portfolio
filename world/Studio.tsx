// The studio lighting: an environment of lightformers that drift slowly, which the chrome and glass reflect.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import type { Group } from 'three';
import { QUALITY_PRESETS } from './quality';
import { DRIFT_PERIODS, LIGHTFORMERS, driftOffset } from './lighting';
import { useJourneyLighting, useQualityLevel } from './useQuality';

const [SLOW = 12, MID = 10, FAST = 8] = [...DRIFT_PERIODS].sort((a, b) => b - a);

/**
 * Lighting built in code (DESIGN 5.3): Lightformer softboxes rendered once into a
 * 256 px environment cube. On High the cube re-renders every frame so the drifting
 * strips slide across the chrome; Medium (where phones start) and Low bake it once
 * and skip the drift, which a baked cube would not show.
 */
export function Studio() {
  const level = useQualityLevel();
  const baked = useJourneyLighting();
  const frames = baked ? 1 : QUALITY_PRESETS[level].envFrames;
  const drift = frames === Infinity;
  const strips = useRef<Group>(null);
  const overhead = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!drift) return;
    const t = clock.elapsedTime;
    if (strips.current) {
      strips.current.rotation.y = driftOffset(t, SLOW, 0.35);
      strips.current.position.y = driftOffset(t, MID, 0.6, Math.PI / 3);
    }
    if (overhead.current) overhead.current.position.x = driftOffset(t, FAST, 1.2);
  });

  const byRole = (role: (typeof LIGHTFORMERS)[number]['role']) =>
    LIGHTFORMERS.filter((l) => l.role === role).map((l, i) => (
      <Lightformer
        key={`${role}-${i}`}
        form={l.form}
        color={l.color}
        intensity={l.intensity}
        position={[...l.position]}
        rotation={[...l.rotation]}
        scale={[l.scale[0], l.scale[1], 1]}
      />
    ));

  return (
    <Environment resolution={256} frames={frames}>
      <group ref={strips}>{byRole('strip')}</group>
      <group ref={overhead}>{byRole('overhead')}</group>
      {byRole('key')}
      {byRole('rim')}
    </Environment>
  );
}
