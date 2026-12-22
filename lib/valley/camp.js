// Bonfire on the river sand.
import * as THREE from 'three';
import { Kit, paint, onBank, halo, person } from './kit.js';
import { U } from './atmosphere.js';
import { PLACE } from './config.js';

export function makeCamp() {
  const p = onBank(PLACE.camp, 23), g = new THREE.Group(), k = new Kit(); g.position.copy(p);
  const log = paint('#4d3423'), stone = paint('#77706a'), skin = paint('#9a6544'), cl = ['#8c2f39', '#2e5a68', '#d0a24a', '#5c4a72', '#c8c0b0'].map(c => paint(c));
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; k.rod(log, .16, 2.6, Math.cos(a) * .55, .85, Math.sin(a) * .55, Math.sin(a) * -.62, 0, Math.cos(a) * .62); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; k.add(stone, new THREE.IcosahedronGeometry(.32, 0), Math.cos(a) * 1.6, .1, Math.sin(a) * 1.6, i, i, 0); }
  [[-2.5, 5.2], [-1.35, 5], [.2, 5.3], [1.5, 5.1], [2.75, 5], [3.7, 5.3]].forEach(([a, r], i) => {
    const x = Math.cos(a) * r, z = Math.sin(a) * r; k.rod(log, .36, 2.5, x, .36, z, 0, -a + Math.PI / 2, Math.PI / 2, 10);
    person(k, skin, cl[i % 5], x + .4, .55, z, 1, true); if (i % 2 == 0) person(k, skin, cl[(i + 2) % 5], x - .4, .55, z + .15, .95, true);
  });
  g.add(k.build());
  const flame = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: U,
    vertexShader: 'varying vec2 u; void main(){ u=uv; vec4 m=modelViewMatrix*vec4(0.,position.y,0.,1.); m.x+=position.x; gl_Position=projectionMatrix*m; }',
    fragmentShader: `varying vec2 u; uniform float uTime,uLamps; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){ vec2 q=vec2((u.x-.5)*2.,u.y); float f=n(vec2(q.x*2.6,q.y*2.4-uTime*2.6))*.6+n(vec2(q.x*6.,q.y*5.-uTime*4.4))*.4; q.x+=(f-.5)*.7*q.y; float w=.62*pow(1.-q.y,.75)*smoothstep(-.05,.16,q.y); float a=smoothstep(w,w*.15,abs(q.x))*smoothstep(1.,.35,q.y+f*.42); 
      gl_FragColor=vec4(mix(vec3(1.,.28,.04),vec3(1.,.86,.46),smoothstep(.25,.95,a*(1.15-q.y)))*a*(.25+.95*uLamps),1.); }` });
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5).translate(0, 2.6, 0), flame); fire.renderOrder = 8; g.add(fire);
  const n = 90, s = new Float32Array(n * 3).map(() => Math.random()), eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(s, 3));
  const embers = new THREE.Points(eg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: 'uniform float uTime,uLamps; varying float a; void main(){ float l=fract(position.x+uTime*(.09+position.y*.12)); vec3 p=vec3((position.z-.5)*1.4+sin(l*9.+position.y*20.)*l*1.6,1.5+l*11.,(position.y-.5)*1.4+cos(l*7.+position.x*30.)*l*1.4); a=(1.-l)*uLamps; vec4 m=modelViewMatrix*vec4(p,1.); gl_PointSize=(60.+60.*position.z)/-m.z*1.6; gl_Position=projectionMatrix*m; }',
    fragmentShader: 'varying float a; void main(){ gl_FragColor=vec4(vec3(1.,.55,.18)*a*smoothstep(.5,.0,length(gl_PointCoord-.5))*1.4,1.); }' }));
  embers.frustumCulled = false; embers.renderOrder = 8; g.add(embers);
  const light = new THREE.PointLight('#ff8a3a', 0, 46, 1.1); light.position.set(0, 2.6, 0); g.add(light);
  const h = halo('#ff7a2c', 26, .55); h.position.y = 2.5; g.add(h);
  g.userData.update = t => { light.intensity = U.uLamps.value * (17 + Math.sin(t * 11) * 1.6 + Math.sin(t * 17.3) * 1.4); };
  g.userData.focus = p.clone(); return g;
}
