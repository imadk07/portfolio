// The Input stop (Hero): the input network model, lit by a wave front and the pointer, with the signal connections
// and the fan to the Output stop. One light front drives all four material batches, preserving the GLB transforms.
import { useEffect, useMemo, useRef } from 'react';
import { Connections } from '../../connections/Connections';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  LineBasicMaterial,
  Vector3,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Vector2,
  type Group,
} from 'three';
import { STOPS } from '../../stations';
import { pointerState } from '../../pointerState';
import { scrollState } from '../../camera/scrollState';
import { THRESHOLDS } from '../../thresholds';
import { OUTPUT_FAN } from '../../palette';

const { fanFadesIn, networkDims, waveReplays } = THRESHOLDS.input;

const origin = STOPS[0]!.position;
const duration = 1.65;

function prepare(source: Group) {
  const model = source.clone();
  const flight = { value: 0 };
  const front = { value: 0 };
  const closing = { value: 0 };
  const boot = { value: 0 };
  const cursor = { value: new Vector2(-2, -2) };
  const aspect = { value: 1 };
  const materials: MeshStandardMaterial[] = [];
  model.traverse((mesh) => {
    if (!(mesh instanceof Mesh && mesh.material instanceof MeshStandardMaterial)) return;
    const material = mesh.material.clone();
    material.transparent = true;
    materials.push(material);
    mesh.material = material;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { flight, front, closing, boot, cursor, aspect, outputZ: { value: origin[2] } });
      shader.vertexShader =
        'varying vec3 signalPosition; varying float lensDepth;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
 #include <project_vertex>
 lensDepth=-mvPosition.z;
 signalPosition=vec3(gl_Position.xy/max(.1,gl_Position.w),(modelMatrix*vec4(transformed,1.)).z);`,
        );
      shader.fragmentShader =
        'varying vec3 signalPosition; varying float lensDepth; uniform float flight, front, closing, boot, aspect, outputZ; uniform vec2 cursor;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
 // Leave the portrait quiet until scroll reveals depth. Fade geometry
 // passing the lens before it can sweep across the whole viewport.
 float reveal=smoothstep(.02,.32,flight);
 float clarity=reveal;
 diffuseColor.a*=clarity*smoothstep(.9,2.4,lensDepth);
 float layerDepth=outputZ-signalPosition.z;
 float activation=smoothstep(0.,1.,boot+layerDepth);
 float wave=1.-smoothstep(0.,0.85,abs(layerDepth-front));
 float nearPointer=1.-smoothstep(0.,0.18,length((signalPosition.xy-cursor)*vec2(aspect,1.)));
 outgoingLight*=0.08+0.92*activation;
 outgoingLight=mix(.42*outgoingLight/(1.+outgoingLight*.4),outgoingLight,reveal);
 outgoingLight+=vec3(1.8,0.11,0.27)*wave+vec3(0.42,0.62,1.2)*nearPointer;
 outgoingLight=mix(outgoingLight,.36*outgoingLight/(1.+outgoingLight*.42),closing);
 #include <opaque_fragment>`,
        );
    };
  });
  return { model, materials, flight, front, closing, boot, cursor, aspect };
}

// Reuse the last layer of scripts/blender/world/network.py in world space.
function outputFan() {
  const end = new Vector3(...STOPS[4]!.position);
  const vertices: Vector3[] = [];
  for (const i of [0, 1, 3, 5, 7]) {
    const u = (2 * i) / 7 - 1;
    const node = new Vector3(2.43 * u, 0.94 - 2.7 * u * u, -2.5 - 0.5 * u * u).add(new Vector3(...origin));
    vertices.push(node, node.clone().sub(end).setLength(0.765).add(end));
  }
  return new BufferGeometry().setFromPoints(vertices);
}

export function Network() {
  const { scene } = useGLTF('/models/input_network.glb', false, true);
  const state = useMemo(() => prepare(scene), [scene]);
  const wires = useMemo(() => outputFan(), []);
  const main = useMemo(() => document.querySelector('main'), []);
  const fan = useRef<LineBasicMaterial>(null);
  const age = useRef(0);
  const pulse = useRef(0);
  useEffect(() => {
    return () => {
      state.materials.forEach((m) => m.dispose());
    };
  }, [state]);
  useFrame(({ size }, delta) => {
    if (fan.current) {
      const { station, travel } = scrollState;
      fan.current.visible = station >= 3;
      fan.current.opacity = 0.52 * (station === 4 ? 1 : MathUtils.smoothstep(travel, fanFadesIn[0], fanFadesIn[1]));
    }
    age.current += delta;
    pulse.current = (pulse.current + delta) % 6;
    const inspect = !!main?.hasAttribute('data-inspect');
    updateLighting(state, age.current, pulse.current, size.width / size.height, inspect);
  });
  return (
    <>
      <Connections />
      <primitive object={state.model} position={origin} dispose={null} />
      <lineSegments geometry={wires}>
        <lineBasicMaterial ref={fan} transparent color={OUTPUT_FAN} depthWrite={false} />
      </lineSegments>
    </>
  );
}

function updateLighting(
  state: ReturnType<typeof prepare>,
  age: number,
  pulse: number,
  ratio: number,
  inspect: boolean,
) {
  const progress = scrollState.station === 0 ? scrollState.travel : 1;
  state.model.visible = progress > 0.02 || inspect;
  if (!state.model.visible) return;
  state.flight.value = inspect ? 1 : progress;
  state.closing.value =
    scrollState.station === 4
      ? 1
      : scrollState.station === 3
        ? MathUtils.smoothstep(scrollState.travel, networkDims[0], networkDims[1])
        : 0;
  if (scrollState.station !== 0) {
    state.cursor.value.set(-2, -2);
    state.boot.value = 2;
    const { station, travel } = scrollState;
    // Replay the input wave as the camera follows it back to the output.
    state.front.value =
      station === 3
        ? 9 - 11 * MathUtils.smoothstep(travel, waveReplays[0], waveReplays[1])
        : station === 4
          ? 9 - (11 * pulse) / 3
          : -2;
    return;
  }

  state.boot.value = Math.min(2, (age / duration) * 11 - 9);
  state.front.value = progress > 0 ? 8.5 * MathUtils.smoothstep(progress, 0.075, 0.55) : 9 - (11 * pulse) / duration;
  state.aspect.value = ratio;
  if (pointerState.inside) state.cursor.value.set(pointerState.ndcX, pointerState.ndcY);
  else state.cursor.value.set(-2, -2);
}
