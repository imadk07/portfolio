// The Input stop (Hero): the input network model, lit by a wave front and the pointer, with the signal connections
// and the fan to the Output stop. One light front drives all four material batches, preserving the GLB transforms.
import { useEffect, useMemo, useRef } from 'react';
import { ReturnStrand } from './ReturnStrand';
import { makeEmblem } from '../loss/emblem';
import { Membrane } from './Membrane';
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
import { STOPS, STREAM } from '../../stations';
import { pointerState } from '../../pointerState';
import { scrollState } from '../../camera/scrollState';
import { THRESHOLDS } from '../../thresholds';
import { OUTPUT_FAN } from '../../palette';

const { fanFadesIn, networkDims, waveReplays } = THRESHOLDS.input;

const origin = STOPS[0]!.position;
const duration = 1.65;

function prepare(source: Group) {
  const model = source.clone();
  const emblem = { value: makeEmblem() };
  const terminal = { value: new Vector3(...STREAM[0]!) };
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
    const pearl = material.name === 'Midnight pearl';
    // Draw the chrome surface over its contents, with no extra decal mesh.
    if (pearl) {
      mesh.renderOrder = 4;
      material.depthWrite = false;
    }
    material.customProgramCacheKey = () => (pearl ? 'engraved' : 'network');
    materials.push(material);
    mesh.material = material;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        emblem,
        terminal,
        flight,
        front,
        closing,
        boot,
        cursor,
        aspect,
        outputZ: { value: origin[2] },
      });
      shader.vertexShader =
        'varying vec3 localNode; uniform vec3 terminal; varying vec3 signalPosition; varying float lensDepth;\n' +
        shader.vertexShader
          .replace(
            '#include <begin_vertex>',
            `
 #include <begin_vertex>
 // Use the original GLB pearl and its red rim. Scale both once about
 // their common centre, accounting for glTF mesh quantisation.
 localNode=(modelMatrix*vec4(transformed,1.)).xyz-terminal;
 if(length(localNode)<.205){
   transformed+=2.*localNode*mat3(modelMatrix)/dot(modelMatrix[0].xyz,modelMatrix[0].xyz);
 }`,
          )
          .replace(
            '#include <project_vertex>',
            `
 #include <project_vertex>
 localNode=(modelMatrix*vec4(transformed,1.)).xyz-terminal;
 lensDepth=-mvPosition.z;
 signalPosition=vec3(gl_Position.xy/max(.1,gl_Position.w),(modelMatrix*vec4(transformed,1.)).z);`,
          );
      shader.fragmentShader =
        'varying vec3 localNode; uniform vec3 terminal; varying vec3 signalPosition; varying float lensDepth; uniform sampler2D emblem; uniform float flight, front, closing, boot, aspect, outputZ; uniform vec2 cursor;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
 // Leave the portrait quiet until scroll reveals depth. Fade geometry
 // passing the lens before it can sweep across the whole viewport.
 // Trim the old front ring and the wire ends where they meet the pearl.
 ${pearl ? '' : 'if(length(localNode)<.524 || (localNode.z>.38 && length(localNode)<.57)) discard;'}
 float reveal=smoothstep(.02,.32,flight);
 float clarity=reveal*(1.-smoothstep(.58,.7,flight));
 diffuseColor.a*=clarity*smoothstep(.9,2.4,lensDepth);
 if(diffuseColor.a<.002 && length(localNode)>.53) discard;
 float layerDepth=outputZ-signalPosition.z;
 float activation=smoothstep(0.,1.,boot+layerDepth);
 float wave=1.-smoothstep(0.,0.85,abs(layerDepth-front));
 float nearPointer=1.-smoothstep(0.,0.18,length((signalPosition.xy-cursor)*vec2(aspect,1.)));
 outgoingLight*=0.08+0.92*activation;
 outgoingLight=mix(.42*outgoingLight/(1.+outgoingLight*.4),outgoingLight,reveal);
 outgoingLight+=vec3(1.8,0.11,0.27)*wave+vec3(0.42,0.62,1.2)*nearPointer;
 outgoingLight=mix(outgoingLight,.36*outgoingLight/(1.+outgoingLight*.42),closing);
 ${
   pearl
     ? `
 if(length(localNode)<.53){
   vec3 n=normalize(localNode);
   vec2 uv=n.xy/vec2(1.38,.934)+.5;
   float mark=texture2D(emblem,uv).a*step(0.,n.z);
   float facing=abs(dot(n,normalize(cameraPosition-terminal)));
   float edge=pow(1.-facing,2.);
   float power=smoothstep(.32,.62,flight);
   float band=pow(max(0.,1.-abs(n.y+.27*n.x-.46)),12.);
   vec3 chrome=outgoingLight/(1.+outgoingLight)*.16+vec3(.28,.37,.56)*band
           +vec3(.66,.09,.18)*edge;
   outgoingLight=mix(chrome,vec3(1.65+2.35*power,.012,.058)+chrome*.35,mark);
   // Open from the centre as the lens reaches the engraved surface.
   float clearance=length(cameraPosition-terminal)-.51;
   diffuseColor.a=reveal*smoothstep(.11,.52,clearance+.22*(1.-facing))*smoothstep(.09,.22,clearance);
 }`
     : ''
 }
 #include <opaque_fragment>`,
        );
    };
  });
  return { model, materials, emblem, flight, front, closing, boot, cursor, aspect };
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
  const firstDraw = useRef(true);
  const pulse = useRef(0);
  useEffect(() => {
    return () => {
      state.emblem.value.dispose();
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
    // Upload the GLB and emblem behind the opaque loader. Compiling a
    // program alone leaves the buffers to be uploaded on first swipe.
    const warm = firstDraw.current && !!document.querySelector('.eye-intro[data-intro="waiting"]');
    firstDraw.current = false;
    updateLighting(state, age.current, pulse.current, size.width / size.height, inspect, warm);
  });
  return (
    <>
      <Connections />
      <Membrane />
      <ReturnStrand />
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
  warm: boolean,
) {
  const progress = scrollState.station === 0 ? scrollState.travel : 1;
  state.model.visible = warm || inspect || scrollState.station >= 2 || (progress > 0.02 && progress < 0.73);
  if (!state.model.visible) return;
  state.flight.value = inspect || scrollState.station >= 2 ? 0.5 : progress;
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
