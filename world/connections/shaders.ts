// The connection network's shaders, and the per-frame uniforms that move the signal front along it.
import { MathUtils } from 'three';
import { scrollState } from '../camera/scrollState';
import { descent } from '../stops/loss/descent';
import { signalAt } from '../signal';
import type { ConnectionUniforms } from './geometry';

export const vertex = `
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
export const fragment = `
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

/** Damps the signal front toward the scroll position (it jumps when more than one stop away) and sets the rest. */
export function updateUniforms(u: ConnectionUniforms, time: number, density: number, phone: boolean, dt: number) {
  const { station, travel } = scrollState;
  const goal = signalAt(station, travel, descent.progress);
  // Match StopCamera during the close chase, including its release into Projects.
  const rate = station === 1 ? 14 - 10 * MathUtils.smoothstep(travel, 0.76, 1) : 6;
  u.front.value = Math.abs(goal - u.front.value) > 1 ? goal : MathUtils.damp(u.front.value, goal, rate, dt);
  u.density.value = density;
  u.phone.value = phone ? 1 : 0;
  u.breath.value = Math.sin(time * 2);
}
