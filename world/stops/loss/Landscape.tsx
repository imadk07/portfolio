// The Loss stop (Projects): the landscape the ball rolls down as the reader moves through the project cards.
import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sprite, MathUtils, Group, PlaneGeometry } from 'three';
import { scrollState } from '../../camera/scrollState';
import { stopPosition } from '../stop';
import { THRESHOLDS } from '../../thresholds';
import { LOSS_BALL, LOSS_BALL_RING, LOSS_EMBLEM } from '../../palette';
import { surface, radius } from './path';
import { signalAt } from '../../signal';
import { descent } from './descent';
import { makeEmblem } from './emblem';
import { fragmentShader, vertexShader } from './shader';
import { track } from './track';

export function Landscape() {
  const terrain = useRef<Group>(null);
  const ball = useRef<Group>(null);
  const samples = useMemo(() => track(), []);
  const material = useRef<import('three').ShaderMaterial>(null);
  const mask = useMemo(() => makeEmblem(), []);
  useEffect(() => () => mask.dispose(), [mask]);
  const sigil = useRef<Sprite>(null);
  const uniforms = useMemo(
    () => ({ arrival: { value: 0 }, reveal: { value: 0 }, progress: { value: 0 }, checkpoints: { value: 2 } }),
    [],
  );
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(18, 16, 112, 88);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position!;
    for (let i = 0; i < pos.count; i++) pos.setY(i, surface(pos.getX(i), pos.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  useFrame(() => {
    if (terrain.current) {
      terrain.current.visible =
        (scrollState.station + scrollState.travel > 1.08 && scrollState.station < 3) ||
        (scrollState.station === 3 && scrollState.travel < THRESHOLDS.loss.terrainHidesAfter);
      if (!terrain.current.visible) return;
    }
    if (!ball.current || !material.current) return;
    const reveal = MathUtils.smoothstep(scrollState.station + scrollState.travel, 1.08, 1.42);
    // Carry the travelling pulse onto the first checkpoint. This is part of
    // the existing surface pass and is reversible with the scroll position.
    const signal = signalAt(scrollState.station, scrollState.travel, descent.progress);
    material.current.uniforms.arrival!.value =
      MathUtils.smoothstep(signal, 1.84, 1.965) * (1 - MathUtils.smoothstep(signal, 1.965, 2));
    material.current.uniforms.reveal!.value = reveal;
    ball.current.scale.setScalar(reveal);
    material.current.uniforms.progress!.value = descent.progress;
    material.current.uniforms.checkpoints!.value = Math.max(1, descent.count - 1);
    const k = descent.progress * 256,
      i = Math.min(255, Math.floor(k));
    const a = samples[i]!,
      b = samples[i + 1]!;
    ball.current.position.lerpVectors(a.pos, b.pos, k - i);
    ball.current.quaternion.slerpQuaternions(a.q, b.q, k - i);
    // The emblem faces the viewer at the front of a stop, independent of the ball's roll.
    if (sigil.current) {
      const step = descent.progress * Math.max(1, descent.count - 1);
      const arrival = 1 - MathUtils.smoothstep(Math.abs(step - Math.round(step)), 0.035, 0.23);
      sigil.current.visible = arrival > 0;
      sigil.current.position.copy(ball.current.position);
      sigil.current.material.opacity = 0.9 * arrival * reveal;
    }
  });
  return (
    <group ref={terrain} position={stopPosition('loss')}>
      <mesh geometry={geometry}>
        <shaderMaterial
          ref={material}
          transparent
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
      <sprite ref={sigil} renderOrder={4} center={[0.5, 2.46]} scale={[0.47, 0.318, 1]}>
        <spriteMaterial
          map={mask}
          color={LOSS_EMBLEM}
          transparent
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
        />
      </sprite>
      <group ref={ball}>
        <mesh>
          <sphereGeometry args={[radius, 40, 24]} />
          <meshStandardMaterial color={LOSS_BALL} metalness={0.94} roughness={0.13} envMapIntensity={1.6} />
        </mesh>
        <mesh rotation={[0.65, 0.8, 0]}>
          <torusGeometry args={[radius, 0.015, 6, 48]} />
          <meshBasicMaterial color={LOSS_BALL_RING} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
