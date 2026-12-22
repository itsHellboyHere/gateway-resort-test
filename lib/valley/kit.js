// Small building kit: collect boxes, tubes and so on by material, then merge to one mesh each.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inAir, detail, U } from './atmosphere.js';
import { ground, riverX } from './noise.js';

export const paint = (color, o = {}) => detail(new THREE.MeshLambertMaterial({ color, ...o }), { scale: 3, amount: .1 });
// Windows and bulbs: lit by the time of day.
export function glow(day, night, power = 1) {
  const m = inAir(new THREE.MeshBasicMaterial({ color: day }));
  const base = m.onBeforeCompile, n = new THREE.Color(night);
  m.onBeforeCompile = (s, r) => { base(s, r); s.uniforms.uNight = { value: n };
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uNight; uniform float uLamps;\nvoid main() {').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uNight*${power.toFixed(2)},uLamps);`); };
  m.customProgramCacheKey = () => 'glow' + night + power; return m;
}
export class Kit {
  constructor() { this.parts = new Map(); this.balls = []; this.base = new THREE.Matrix4(); }
  at(x, y, z, ry = 0) { this.base.makeRotationY(ry).setPosition(x, y, z); return this; }
  add(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)).applyMatrix4(this.base);
    if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(g); return this;
  }
  box(mat, w, h, d, x, y, z, rx, ry, rz) { return this.add(mat, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz); }
  rod(mat, r, h, x, y, z, rx, ry, rz, n = 7) { return this.add(mat, new THREE.CylinderGeometry(r, r, h, n), x, y, z, rx, ry, rz); }
  // Flowers: one small ball drawn many times, so a thousand cost about as much as one.
  ball(material, x, y, z) { this.balls.push([material.color, new THREE.Matrix4().makeTranslation(x, y, z).premultiply(this.base)]); return this; }
  build(radius = .19) {
    const g = new THREE.Group(); for (const [m, list] of this.parts) g.add(new THREE.Mesh(mergeGeometries(list), m));
    if (this.balls.length) {
      const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(radius, 1), paint('#ffffff'), this.balls.length);
      this.balls.forEach(([c, m], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, c); }); mesh.frustumCulled = false; g.add(mesh);
    }
    return g;
  }
}
export const onBank = (z, d) => { const x = riverX(z) + d; return new THREE.Vector3(x, ground(x, z), z); };
// A sagging string of bulbs between two points.
export function festoon(kit, wire, bulb, a, b, sag, n) {
  let prev = a; const s = new THREE.SphereGeometry(.085, 7, 6);
  for (let i = 1; i <= n; i++) {
    const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(Math.PI * t) * sag;
    const d = p.clone().sub(prev), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    const mid = prev.clone().add(p).multiplyScalar(.5); kit.rod(wire, .02, d.length(), mid.x, mid.y, mid.z, q.x, q.y, q.z, 3);
    if (i < n) kit.add(bulb, s, p.x, p.y - .16, p.z); prev = p;
  }
}
export function halo(color, size, power = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...U, c: { value: new THREE.Color(color) }, k: { value: power } },
    vertexShader: 'varying vec2 u; void main(){ u=uv-.5; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.); p.xy+=position.xy; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float k,uLamps; void main(){ float d=max(0.,1.-length(u)*2.); gl_FragColor=vec4(c*d*d*d*k*uLamps,1.); }' }));
  m.renderOrder = 6; return m;
}
export function person(kit, skin, cloth, x, y, z, s = 1, seated = false) {
  const h = seated ? .55 : 1.0; kit.add(cloth, new THREE.CapsuleGeometry(.24 * s, h * s, 3, 8), x, y + (h / 2 + .24) * s, z);
  kit.add(skin, new THREE.SphereGeometry(.17 * s, 14, 10), x, y + (h + .66) * s, z);
  for (const q of [-1, 1]) kit.add(cloth, new THREE.CapsuleGeometry(.075 * s, .5 * s, 3, 6), x + q * .27 * s, y + (h * .62 + .24) * s, z - .14 * s, .7, 0, q * .22);
}
