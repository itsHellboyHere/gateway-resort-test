// Time of day. Every material shares these uniforms, so light, mist, sky and
// water always agree. Colours are display values (colour management is off).
import * as THREE from 'three';
import { smooth } from './noise.js';

const c = h => new THREE.Color(h);
//            0 dawn        1 morning     2 midday      3 golden      4 dusk        5 night
const KEYS = {
  zenith:   ['#86b4d2', '#4f94c4', '#2f86c8', '#6796bd', '#36457f', '#0b1a40'],
  horizon:  ['#ffe9d6', '#dfeaea', '#d3e8ee', '#f7dcb4', '#e2a7a0', '#2c4674'],
  sun:      ['#ffdcae', '#fff3da', '#fffbee', '#ffd296', '#ffb896', '#b4c9f0'],
  skyLight: ['#d3dcea', '#c3d6e2', '#cfe4ee', '#d3cbc8', '#9a98c4', '#3f5590'],
  bounce:   ['#8c8b70', '#79845f', '#8a9463', '#94805f', '#62536a', '#1a2644'],
  water:    ['#3d9299', '#1f7f86', '#138a94', '#2b6f78', '#263f63', '#081a2e'],
};
const NUMS = {
  sunPower: [2.1, 2.3, 2.6, 2.5, 1.2, .7],
  skyPower: [3, 2.5, 2.6, 2.4, 2.2, 1.6],
  fog:      [.0046, .0034, .0026, .0032, .0038, .0036],
  mist:     [.5, .26, .06, .14, .22, .16],
  lamps:    [.25, 0, 0, .3, 1, 1],
  stars:    [0, 0, 0, 0, .15, 1],
  sunGlow:  [.8, .4, .3, .7, .7, .25],
};
const DIR = [[-.42, .16, -1], [-.75, .55, -.55], [-.35, .95, -.2], [-.9, .5, .12], [-.75, .2, -.8], [.38, .5, -1]]
  .map(v => new THREE.Vector3(...v).normalize());
for (const k in KEYS) KEYS[k] = KEYS[k].map(c);

export const U = {
  uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, .2, -1) }, uSun: { value: c('#fff') },
  uGlow: { value: 1 }, uMist: { value: .5 }, uZenith: { value: c('#58a') }, uHorizon: { value: c('#fca') },
  uWater: { value: c('#266') }, uLamps: { value: 0 }, uStars: { value: 0 },
};
export const fog = new THREE.FogExp2('#fff', .004);
export const sunLight = new THREE.DirectionalLight('#fff', 2);
export const skyLight = new THREE.HemisphereLight('#fff', '#555', 2);

const mixAt = (arr, i, f) => arr[i] + (arr[i + 1] - arr[i]) * f;
export function setTime(t) {
  const i = Math.min(4, Math.max(0, Math.floor(t))), f = smooth(0, 1, t - i);
  const col = (to, k) => to.copy(KEYS[k][i]).lerp(KEYS[k][i + 1], f);
  col(U.uZenith.value, 'zenith'); col(U.uHorizon.value, 'horizon'); col(U.uSun.value, 'sun'); col(U.uWater.value, 'water');
  col(skyLight.color, 'skyLight'); col(skyLight.groundColor, 'bounce');
  sunLight.color.copy(U.uSun.value); fog.color.copy(U.uHorizon.value);
  sunLight.intensity = mixAt(NUMS.sunPower, i, f); skyLight.intensity = mixAt(NUMS.skyPower, i, f);
  fog.density = mixAt(NUMS.fog, i, f); U.uMist.value = mixAt(NUMS.mist, i, f);
  U.uLamps.value = mixAt(NUMS.lamps, i, f); U.uStars.value = mixAt(NUMS.stars, i, f); U.uGlow.value = mixAt(NUMS.sunGlow, i, f);
  U.uSunDir.value.copy(DIR[i]).lerp(DIR[i + 1], f).normalize();
  sunLight.position.copy(U.uSunDir.value).multiplyScalar(100);
}

// Haze that glows toward the sun, plus mist that lies low over the river.
export const HAZE = /* glsl */`
uniform vec3 uSunDir,uSun; uniform float uGlow,uMist;
vec3 hazeColor(vec3 base,vec3 dir){ float s=max(dot(dir,uSunDir),0.); return mix(base,uSun,clamp((pow(s,4.)*.42+pow(s,30.)*.45)*uGlow,0.,1.)); }
float hazeAmount(float dist,float density,float y){ float a=dist*density; float f=1.-exp(-a*a);
  float m=uMist*exp(-max(y,0.)*.075)*(1.-exp(-max(dist-18.,0.)*.011)); return 1.-(1.-f)*(1.-m); }`;
THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
varying float vFogDepth; varying vec3 vFogRay;
#endif`;
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG
vFogDepth=length(mvPosition.xyz); vFogRay=mvPosition.xyz*mat3(viewMatrix);
#endif`;
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; uniform float fogDensity; varying float vFogDepth; varying vec3 vFogRay;
${HAZE}
#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeColor(fogColor,normalize(vFogRay)),hazeAmount(vFogDepth,fogDensity,vFogRay.y+cameraPosition.y));
#endif`;
export function inAir(material) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (s, r) => { Object.assign(s.uniforms, U); before.call(material, s, r); };
  return material;
}

// Surface detail from 3D noise, so nothing needs a texture download.
// amount: light and dark mottling. bump: rough normals. leafy: ragged edges for foliage.
export function detail(material, { scale = 2, amount = .2, bump = 0, leafy = false } = {}) {
  inAir(material); const before = material.onBeforeCompile;
  material.onBeforeCompile = (s, r) => { before.call(material, s, r);
    s.fragmentShader = s.fragmentShader.replace('void main() {', `
      float dh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float dn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+1.),f.x),f.y),f.z);}
      void main() {
      vec3 dp=(vFogRay+cameraPosition)*${scale.toFixed(2)}; float near=1./(1.+vFogDepth*.012); float d1=dn(dp),d2=dn(dp*2.7+5.),d3=dn(dp*6.1);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb*=1.+${(amount * 2).toFixed(2)}*(d1*.45+d2*.35+d3*.2-.5);`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      ${bump ? `normal=normalize(normal+(vec3(d2,dn(dp*2.7+31.),dn(dp*2.7+57.))-.5)*${bump.toFixed(2)}*(.4+near));` : ''}
      ${leafy ? 'if(abs(dot(normalize(vNormal),normalize(vViewPosition)))<(d2*.5+d3*.5)*.95-.12) discard;' : ''}`); };
  material.customProgramCacheKey = () => ['detail', scale, amount, bump, leafy].join(); return material;
}
