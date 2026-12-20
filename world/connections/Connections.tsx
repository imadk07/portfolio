// The signal network that runs through the whole journey: one line batch and one point batch, lit by the signal front.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { fibreVertex, fibreFragment } from './fibre';
import { AdditiveBlending, DoubleSide, type Mesh, type ShaderMaterial, type Group } from 'three';
import { scrollState } from '../camera/scrollState';
import { isPhoneLayout } from '../layout';
import { buildConnections, type ConnectionUniforms } from './geometry';
import { fragment, updateUniforms, vertex } from './shaders';

export function Connections() {
  const state = useMemo(() => buildConnections(), []);
  const firstDraw = useRef(true);
  const network = useRef<Group>(null);
  const fibre = useRef<Mesh>(null);
  const ribbon = useRef<ShaderMaterial>(null);
  const edges = useRef<ShaderMaterial>(null);
  const dots = useRef<ShaderMaterial>(null);
  useFrame(({ clock, gl }, dt) => {
    if (network.current) {
      network.current.visible = scrollState.station > 0 || scrollState.travel > 0;
      if (firstDraw.current) {
        firstDraw.current = false;
        if (document.querySelector('.eye-intro[data-intro="waiting"]')) network.current.visible = true;
      }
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
    if (fibre.current && ribbon.current && edges.current) {
      const front = edges.current.uniforms.front!.value;
      fibre.current.visible = front > 1.0001 && front < 1.9999;
      ribbon.current.uniforms.front!.value = front;
    }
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
      <mesh ref={fibre} geometry={state.fibre}>
        <shaderMaterial
          ref={ribbon}
          transparent
          depthWrite={false}
          side={DoubleSide}
          forceSinglePass
          blending={AdditiveBlending}
          uniforms={{ front: { value: 0 } }}
          vertexShader={fibreVertex}
          fragmentShader={fibreFragment}
        />
      </mesh>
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
