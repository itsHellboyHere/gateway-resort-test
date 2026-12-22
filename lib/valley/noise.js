// Shared maths: value noise, smoothstep, the river's course and the ground height.
export const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Hands the browser back its thread whenever we have worked for 7 ms, so scrolling never stalls.
export function breather() { let t = performance.now(); return () => performance.now() - t < 7 ? null : new Promise(r => setTimeout(r)).then(() => { t = performance.now(); }); }
export const lerp = (a, b, t) => a + (b - a) * t;
export function seeded(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v);
}
export function fbm(x, y, o = 4) { let a = .5, s = 0; while (o--) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s; }

export const riverX = z => 12 * Math.sin(z * .013) + 5 * Math.sin(z * .031 + 1);
export function ground(x, z) {
  const d = x - riverX(z), a = Math.abs(d);
  const bank = -2.6 + smooth(8, 17, a) * 4.4;
  const s = d > 0 ? smooth(66, 230, d) : smooth(19, 165, -d);
  const n = fbm(x * .013 + 5, z * .013, 5);
  const spur = Math.pow(1 - Math.abs(2 * noise(x * .009 + 3, z * .011) - 1), 2);
  return bank + s * (52 + n * 95 + spur * 42) + smooth(12, 30, a) * (noise(x * .12, z * .12) - .5) * .5;
}
