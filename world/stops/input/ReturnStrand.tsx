import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  CatmullRomCurve3,
  MathUtils,
  Vector3,
  type Mesh,
  type TubeGeometry,
  type ShaderMaterial,
} from 'three';
import { scrollState } from '../../camera/scrollState';
import { STOPS } from '../../stations';

// Curl around the outside of the input fan from its right terminal to the output core.
const path = new CatmullRomCurve3([
  new Vector3(2.2, 4.45, 5.5),
  new Vector3(4.45, 4.52, 7.44),
  new Vector3(5.03, 3.64, 11.3),
  new Vector3(4.45, 2.24, 14.15),
  new Vector3(...STOPS[4]!.position).add(new Vector3(0.47, 0.41, -0.46)),
]);
export function ReturnStrand() {
  const ref = useRef<Mesh<TubeGeometry, ShaderMaterial>>(null);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const { station, travel } = scrollState;
    const smooth = MathUtils.smoothstep;
    const strength =
      station === 0
        ? smooth(travel, 0.12, 0.24) * (1 - smooth(travel, 0.39, 0.54))
        : smooth(station + travel, 3.23, 3.64);
    mesh.visible = strength > 0;
    if (!mesh.visible) return;
    mesh.material.uniforms.opacity!.value = strength;
    mesh.material.uniforms.head!.value = ((clock.elapsedTime * 0.23) % 1.2) - 0.1;
  });
  return (
    <mesh ref={ref}>
      <tubeGeometry args={[path, 56, 0.009, 5, false]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        uniforms={{ opacity: { value: 0 }, head: { value: 0 } }}
        vertexShader={`varying float along;
 void main(){along=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`varying float along;
 uniform float opacity,head;
 void main(){
 float pulse=1.-smoothstep(.0,.072,abs(along-head));
 gl_FragColor=vec4(vec3(.75,.055,.14)+vec3(3.,.63,.7)*pulse,opacity);
 }`}
      />
    </mesh>
  );
}
