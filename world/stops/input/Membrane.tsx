import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BackSide, MathUtils, type Mesh, type SphereGeometry, type ShaderMaterial } from 'three';
import { scrollState } from '../../camera/scrollState';

// Only the distant inside wall is visible. The exterior is the GLB neuron itself.
const terminal = [-2.2, 4.45, 5.5] as const;
const vertexShader = `
varying vec3 surface;
void main(){
  surface = normal;
  vec4 p = modelMatrix * vec4(position,1.);

  gl_Position = projectionMatrix * viewMatrix * p;
}`;

// The far side becomes the interior. Curves are evaluated on the sphere so
// they stay anchored as the camera banks. No screen texture or refraction pass.
const fragmentShader = `
varying vec3 surface;
uniform float strength, clockTime;

void main(){
  vec3 n=normalize(surface);
  vec3 axis=vec3(0.,0.,-1.);
  float r=1.-dot(n,axis);
  float drift=sin(5.*n.y+3.*n.z+clockTime*.22);
  float d=r+.019*drift+.008*sin(10.*n.z-7.*n.y);
  float arc=abs(d-.116);
  float thread=1.-smoothstep(.0,.003,arc);
  float haze=1./(1.+arc*55.);
  float vein=1.-smoothstep(.0,.0017,abs(d-.132+.014*sin(12.*n.y+clockTime*.15)));

  float glow=.45+.4*drift;
  vec3 red=vec3(1.,.045,.126);
  vec3 interior=red*(.18*haze+.41*thread+.14*vein)*glow
    +vec3(.036,.026,.105)*smoothstep(.026,.19,r);
  gl_FragColor=vec4(interior,strength);
}`;

export function Membrane() {
  const ref = useRef<Mesh<SphereGeometry, ShaderMaterial>>(null);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const { station, travel } = scrollState;
    const t = station + travel;
    mesh.visible = t > 0.61 && t < 1.32;
    if (!mesh.visible) return;
    const uniforms = mesh.material.uniforms;
    uniforms.strength!.value = MathUtils.smoothstep(t, 0.61, 0.72) * (1 - MathUtils.smoothstep(t, 1, 1.32));
    uniforms.clockTime!.value = clock.elapsedTime;
  });
  return (
    <mesh ref={ref} position={terminal} renderOrder={-1}>
      <sphereGeometry args={[17, 32, 20]} />
      <shaderMaterial
        transparent
        forceSinglePass
        depthWrite={false}
        blending={AdditiveBlending}
        side={BackSide}
        uniforms={{ strength: { value: 0 }, clockTime: { value: 0 } }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
