import * as THREE from 'three';
import { Kit, paint, person } from './kit.js';
import { PLACE } from './config.js';
import { riverX } from './noise.js';

export function makeRaft() {
  const k = new Kit(), tube = paint('#f3b51b'), floor = paint('#3a4246'), vest = paint('#e2432a'), helm = paint('#f7f7f2'), oar = paint('#d8d2c2'), blade = paint('#c92f22'), skin = paint('#a56a48');
  const path = new THREE.CatmullRomCurve3([[-1.25, .25, 2.1], [-1.35, .1, 0], [-1.2, .3, -2.1], [0, .8, -3.1], [1.2, .3, -2.1], [1.35, .1, 0], [1.25, .25, 2.1], [0, .6, 2.9]].map(p => new THREE.Vector3(...p)), true);
  k.add(tube, new THREE.TubeGeometry(path, 60, .46, 12, true)); k.box(floor, 2.3, .16, 4.8, 0, 0, 0);
  for (const z of [-1.1, .7]) k.rod(tube, .3, 2.3, 0, .32, z, 0, 0, Math.PI / 2, 12);
  [[-1.1, 1.5], [1.1, 1.5], [-1.15, -.1], [1.15, -.1], [-1.05, -1.6], [1.05, -1.6]].forEach(([x, z]) => {
    person(k, skin, vest, x, .55, z, 1, true); k.add(helm, new THREE.SphereGeometry(.205, 14, 8, 0, 6.3, 0, 1.45), x, 1.8, z);
    const q = Math.sign(x); k.rod(oar, .035, 2.1, x + q * .75, 1.0, z - .3, .25, 0, q * .85).box(blade, .3, .6, .05, x + q * 1.6, .28, z - .1, .25, 0, q * .85);
  });
  const g = new THREE.Group(); g.add(k.build()); g.scale.setScalar(1.25); g.rotation.order = 'YXZ';
  // Spray
  const n = 170, seed = new Float32Array(n * 3).map(() => Math.random()), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(seed, 3));
  const time = { value: 0 };
  const spray = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: time },
    vertexShader: `uniform float t; varying float a; void main(){ float l=fract(position.x+t*(.7+position.y*.5)); float s=position.z*6.283; vec3 p=vec3(cos(s)*(1.6+l*2.4),.1+l*(2.6+position.y*2.)-l*l*4.6,sin(s)*(2.8+l*1.6)-.4); a=(1.-l)*.75; vec4 m=modelViewMatrix*vec4(p,1.); gl_PointSize=(40.+90.*position.y)/-m.z*2.; gl_Position=projectionMatrix*m; }`,
    fragmentShader: 'varying float a; void main(){ gl_FragColor=vec4(1.,1.,1.,a*smoothstep(.5,.05,length(gl_PointCoord-.5))); }' }));
  g.add(spray);
  g.userData.update = t => { time.value = t; const z = PLACE.raft + Math.sin(t * .35) * 2.5;
    g.position.set(riverX(z) + Math.sin(t * .5) * 1.3, .35 + Math.sin(t * 1.9) * .28 + Math.sin(t * 3.1) * .12, z);
    g.rotation.set(Math.sin(t * 1.9 + .8) * .14, .5 + Math.sin(t * .6) * .18, Math.sin(t * 1.5) * .11); };
  return g;
}
