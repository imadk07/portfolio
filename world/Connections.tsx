import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  Float32BufferAttribute,
  Vector3,
  MathUtils,
  type ShaderMaterial,
  type Group,
  type Object3D,
  type LineSegments,
} from 'three';
import { scrollState } from './camera/scrollState';
import { PHONE_WIDTH } from './quality';
import { STOPS } from './stations';
import { descent } from './stops/loss/path';
import { routes, signalAt } from './signal';

// Two static batches. Each vertex carries its distance along the journey.
// Adjacent neural layers share endpoints, including the two ends of each flight.
function build() {
  const edges: number[] = [],
    nodes: number[] = [];
  const up = new Vector3(0, 1, 0);
  const put = (out: number[], p: Vector3, t: number, power: number) => out.push(p.x, p.y, p.z, t, power);
  routes().forEach((curve, index) => {
    const base = index < 2 ? index : index + 1;
    const count = [6, 10, 7, 9][index]!;
    let prev: Vector3[] = [];
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const center = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u);
      const side = tangent.clone().cross(up).normalize();
      const vertical = side.clone().cross(tangent);
      const layer = [center];
      if (i > 0 && i < count) {
        const spread = Math.min(1, Math.sin(u * Math.PI) * 2);
        for (let j = 0; j < 3; j++) {
          const angle = j * 2.094 + i * 0.39 + index;
          const r = spread * (1.16 + 0.48 * Math.sin(i * 1.6 + j));
          layer.push(
            center
              .clone()
              .addScaledVector(side, r * Math.cos(angle))
              .addScaledVector(vertical, r * Math.sin(angle)),
          );
        }
      }
      layer.forEach((p, j) => {
        if ((i !== 0 && i !== count) || (i === count && (base === 0 || base === 3)))
          put(nodes, p, base + u, j === 0 ? 1 : 0.6);
        // Short samples on the centre edge create a continuous moving highlight.
        if (j === 0 && i > 0)
          for (let step = 0; step < 16; step++) {
            put(nodes, prev[0]!.clone().lerp(p, step / 16), base + (i - 1 + step / 16) / count, -1);
          }
        prev.forEach((from, k) => {
          if (j !== k && layer.length > 1 && prev.length > 1 && j !== (k + 1) % 4) return;
          const strength = j === 0 && k === 0 ? 1 : j === k ? 0.48 : 0.26;
          put(edges, from, base + (i - 1) / count, strength);
          put(edges, p, base + u, strength);
        });
      });
      prev = layer;
    }
  });
  function batch(data: number[]) {
    const positions: number[] = [],
      values: number[] = [];
    for (let i = 0; i < data.length; i += 5) {
      positions.push(data[i]!, data[i + 1]!, data[i + 2]!);
      values.push(data[i + 3]!, data[i + 4]!);
    }
    return new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(positions, 3))
      .setAttribute('signal', new Float32BufferAttribute(values, 2));
  }
  return {
    edges: batch(edges),
    nodes: batch(nodes),
    uniforms: { front: { value: 0 }, breath: { value: 0 }, density: { value: 1 }, phone: { value: 0 } },
  };
}
const vertex = `
attribute vec2 signal;
uniform float front,density,phone;
varying vec3 link;
void main(){
 vec4 view=modelViewMatrix*vec4(position,1.);
 float d=-view.z;
 link=vec3(signal,smoothstep(.8,3.6,d)*(1.-smoothstep(16.,32.,d)));
 gl_Position=projectionMatrix*view;
 // Reduce contrast underneath the text only while its stop is in view.
 vec2 screen=gl_Position.xy/max(.01,gl_Position.w);
 float about=1.-smoothstep(.04,.38,abs(front-1.));
 float stack=1.-smoothstep(.04,.38,abs(front-4.));
 float column=mix(about*smoothstep(-.12,.2,screen.x)+stack*(1.-smoothstep(-.34,.04,screen.x)),
                  (about+stack)*(1.-smoothstep(.05,.4,screen.y)),phone);
 link.z*=1.-.87*column;
 float lit=1.-smoothstep(0.,.14,abs(signal.x-front));
 gl_PointSize=density*clamp((signal.y+lit*.45)*130./max(1.,d),3.,24.);
 if(signal.y<0.){
   float head=1.-smoothstep(.0,.024,abs(front-signal.x));
   gl_PointSize=density*(2.+head*6.);
   if(head<=.001)gl_Position=vec4(2.,2.,2.,1.);
 }
}`;
const fragment = `
uniform float front,breath;
varying vec3 link;
void main(){
 float delta=abs(link.x-front);
 float focus=1.-smoothstep(.54,1.1,delta);
 float arrival=smoothstep(0.,.25,front);
 float endFade=1.-.85*smoothstep(4.56,5.,front);
 float pulse=(1.-smoothstep(0.,.13,delta))*(.78+.22*breath);
 vec3 c=mix(vec3(.33,.54,1.),vec3(1.,.055,.18),pulse);
 float alpha=link.y*(.18+.37*focus+.44*pulse);
 #ifdef NODE
 vec2 uv=gl_PointCoord*2.-1.;
 float r=length(uv);
 if(r>1.)discard;
 float rim=1.-smoothstep(.07,.26,abs(r-.71));
 float shine=1.-smoothstep(.05,.32,length(uv+vec2(.24,.31)));
 c+=vec3(.56,.72,1.)*(rim*.7+shine);
 alpha=(.24+.63*rim+shine+.25*pulse)*(.35+.65*focus);
 if(link.y<0.){
   float head=1.-smoothstep(.0,.024,delta);
   c=mix(vec3(1.6,.015,.08),vec3(2.,.85,.76),head*(1.-smoothstep(.0,.41,r)));
   alpha=head*(1.-smoothstep(.18,1.,r));
 }
 #endif
 gl_FragColor=vec4(c,clamp(alpha,0.,1.)*link.z*mix(.035,1.,arrival)*endFade);
 #include <colorspace_fragment>
}`;
function update(u: ReturnType<typeof build>['uniforms'], time: number, density: number, phone: boolean, dt: number) {
  const { station, travel } = scrollState;
  const goal = signalAt(station, travel, descent.progress);
  u.front.value = Math.abs(goal - u.front.value) > 1 ? goal : MathUtils.damp(u.front.value, goal, 6, dt);
  u.density.value = density;
  u.phone.value = phone ? 1 : 0;
  u.breath.value = Math.sin(time * 2);
}
export function Connections() {
  const state = useMemo(() => build(), []);
  const network = useRef<Group>(null);
  const edges = useRef<ShaderMaterial>(null);
  const dots = useRef<ShaderMaterial>(null);
  useFrame(({ clock, gl, size }, dt) => {
    if (network.current) {
      network.current.visible = scrollState.station > 0 || scrollState.travel > 0;
      if (!network.current.visible) return;
    }
    // Fiber creates material-local uniform wrappers.
    if (edges.current)
      update(
        edges.current.uniforms as typeof state.uniforms,
        clock.elapsedTime,
        gl.getPixelRatio(),
        size.width < PHONE_WIDTH,
        dt,
      );
    if (dots.current)
      update(
        dots.current.uniforms as typeof state.uniforms,
        clock.elapsedTime,
        gl.getPixelRatio(),
        size.width < PHONE_WIDTH,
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

// The objects move to suit each viewport. Track their real centres with a
// single dynamic line buffer so changing aspect ratio never detaches a strand.
export function Branches({
  root,
  stop,
  orbits,
}: {
  root: RefObject<Group | null>;
  stop: 1 | 3;
  orbits?: readonly { orbit: Object3D }[];
}) {
  const ref = useRef<LineSegments>(null);
  const state = useMemo(
    () => ({
      home: new Vector3(...STOPS[stop]!.position),
      target: new Vector3(),
      geometry: new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(5 * 6), 3)),
    }),
    [stop],
  );
  useFrame(() => {
    const group = root.current,
      line = ref.current;
    if (!line || !group) return;
    const distance = Math.abs(scrollState.station + scrollState.travel - stop);
    line.visible = group.visible && distance < 0.68;
    if (!line.visible) return;
    const { target, home } = state;
    const attr = line.geometry.getAttribute('position');
    const count = orbits?.length ?? group.children.length;
    let n = 0;
    for (let i = 0; i < count; i++) {
      const child = orbits ? orbits[i]!.orbit : group.children[i]!;
      if (!child.visible) continue;
      child.getWorldPosition(target);
      attr.setXYZ(n++, home.x, home.y, home.z);
      attr.setXYZ(n++, target.x, target.y, target.z);
    }
    attr.needsUpdate = true;
    line.geometry.setDrawRange(0, n);
    if (!Array.isArray(line.material)) line.material.opacity = 0.36 * (1 - MathUtils.smoothstep(distance, 0.18, 0.68));
  });
  return (
    <lineSegments ref={ref} geometry={state.geometry} frustumCulled={false}>
      <lineBasicMaterial color="#94baff" transparent depthWrite={false} />
    </lineSegments>
  );
}
