// The studio lighting: an environment of lightformers with a slowly drifting reflection, which the chrome and glass reflect.
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { LIGHTFORMERS, driftOffset } from './lighting';
import { quality } from './quality';
import { pastHero } from './camera/scrollState';

// Rotate the baked lighting instead of regenerating six faces and their
// filtered mip levels every frame. Keep the original softboxes and resolution.
export function Studio() {
  useFrame(({ clock, scene }, delta) => {
    const drift = quality.level === 'high' && !pastHero();
    const angle = drift ? driftOffset(clock.elapsedTime, 12, 0.18) : 0;
    scene.environmentRotation.y += (angle - scene.environmentRotation.y) * (1 - Math.exp(-delta * 5));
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
    <Environment resolution={256} frames={1}>
      {byRole('strip')}
      {byRole('overhead')}
      {byRole('key')}
      {byRole('rim')}
    </Environment>
  );
}
