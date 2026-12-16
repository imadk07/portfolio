import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sprite, MathUtils, CanvasTexture, Group, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { scrollState } from '../../camera/scrollState';
import { stopPosition } from '../stop';
import { bend, elevation, surface, radius, run } from './path';
import { descent } from './descent';

// Geass emblem by Koveras. See /credits.txt for source and CC BY-SA 3.0 license.
function makeEmblem() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 176;
  const context = canvas.getContext('2d')!;
  context.scale(256 / 222, 176 / 150);
  context.fillStyle = '#ffffff';
  context.fill(
    new Path2D(
      'M 111,147 C 122,124 131,124 139,120 C 164,110 165,93 161,73 C 158,47 197,25 218,1 L 143,36 C 129,44 132,50 134,60 C 140,79 136,87 129,94 C 123,98 110,107 92,94 C 86,88 83,76 87,60 C 89,49 92,43 79,36 L 4,1 C 28,25 64,50 60,73 C 60,93 53,105 82,120 C 92,125 100,123 110,147 z ',
    ),
  );
  const mask = new CanvasTexture(canvas);
  mask.flipY = true;
  return mask;
}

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
 float waypoint=clamp(round(t*checkpoints),0.,checkpoints)/checkpoints;
 float dx=(t-waypoint)*8.;
 float dz=p.z-.88*sin((waypoint-.5)*8.*.95);
 float nearMark=length(vec2(dx,dz));
 float trail=1.-smoothstep(progress-.015,progress+.015,t);
 vec3 ink=mix(vec3(.35,.6,1.),vec3(1.,.06,.22),trail);
 float a=max(.01,fwidth(d));
 if(abs(x)<4.58){
 c+=ink*(.34*exp(-d*7.)+1.6*(1.-smoothstep(.016,.016+a,d))*(1.-smoothstep(4.,4.18,abs(x))));
 c+=ink*1.6*(1.-smoothstep(.014,.014+a,abs(nearMark-.49)));
 }
 c*=1.-.86*exp(-pow(length(vec2(x-(progress-.5)*8.,lateral))/.38,2.));
 float fade=1.-smoothstep(5.35,8.,length(p.xz*vec2(.9,1.1)));
 gl_FragColor=vec4(c,fade);
 #include <colorspace_fragment>
 }
`;
export function Landscape() {
  const terrain = useRef<Group>(null);
  const ball = useRef<Group>(null);
  const samples = useMemo(() => track(), []);
  const material = useRef<import('three').ShaderMaterial>(null);
  const mask = useMemo(() => makeEmblem(), []);
  useEffect(() => () => mask.dispose(), [mask]);
  const sigil = useRef<Sprite>(null);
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
    if (terrain.current) {
      terrain.current.visible = scrollState.station < 3 || (scrollState.station === 3 && scrollState.travel < 0.46);
      if (!terrain.current.visible) return;
    }
    if (!ball.current || !material.current) return;
    material.current.uniforms.progress!.value = descent.progress;
    material.current.uniforms.checkpoints!.value = Math.max(1, descent.count - 1);
    const k = descent.progress * 256,
      i = Math.min(255, Math.floor(k));
    const a = samples[i]!,
      b = samples[i + 1]!;
    ball.current.position.lerpVectors(a.pos, b.pos, k - i);
    ball.current.quaternion.slerpQuaternions(a.q, b.q, k - i);
    // The emblem faces the viewer at the front of a stop, independent of the ball's roll.
    if (sigil.current) {
      const step = descent.progress * Math.max(1, descent.count - 1);
      const arrival = 1 - MathUtils.smoothstep(Math.abs(step - Math.round(step)), 0.035, 0.23);
      sigil.current.visible = arrival > 0;
      sigil.current.position.copy(ball.current.position);
      sigil.current.material.opacity = 0.9 * arrival;
    }
  });
  return (
    <group ref={terrain} position={stopPosition('loss')}>
      <mesh geometry={geometry}>
        <shaderMaterial
          ref={material}
          transparent
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
      <sprite ref={sigil} renderOrder={4} center={[0.5, 2.46]} scale={[0.47, 0.318, 1]}>
        <spriteMaterial
          map={mask}
          color="#ff466f"
          transparent
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
        />
      </sprite>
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
