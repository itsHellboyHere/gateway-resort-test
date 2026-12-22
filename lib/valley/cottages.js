// The two-storey red timber cottages with white railings, after the real ones.
import * as THREE from 'three';
import { Kit, paint, glow, onBank } from './kit.js';
import { PLACE } from './config.js';

function planks() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#a5472c'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${i % 3 ? '60,16,6' : '255,180,140'},${.05 + (i * 7 % 5) * .025})`; x.fillRect(i * 16, 0, 16, 256); x.fillStyle = 'rgba(40,10,4,.55)'; x.fillRect(i * 16, 0, 1.6, 256); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
let M;
const mats = () => M ??= { wall: paint('#fff', { map: planks() }), roof: paint('#4a4d50'), trim: paint('#2e2623'), white: paint('#eef0ee'), door: paint('#c98d4e'), base: paint('#b9aea0'), deck: paint('#9a6a45'), pane: glow('#b9cdd2', '#ffc877', 1), curtain: paint('#e9e4d6') };

export function cottage(k, pos, ry) {
  const m = mats(), W = 13, D = 8, E = 6.8, P = 10; k.at(pos.x, pos.y, pos.z, ry);
  const s = new THREE.Shape([[-W / 2, 0], [W / 2, 0], [W / 2, E], [0, P], [-W / 2, E]].map(a => new THREE.Vector2(...a)));
  const body = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }); const uv = body.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .28, uv.getY(i) * .28);
  k.add(m.wall, body, 0, .7, -D).box(m.base, W + .6, 1.1, D + 2.8, 0, .15, -D / 2 + 1.1);
  const a = Math.atan2(P - E, W / 2), len = Math.hypot(W / 2, P - E) + 1.1;
  for (const q of [-1, 1]) {
    k.box(m.roof, len, .16, D + 3.6, q * (W / 4 + .28), (E + P) / 2 + .66, -D / 2 + 1.1, 0, 0, -q * a);
    k.box(m.trim, len, .34, .16, q * (W / 4 + .28), (E + P) / 2 + .56, 2.9, 0, 0, -q * a);
    for (let r = 0; r < 7; r++) k.box(m.trim, .07, .1, D + 3.6, q * (.7 + r * 1.02), P + .86 - (.7 + r * 1.02) * Math.tan(a), -D / 2 + 1.1);
  }
  k.box(m.deck, W, .18, 2.4, 0, 4.05, 1.2);
  for (const y of [.7, 4.1]) {
    for (const x of [-4.7, 1.9]) { k.box(m.white, 1.86, 1.76, .1, x, y + 1.7, .04).box(m.pane, 1.6, 1.5, .12, x, y + 1.7, .06).box(m.curtain, .42, 1.5, .06, x - .56, y + 1.7, .15).box(m.curtain, .42, 1.5, .06, x + .56, y + 1.7, .15); }
    for (const x of [-1.9, 4.6]) k.box(m.trim, 1.3, 2.5, .1, x, y + 1.25, .03).box(m.door, 1.1, 2.36, .14, x, y + 1.2, .05);
    k.box(m.white, W, .09, .09, 0, y + 1.02, 2.3).box(m.white, W, .07, .07, 0, y + .16, 2.3);
    for (let i = 0; i <= 40; i++) k.box(m.white, .05, .9, .05, -W / 2 + i * W / 40, y + .56, 2.3);
  }
  for (const x of [-W / 2, 0, W / 2]) k.box(m.white, .17, 7.1, .17, x, 3.9, 2.3);
}
export function stairs(k, pos, ry) {
  const m = mats(); k.at(pos.x, pos.y, pos.z, ry);
  for (let i = 0; i < 12; i++) k.box(m.white, 1.5, .08, .36, 0, .5 + i * .31, 5.8 - i * .31);
  for (const x of [-.8, .8]) k.box(m.white, .1, .2, 5.4, x, 2.1, 4.1, .785).box(m.white, .07, .07, 5.4, x, 3.1, 4.1, .785);
}
export function makeCottages() {
  const k = new Kit(), z0 = PLACE.cottages, face = -Math.PI / 2 + .32;
  for (let i = 0; i < 4; i++) { const z = z0 + 22 - i * 14.2; const p = onBank(z, 47 + i * 4.7); p.y = 1.7; cottage(k, p, face); if (i === 1) stairs(k, p, face); }
  // Lawn chairs facing the river
  const m = mats(); for (let i = 0; i < 4; i++) { const p = onBank(z0 + 26 - i * 9, 30 + (i % 2) * 2); k.at(p.x, p.y, p.z, -1.4 + i * .1).box(m.white, 1, .1, 1.1, 0, .5, 0).box(m.white, 1, 1, .1, 0, 1, -.5, -.25).box(m.white, .1, .5, 1, -.5, .28, 0).box(m.white, .1, .5, 1, .5, .28, 0); }
  // A pair near the camp, so the night scene has homes to go back to
  for (let i = 0; i < 2; i++) { const p = onBank(PLACE.camp - 22 - i * 15, 45 + i * 4); p.y = 1.7; cottage(k, p, face + .1); }
  return k.build();
}
