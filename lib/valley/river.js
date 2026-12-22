import * as THREE from 'three';
import { U, HAZE, fog } from './atmosphere.js';
import { PLACE } from './config.js';

export function makeRiver() {
  const g = new THREE.PlaneGeometry(110, 860, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -270);
  const uniforms = { ...U, fogColor: { value: fog.color }, uDensity: { get value() { return fog.density; } }, uRapid: { value: PLACE.raft } };
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms,
    vertexShader: 'varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: `varying vec3 w; uniform float uTime,uDensity,uRapid,uStars,uLamps; uniform vec3 uWater,uZenith,uHorizon,fogColor; ${HAZE}
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float rx(float z){return 12.*sin(z*.013)+5.*sin(z*.031+1.);}
      float wave(vec2 p){ return n(p*vec2(.55,.3)+vec2(0.,-uTime*.9))*.6+n(p*vec2(1.3,.8)+vec2(uTime*.12,-uTime*1.7))*.3+n(p*vec2(3.2,2.1)+vec2(-uTime*.2,-uTime*2.6))*.14; }
      void main(){
        vec2 p=vec2(w.x-rx(w.z),w.z); float dist=length(w-cameraPosition); vec3 V=normalize(w-cameraPosition);
        float rapid=exp(-pow((w.z-uRapid)/30.,2.)); float e=.12; float a=wave(p),b=wave(p+vec2(e,0)),c=wave(p+vec2(0,e));
        float amp=mix(.16,.5,rapid)/(1.+dist*.012); vec3 N=normalize(vec3((a-b)/e*amp,1.,(a-c)/e*amp));
        float F=pow(1.-max(dot(-V,N),0.),4.); F=.05+.8*F; vec3 R=reflect(V,N); R.y=abs(R.y);
        vec3 sky=hazeColor(mix(uHorizon,uZenith,1.-exp(-R.y*3.)),normalize(R)); 
        // forested banks darken the reflection at the edges
        float edge=smoothstep(5.,14.,abs(p.x)); sky*=mix(1.,.62,edge*(1.-uStars*.4));
        float shallow=smoothstep(4.5,11.5,abs(p.x)+n(p*.25)*3.);
        vec3 body=mix(uWater,mix(uWater*1.25+vec3(.07,.09,.05),uHorizon*.55,.18),shallow); body*=.82+a*.42;
        vec3 col=mix(body,sky,F); col+=uSun*pow(max(dot(R,uSunDir),0.),220.)*1.5*uGlow+uSun*pow(max(dot(R,uSunDir),0.),24.)*.16*uGlow;
        vec2 q=p+vec2(n(p*.7+vec2(0.,-uTime))*1.6,0.); float streak=n(q*vec2(1.7,.55)+vec2(0.,-uTime*2.))*.42+n(q*vec2(4.6,1.9)+vec2(0.,-uTime*3.8))*.3+n(q*vec2(11.,5.)+vec2(0.,-uTime*7.))*.18+n(q*vec2(24.,13.)+vec2(0.,-uTime*12.))*.1;
        float foam=smoothstep(.62-rapid*.12,.78-rapid*.06,streak)*(rapid*.9+.14)+smoothstep(9.6,11.8,abs(p.x)+streak*1.8)*.3*(1.-smoothstep(12.5,13.5,abs(p.x)));
        vec3 lit=mix(uHorizon,vec3(1.),.6)*(1.-uStars*.72); col=mix(col,lit,clamp(foam,0.,.92));
        col=mix(col,hazeColor(fogColor,V),hazeAmount(dist,uDensity,0.)); gl_FragColor=vec4(col,1.); }` }));
}
