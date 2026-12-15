import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { stopPosition } from '../stop';
import { bend, elevation, surface, radius, run, descent } from './path';

// Sample arc length and orientation once so reversing the scroll retraces the same roll.
function track() {
  const axis = new Vector3(),
    step = new Quaternion(),
    q = new Quaternion();
  const samples = [];
  for (let i = 0; i <= 256; i++) {
    const x = run * (i / 256 - 0.5);
    const slope = (elevation(x + 0.001) - elevation(x - 0.001)) / 0.002;
    const up = new Vector3(-slope, 1, 0).normalize();
    const pos = new Vector3(x, elevation(x), bend(x)).addScaledVector(up, radius);
    if (i) {
      axis.subVectors(pos, samples[i - 1]!.pos);
      const angle = axis.length() / radius;
      axis.crossVectors(up, axis).normalize();
      q.premultiply(step.setFromAxisAngle(axis, angle));
    }
    samples.push({ pos, q: q.clone() });
  }
  return samples;
}
const vertexShader = `
 varying vec3 p;
 varying vec3 n;
 void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const fragmentShader = `
 varying vec3 p;
 varying vec3 n;
 uniform float progress, checkpoints;
 float stripe(float v){return 1.-smoothstep(0.,max(fwidth(v)*1.15,.001),abs(fract(v+.5)-.5));}
 void main(){
 float x=p.x;
 float t=x/8.+.5;
 float lateral=p.z-.88*sin(x*.95);
 float d=abs(lateral);
 float light=max(dot(normalize(n),normalize(vec3(-.4,.65,-.7))),0.);
 vec3 c=mix(vec3(.009,.008,.036),vec3(.095,.105,.31),light*light);
 c+=vec3(.13,.18,.45)*stripe(p.y*6.)*.7;
 c+=vec3(.025,.038,.085)*(stripe(p.x*2.)+stripe(p.z*2.));
 float nearMark=length(vec2((t*checkpoints-clamp(round(t*checkpoints),0.,checkpoints))*8./checkpoints,lateral));
 float trail=1.-smoothstep(progress-.015,progress+.015,t);
 vec3 ink=mix(vec3(.35,.6,1.),vec3(1.,.06,.22),trail);
 float a=max(.01,fwidth(d));
 if(abs(x)<4.58){
 c+=ink*(.34*exp(-d*7.)+1.6*(1.-smoothstep(.016,.016+a,d))*(1.-smoothstep(4.,4.18,abs(x))));
 c+=ink*1.6*(1.-smoothstep(.014,.014+a,abs(nearMark-.49)));
 }
 c*=1.-.86*exp(-pow(length(vec2(x-(progress-.5)*8.,lateral))/.38,2.));
 c*=1.-smoothstep(5.,8.,length(p.xz*vec2(.85,1.1)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }
`;
export function Landscape() {
  const ball = useRef<Group>(null);
  const samples = useMemo(() => track(), []);
  const material = useRef<import('three').ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ progress: { value: 0 }, checkpoints: { value: 2 } }), []);
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(18, 16, 112, 88);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position!;
    for (let i = 0; i < pos.count; i++) pos.setY(i, surface(pos.getX(i), pos.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  useFrame(() => {
    if (!ball.current || !material.current) return;
    material.current.uniforms.progress!.value = descent.progress;
    material.current.uniforms.checkpoints!.value = Math.max(1, descent.count - 1);
    const k = descent.progress * 256,
      i = Math.min(255, Math.floor(k));
    const a = samples[i]!,
      b = samples[i + 1]!;
    ball.current.position.lerpVectors(a.pos, b.pos, k - i);
    ball.current.quaternion.slerpQuaternions(a.q, b.q, k - i);
  });
  return (
    <group position={stopPosition('loss')}>
      <mesh geometry={geometry}>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
      <group ref={ball}>
        <mesh>
          <sphereGeometry args={[radius, 40, 24]} />
          <meshStandardMaterial color="#dbe4ff" metalness={0.94} roughness={0.13} envMapIntensity={1.6} />
        </mesh>
        <mesh rotation={[0.65, 0.8, 0]}>
          <torusGeometry args={[radius, 0.015, 6, 48]} />
          <meshBasicMaterial color="#ff396a" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
