import * as THREE from 'three';
import { detail } from './atmosphere.js';
import { ground, riverX, noise, fbm, smooth, seeded, breather } from './noise.js';
import { PLACE, SMALL } from './config.js';

// Areas kept clear of trees so buildings and camera have room.
const clear = (x, z) => { const d = x - riverX(z); return (d > (z > -45 ? -40 : -24) && d < 72) || (z > 20 && Math.abs(d) < 60); };

export async function makeTerrain() {
  const rest = breather();
  const W = 560, L = 860, nx = SMALL ? 130 : 200, nz = SMALL ? 200 : 310;
  const g = new THREE.PlaneGeometry(W, L, nx, nz).rotateX(-Math.PI / 2).translate(0, 0, -270);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const stone = new THREE.Color('#b8ab92'), sand = new THREE.Color('#cdbb97'), wet = new THREE.Color('#6d6a58'),
    lawn = new THREE.Color('#6f9440'), forest = new THREE.Color('#2f4a2a'), rock = new THREE.Color('#8b7d68');
  for (let i = 0; i < p.count; i++) {
    if (i % 400 === 0) await rest();
    const z = p.getZ(i); let x = p.getX(i); x = Math.sign(x) * Math.pow(Math.abs(x) / 280, 1.5) * 280 + riverX(z); // denser near the river
    const y = ground(x, z), d = x - riverX(z), a = Math.abs(d); p.setXYZ(i, x, y, z);
    c.copy(wet).lerp(stone, smooth(10.5, 15, a)).lerp(sand, noise(x * .3, z * .3) * .6 * smooth(12, 18, a));
    if (d > 0) c.lerp(lawn, smooth(27, 32, d + noise(z * .15, 2) * 7)); 
    c.lerp(forest, d > 0 ? smooth(62, 78, d) : smooth(17, 25, -d));
    c.lerp(rock, smooth(.66, .8, fbm(x * .02, z * .02 + 40, 4)) * smooth(40, 90, y));
    c.multiplyScalar(.86 + noise(x * .8, z * .8) * .28); c.toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, detail(new THREE.MeshLambertMaterial({ vertexColors: true }), { scale: 1.6, amount: .3, bump: .35 }));
}

export async function makeForest() {
  const rest = breather();
  const r = seeded(42), group = new THREE.Group(), count = SMALL ? 5200 : 12500;
  // Broadleaf crown: a lumpy ball, dark underneath, lit on top.
  const crown = new THREE.IcosahedronGeometry(1, 1), p = crown.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .84 + noise(x * 2.6 + 9, y * 2.6 + z * 2.1) * .3;
    p.setXYZ(i, x * k, y * k * 1.12, z * k); const s = .38 + .62 * smooth(-.7, .75, y) ; col.push(s, s, s);
  }
  crown.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // Smooth ball normals keep the crown soft.
  crown.setAttribute('normal', new THREE.IcosahedronGeometry(1, 1).attributes.position);
  const trees = new THREE.InstancedMesh(crown, detail(new THREE.MeshLambertMaterial({ vertexColors: true }), { scale: 2.1, amount: .4, bump: 1.7, leafy: true }), count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color();
  const tones = ['#3f6b34', '#56803a', '#2f5a35', '#6b8a3d', '#47733f', '#7d8f45'].map(t => new THREE.Color(t));
  let i = 0, guard = 0;
  while (i < count && guard++ < count * 9) {
    if (guard % 400 === 0) await rest();
    const z = 95 - r() * 760, side = r() < .5 ? -1 : 1, d = side > 0 ? 68 + Math.pow(r(), 1.35) * 170 : 20 + Math.pow(r(), 1.35) * 190;
    const x = riverX(z) + side * d; if (clear(x, z) || noise(x * .035, z * .035) < .2) continue;
    const h = 1.9 + r() * r() * 3.4; v.set(x, ground(x, z) + h * .72, z); s.set(h * (.85 + r() * .4), h * (.95 + r() * .55), h * (.85 + r() * .4));
    m.compose(v, q.setFromEuler(e.set(0, r() * 6.28, (r() - .5) * .2)), s); trees.setMatrixAt(i, m);
    trees.setColorAt(i, c.copy(tones[Math.floor(r() * 6)]).multiplyScalar(.8 + r() * .45)); i++;
  }
  trees.count = i; trees.frustumCulled = false; group.add(trees);

  // River boulders and pebble bank.
  const rock = new THREE.IcosahedronGeometry(1, 2), rp = rock.attributes.position;
  for (let k = 0; k < rp.count; k++) { const f = .82 + noise(rp.getX(k) * 1.4 + 4, rp.getY(k) * 1.4 + rp.getZ(k)) * .36; rp.setXYZ(k, rp.getX(k) * f, rp.getY(k) * f * .66, rp.getZ(k) * f); }
  rock.setAttribute('normal', new THREE.IcosahedronGeometry(1, 2).attributes.position); // river-worn, so round
  const n = SMALL ? 800 : 2100, rocks = new THREE.InstancedMesh(rock, detail(new THREE.MeshLambertMaterial(), { scale: 2.6, amount: .3, bump: .5 }), n);
  for (let k = 0; k < n; k++) {
    if (k % 400 === 0) await rest();
    const z = 90 - r() * 680, side = r() < .5 ? -1 : 1, d = 10.5 + Math.pow(r(), 1.8) * 13, x = riverX(z) + side * d;
    const site = side > 0 && [PLACE.mandap + 6, PLACE.camp].some(c => Math.abs(z - c) < 27);
    const big = !site && r() < .05, h = site && d > 14 ? .001 : big ? .8 + r() * 1.1 : .12 + r() * .42;
    m.compose(v.set(x, Math.max(ground(x, z), -.4) + h * .15, z), q.setFromEuler(e.set(r(), r() * 6, r())), s.setScalar(h));
    rocks.setMatrixAt(k, m); rocks.setColorAt(k, c.set(['#b9b1a0', '#a19a8c', '#cbc3b3', '#8e8a83'][Math.floor(r() * 4)]));
  }
  rocks.frustumCulled = false; group.add(rocks);
  return group;
}
