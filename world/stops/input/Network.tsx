// Apply one light front to all four material batches, preserving the GLB transforms.
import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Mesh, MeshStandardMaterial, Vector2, type Group } from 'three';
import { STOPS } from '../../stations';
import { pointerState } from '../../pointerState';
import { scrollState } from '../../camera/scrollState';

const origin = STOPS[0]!.position;
const duration = 1.65;

function prepare(source: Group) {
  const model = source.clone();
  const front = { value: 0 };
  const boot = { value: 0 };
  const cursor = { value: new Vector2(-2, -2) };
  const aspect = { value: 1 };
  const materials: MeshStandardMaterial[] = [];
  model.traverse((mesh) => {
    if (!(mesh instanceof Mesh && mesh.material instanceof MeshStandardMaterial)) return;
    const material = mesh.material.clone();
    materials.push(material);
    mesh.material = material;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { front, boot, cursor, aspect, outputZ: { value: origin[2] } });
      shader.vertexShader =
        'varying vec3 signalPosition;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
 #include <project_vertex>
 signalPosition=vec3(gl_Position.xy/gl_Position.w,(modelMatrix*vec4(transformed,1.)).z);`,
        );
      shader.fragmentShader =
        'varying vec3 signalPosition; uniform float front, boot, aspect, outputZ; uniform vec2 cursor;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
 float layerDepth=outputZ-signalPosition.z;
 float activation=smoothstep(0.,1.,boot+layerDepth);
 float wave=1.-smoothstep(0.,0.85,abs(layerDepth-front));
 float nearPointer=1.-smoothstep(0.,0.18,length((signalPosition.xy-cursor)*vec2(aspect,1.)));
 outgoingLight*=0.08+0.92*activation;
 outgoingLight+=vec3(2.8,0.22,0.53)*wave+vec3(0.42,0.62,1.2)*nearPointer;
 #include <opaque_fragment>`,
        );
    };
  });
  return { model, materials, front, boot, cursor, aspect };
}

export function Network() {
  const { scene } = useGLTF('/models/input_network.glb', false, true);
  const state = useMemo(() => prepare(scene), [scene]);
  const age = useRef(0);
  const pulse = useRef(0);
  useEffect(() => {
    const trigger = () => {
      pulse.current = 0;
    };
    const inspectPulse = (event: MouseEvent) => {
      if (
        scrollState.station === 0 &&
        document.querySelector('main[data-inspect]') &&
        event.target instanceof Element &&
        !event.target.closest('button,a,nav,header')
      )
        trigger();
    };
    window.addEventListener('click', inspectPulse);
    const button = document.querySelector('.pulse-network');
    button?.addEventListener('click', trigger);
    return () => {
      window.removeEventListener('click', inspectPulse);
      button?.removeEventListener('click', trigger);
      state.materials.forEach((m) => m.dispose());
    };
  }, [state]);
  useFrame(({ size }, delta) => {
    age.current += delta;
    pulse.current = (pulse.current + delta) % 6;
    updateLighting(state, age.current, pulse.current, size.width / size.height);
  });
  return <primitive object={state.model} position={origin} dispose={null} />;
}

function updateLighting(state: ReturnType<typeof prepare>, age: number, pulse: number, ratio: number) {
  if (scrollState.station !== 0) {
    state.cursor.value.set(-2, -2);
    state.boot.value = 2;
    state.front.value = -2;
    return;
  }

  state.boot.value = Math.min(2, (age / duration) * 11 - 9);
  state.front.value = 9 - (11 * pulse) / duration;
  state.aspect.value = ratio;
  if (pointerState.inside) state.cursor.value.set(pointerState.ndcX, pointerState.ndcY);
  else state.cursor.value.set(-2, -2);
}
