import * as THREE from 'three';
import { Kit, paint, glow, onBank, festoon, halo } from './kit.js';
import { U } from './atmosphere.js';
import { PLACE } from './config.js';
import { seeded } from './noise.js';

export function makeMandap() {
  const p = onBank(PLACE.mandap, 27), y = Math.max(p.y, 1.7), g = new THREE.Group(), k = new Kit(), r = seeded(5), ry = -.35;
  const white = paint('#f6efe6'), carpet = paint('#9c1f2e'), silk = paint('#ffd9d2', { side: THREE.DoubleSide }), gold = paint('#d9a441'), marigold = paint('#f59a14'), deep = paint('#e0590f'), rose = paint('#d8365a'), leaf = paint('#3f6a35'), wire = paint('#2a2522'), bulb = glow('#fff2d2', '#ffd993', 1.25), post = paint('#4a3426');
  k.at(p.x, y, p.z, ry);
  k.box(white, 11, .5, 9, 0, .1, 0).box(white, 8.4, .4, 1, 0, 0, 5).box(carpet, 9.4, .06, 7.6, 0, .38, 0).box(carpet, 2.2, .06, 17, 0, .1, 13.5);
  const H = 6.4, F = [marigold, marigold, deep, rose, white];
  const corners = [[-4.4, -3.4], [4.4, -3.4], [4.4, 3.4], [-4.4, 3.4]];
  for (const [x, z] of corners) {
    k.rod(white, .16, H, x, H / 2 + .3, z, 0, 0, 0, 10);
    for (let i = 0; i < 74; i++) { const a = i * .9, q = .26 + r() * .1; k.ball(F[Math.floor(r() * 5)], x + Math.cos(a) * q, .5 + i / 74 * H, z + Math.sin(a) * q); }
    for (let i = 0; i < 34; i++) { const a = r() * 6.3, b = r() * 1.5, q = .75; k.ball(F[Math.floor(r() * 5)], x + Math.cos(a) * Math.sin(b) * q, H + .2 + Math.cos(b) * q * .8, z + Math.sin(a) * Math.sin(b) * q); if (i % 4 == 0) k.ball(leaf, x + Math.cos(a) * .85, H + .1, z + Math.sin(a) * .85); }
  }
  // Draped silk roof and garlands along each edge
  const sheet = new THREE.PlaneGeometry(9, 7, 28, 20).rotateX(-Math.PI / 2), sp = sheet.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i) / 4.5, z = sp.getZ(i) / 3.5; sp.setY(i, H + .5 + (1 - x * x) * (1 - z * z) * 1.5 + Math.sin(sp.getX(i) * 4) * .07); } sheet.computeVertexNormals(); k.add(silk, sheet);
  for (let e = 0; e < 4; e++) {
    const a = corners[e], b = corners[(e + 1) % 4];
    k.rod(gold, .07, Math.hypot(b[0] - a[0], b[1] - a[1]), (a[0] + b[0]) / 2, H + .4, (a[1] + b[1]) / 2, e % 2 ? Math.PI / 2 : 0, 0, e % 2 ? 0 : Math.PI / 2);
    for (let s = 0; s < 3; s++) for (let i = 0; i <= 20; i++) { const t = (s + i / 20) / 3, d = Math.sin(i / 20 * Math.PI) * .95; k.ball(i % 5 == 0 ? white : (s % 2 ? deep : marigold), a[0] + (b[0] - a[0]) * t, H + .3 - d, a[1] + (b[1] - a[1]) * t); }
    if (e != 2) for (let s = 1; s < 12; s++) { const t = s / 12, n = 5 + Math.floor(r() * 6); for (let i = 0; i < n; i++) k.ball(i == n - 1 ? rose : marigold, a[0] + (b[0] - a[0]) * t, H + .1 - i * .3, a[1] + (b[1] - a[1]) * t); }
  }
  // Seats for the couple, fire vessel, aisle chairs
  k.box(gold, 1.3, .7, 1, -1, .75, -1.6).box(gold, 1.3, 1.5, .14, -1, 1.5, -2.05).box(gold, 1.3, .7, 1, 1, .75, -1.6).box(gold, 1.3, 1.5, .14, 1, 1.5, -2.05).box(deep, .9, .4, .9, 0, .6, .6);
  for (let row = 0; row < 5; row++) for (const x of [-5.4, -3.8, -2.2, 2.2, 3.8, 5.4]) { const z = 8.5 + row * 2.1; k.box(white, .85, .1, .85, x, .55, z).box(white, .85, 1, .08, x, 1.05, z + .4); for (const q of [-.36, .36]) k.box(white, .07, .6, .8, x + q, .25, z); if (Math.abs(x) < 3) for (let i = 0; i < 4; i++) k.ball(F[i % 4], x - Math.sign(x) * .55 + (r() - .5) * .3, .95 + (r() - .5) * .3, z + .3 + (r() - .5) * .3); }
  const V = (x, h, z) => new THREE.Vector3(x, h, z), P = [[-8.5, 18], [-8.5, 6], [-8.5, -6], [8.5, -6], [8.5, 6], [8.5, 18]];
  for (const [x, z] of P) k.rod(post, .09, 7.6, x, 3.8, z);
  for (const [a, b, s] of [[0, 1, 1], [1, 2, 1], [2, 3, 1.2], [3, 4, 1], [4, 5, 1], [0, 4, 2], [1, 5, 2], [1, 3, 1.6]]) festoon(k, wire, bulb, V(P[a][0], 7.5, P[a][1]), V(P[b][0], 7.5, P[b][1]), s, 13);
  g.add(k.build());
  const light = new THREE.PointLight('#ffcf9a', 0, 60, 1.05); light.position.set(p.x - 3, y + 6, p.z + 9); g.add(light);
  const h = halo('#ff9d52', 40, .42); h.position.set(p.x, y + 5, p.z - 2); g.add(h);
  g.userData.update = () => { light.intensity = U.uLamps.value * 26; };
  g.userData.focus = new THREE.Vector3(p.x, y, p.z); return g;
}
