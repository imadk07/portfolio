// The loss landscape's shader: a dark contour surface with the descent path, lit behind the ball and marked at
// each project checkpoint. The path's run and bend come from path.ts, so the drawn path matches the ball's.
import { PATH_GLSL } from './path';

export const vertexShader = `
 varying vec3 p;
 varying vec3 n;
 void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
export const fragmentShader = `
 varying vec3 p;
 varying vec3 n;
 uniform float progress, checkpoints, reveal, arrival;
${PATH_GLSL}
 float stripe(float v){return 1.-smoothstep(0.,max(fwidth(v)*1.15,.001),abs(fract(v+.5)-.5));}
 void main(){
 float x=p.x;
 float t=x/RUN+.5;
 float lateral=p.z-bend(x);
 float d=abs(lateral);
 float light=max(dot(normalize(n),normalize(vec3(-.4,.65,-.7))),0.);
 vec3 c=mix(vec3(.009,.008,.036),vec3(.095,.105,.31),light*light);
 c+=vec3(.13,.18,.45)*stripe(p.y*6.)*.7;
 c+=vec3(.025,.038,.085)*(stripe(p.x*2.)+stripe(p.z*2.));
 float a=max(.01,fwidth(d));
 if(abs(x)<4.58){
 float waypoint=clamp(round(t*checkpoints),0.,checkpoints)/checkpoints;
 float dx=(t-waypoint)*RUN;
 float dz=p.z-bend((waypoint-.5)*RUN);
 float nearMark=length(vec2(dx,dz));
 float trail=1.-smoothstep(progress-.015,progress+.015,t);
 vec3 ink=mix(vec3(.35,.6,1.),vec3(1.,.06,.22),trail);
 c+=ink*(.34*exp(-d*7.)+1.6*(1.-smoothstep(.016,.016+a,d))*(1.-smoothstep(4.,4.18,abs(x))));
 if(arrival>0. && waypoint==0.){
   float rim=abs(nearMark-.49);
   c+=arrival*vec3(1.,.065,.17)*(.45*exp(-rim*8.)+1.35*(1.-smoothstep(.02,.02+a,rim)));
 }
 c+=ink*1.6*(1.-smoothstep(.014,.014+a,abs(nearMark-.49)));
 }
 vec2 offset=vec2(x-(progress-.5)*RUN,lateral)/.38;
 c*=1.-.86*exp(-dot(offset,offset));
 float fade=1.-smoothstep(5.35,8.,length(p.xz*vec2(.9,1.1)));
 gl_FragColor=vec4(c,fade*reveal);
 #include <colorspace_fragment>
 }
`;
