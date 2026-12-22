import * as THREE from 'three';
import { Kit, paint, glow, onBank, festoon, halo } from './kit.js';
import { U, HAZE, fog } from './atmosphere.js';
import { PLACE } from './config.js';

export function makePool() {
  const p = onBank(PLACE.pool, 44), y = 2.0, g = new THREE.Group(), k = new Kit();
  const slab = paint('#d9d2c4'), coping = paint('#46535a'), wood = paint('#a86d42'), cloth = paint('#f7f4ec'), post = paint('#5a3b28'), wire = paint('#2a2522'), bulb = glow('#fff2d2', '#ffd48a', 1.2), umb = paint('#e79a2a');
  k.at(p.x, y, p.z, .18);
  k.box(slab, 34, .5, 24, 0, .0, 0);
  k.box(coping, 21.4, .5, .7, 0, .2, 6.2).box(coping, 21.4, .5, .7, 0, .2, -6.2).box(coping, .7, .5, 11.8, 10.4, .2, 0).box(coping, .7, .5, 11.8, -10.4, .2, 0);
  for (let i = 0; i < 5; i++) { const x = -8 + i * 4; k.box(wood, 1.3, .16, 2.6, x, .7, -9).box(cloth, 1.2, .16, 1.7, x, .84, -8.6).box(cloth, 1.2, .16, 1.2, x, 1.14, -9.85, .6); for (const q of [-.5, .5]) k.box(wood, .1, .5, 2.2, x + q, .45, -9); }
  for (const x of [-6, 2]) k.rod(post, .06, 3.4, x, 1.9, -9.2).add(umb, new THREE.ConeGeometry(2.1, .9, 8), x, 3.7, -9.2);
  const V = (x, h, z) => new THREE.Vector3(x, h, z), posts = [[-15, -11], [0, -11], [15, -11], [15, 11]];
  for (const [x, z] of posts) k.rod(post, .1, 5.6, x, 2.8, z);
  for (let i = 0; i < 3; i++) festoon(k, wire, bulb, V(posts[i][0], 5.5, posts[i][1]), V(posts[i + 1][0], 5.5, posts[i + 1][1]), 1.2, 12);
  g.add(k.build());
  const water = new THREE.Mesh(new THREE.PlaneGeometry(20.6, 12).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { ...U, fogColor: { value: fog.color }, uDensity: { get value() { return fog.density; } } },
    vertexShader: 'varying vec2 u; varying vec3 w; void main(){ u=position.xz; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: `varying vec2 u; varying vec3 w; uniform float uTime,uLamps,uDensity; uniform vec3 uHorizon,uZenith,fogColor; ${HAZE}
      float caustic(vec2 p){ vec2 i=p; float c=1.,t=uTime*.5; for(int n=0;n<4;n++){ float k=t*(1.-3.5/float(n+1)); i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x)); c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005))); } c=1.17-pow(c/4.,1.4); return pow(abs(c),8.); }
      void main(){ vec3 V=normalize(w-cameraPosition); float ca=min(caustic(mod(u*.75,6.283)-250.),1.); vec3 N=normalize(vec3(sin(u.x*2.+uTime)*.03,1.,cos(u.y*2.3+uTime*1.2)*.03));
        float F=.04+.7*pow(1.-max(dot(-V,N),0.),4.); vec3 body=mix(vec3(.05,.50,.60),vec3(.08,.62,.78),uLamps)+ca*vec3(.35,.45,.4)*.5;
        float l=0.; for(int i=0;i<4;i++) l+=exp(-length(u-vec2(-7.5+float(i)*5.,-5.2))*.55); body+=vec3(.6,.85,.8)*l*uLamps;
        vec3 R=reflect(V,N); vec3 c=mix(body,hazeColor(mix(uHorizon,uZenith,1.-exp(-abs(R.y)*3.)),R),F); float d=length(w-cameraPosition);
        c=mix(c,hazeColor(fogColor,V),hazeAmount(d,uDensity,w.y)*.8); gl_FragColor=vec4(c,1.); }` }));
  water.position.set(p.x, y + .36, p.z); water.rotation.y = .18; g.add(water);
  const light = new THREE.PointLight('#5fd8ff', 0, 40, 1.1); light.position.set(p.x, y + 4, p.z); g.add(light);
  const h = halo('#ffbe6b', 34, .35); h.position.set(p.x, y + 5, p.z - 10); g.add(h);
  g.userData.update = () => { light.intensity = U.uLamps.value * 14; };
  g.userData.focus = new THREE.Vector3(p.x, y, p.z); return g;
}
