import { Canvas } from '@react-three/fiber';

export default function Stage() {
  return (
    <div className="fixed inset-0 -z-10" aria-hidden="true">
      <Canvas dpr={[1, 2]} gl={{ antialias: true, powerPreference: 'high-performance' }}>
        <color attach="background" args={['#100d26']} />
      </Canvas>
    </div>
  );
}
