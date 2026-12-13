// Tool constellation placeholder: one grey sphere per tool in content/stack.ts, on a Fibonacci sphere.
import { useMemo } from 'react';
import { stack } from '@/content/stack';
import { InstancedSpheres } from '../InstancedSpheres';
import { stopPosition } from '../stop';

/** Radius of the constellation and of each tool sphere, in metres. */
const SPREAD_RADIUS = 2.5;
const TOOL_RADIUS = 0.18;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function ToolsPlaceholder() {
  const points = useMemo(() => {
    const n = stack.reduce((sum, g) => sum + g.items.length, 0);
    return Array.from({ length: n }, (_, i): [number, number, number] => {
      const y = 1 - (2 * (i + 0.5)) / n;
      const r = Math.sqrt(1 - y * y);
      const a = i * GOLDEN_ANGLE;
      return [Math.cos(a) * r * SPREAD_RADIUS, y * SPREAD_RADIUS, Math.sin(a) * r * SPREAD_RADIUS];
    });
  }, []);
  return (
    <group position={stopPosition('tools')}>
      <InstancedSpheres points={points} radius={TOOL_RADIUS} />
    </group>
  );
}
