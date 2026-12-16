// The signal network that runs through the whole journey: one line batch and one point batch, lit by the signal front.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type ShaderMaterial, type Group } from 'three';
import { scrollState } from '../camera/scrollState';
import { isPhoneLayout } from '../layout';
import { buildConnections, type ConnectionUniforms } from './geometry';
import { fragment, updateUniforms, vertex } from './shaders';

export function Connections() {
  const state = useMemo(() => buildConnections(), []);
  const network = useRef<Group>(null);
  const edges = useRef<ShaderMaterial>(null);
  const dots = useRef<ShaderMaterial>(null);
  useFrame(({ clock, gl }, dt) => {
    if (network.current) {
      network.current.visible = scrollState.station > 0 || scrollState.travel > 0;
      if (!network.current.visible) return;
    }
    // Fiber creates material-local uniform wrappers.
    if (edges.current)
      updateUniforms(
        edges.current.uniforms as ConnectionUniforms,
        clock.elapsedTime,
        gl.getPixelRatio(),
        isPhoneLayout(),
        dt,
      );
    if (dots.current)
      updateUniforms(
        dots.current.uniforms as ConnectionUniforms,
        clock.elapsedTime,
        gl.getPixelRatio(),
        isPhoneLayout(),
        dt,
      );
  });
  return (
    <group ref={network}>
      <lineSegments geometry={state.edges}>
        <shaderMaterial
          ref={edges}
          transparent
          depthWrite={false}
          uniforms={state.uniforms}
          vertexShader={vertex}
          fragmentShader={fragment}
        />
      </lineSegments>
      <points geometry={state.nodes}>
        <shaderMaterial
          ref={dots}
          transparent
          depthWrite={false}
          uniforms={state.uniforms}
          vertexShader={vertex}
          fragmentShader={'#define NODE\n' + fragment}
        />
      </points>
    </group>
  );
}
