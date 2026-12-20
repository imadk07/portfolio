import { BufferGeometry, Float32BufferAttribute, Vector3, type Curve } from 'three';

// One ribbon with a soft edge. Both offsets share the actual arc-length
// sample, so the luminous centre cannot cut corners ahead of the camera.
export function fibreGeometry(curve: Curve<Vector3>) {
  const vertices: number[] = [],
    directions: number[] = [],
    coords: number[] = [],
    indices: number[] = [];
  const count = 192;
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    vertices.push(p.x, p.y, p.z, p.x, p.y, p.z);
    directions.push(t.x, t.y, t.z, t.x, t.y, t.z);
    coords.push(1 + u, -1, 1 + u, 1);
    const k = i * 2;
    if (i) indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
  }
  return new BufferGeometry()
    .setIndex(indices)
    .setAttribute('position', new Float32BufferAttribute(vertices, 3))
    .setAttribute('direction', new Float32BufferAttribute(directions, 3))
    .setAttribute('uv', new Float32BufferAttribute(coords, 2));
}

export const fibreVertex = `
attribute vec3 direction;
varying vec3 ribbon;
uniform float front;
void main(){
  vec3 p=(modelViewMatrix*vec4(position,1.)).xyz;
  vec3 t=mat3(modelViewMatrix)*direction;
  vec3 side=cross(t,p);
  float depth=-p.z;
  float pulse=1.-smoothstep(0.,.045,abs(front-uv.x));
  float radius=clamp(.046*depth,.035,.115)*(.85+.42*pulse);
  p+=side*inversesqrt(max(.000001,dot(side,side)))*radius*uv.y;
  ribbon=vec3(uv,smoothstep(.32,.92,depth)*(1.-smoothstep(9.,17.,depth)));
  gl_Position=projectionMatrix*vec4(p,1.);
}`;

export const fibreFragment = `
varying vec3 ribbon;
uniform float front;
void main(){
  float delta=front-ribbon.x;
  float x=abs(ribbon.y);
  float hot=1.-smoothstep(0.,.022,abs(delta));
  float wake=smoothstep(-.03,.02,delta)*(1.-smoothstep(0.,.21,delta));
  float core=1.-smoothstep(.045,.11+hot*.16,x);
  float halo=(1.-x)*(1.-x);
  float appear=smoothstep(1.,1.12,front)*(1.-smoothstep(1.87,2.,front));
  vec3 rose=vec3(1.,.017,.079);
  vec3 light=rose*(core*(.92+wake)+halo*(.25+.55*hot+.2*wake));
  light+=vec3(1.6,1.17,.99)*core*(.09+.16*wake+1.8*hot);
  gl_FragColor=vec4(light,appear*ribbon.z);
  #include <colorspace_fragment>
}`;
