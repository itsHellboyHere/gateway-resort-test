// Puts the valley together and flies the camera along it.
import * as THREE from 'three';
import { U, fog, sunLight, skyLight, setTime } from './atmosphere.js';
import { makeSky } from './sky.js';
import { makeTerrain, makeForest } from './terrain.js';
import { makeRiver } from './river.js';
import { makeTitle } from './title.js';
import { makeCottages } from './cottages.js';
import { makeRaft } from './raft.js';
import { makePool } from './pool.js';
import { makeMandap } from './mandap.js';
import { makeCamp } from './camp.js';
import { riverX, smooth, lerp } from './noise.js';
import { PLACE, PORTRAIT, SMALL, CALM } from './config.js';

THREE.ColorManagement.enabled = false;
const pause = () => new Promise(r => setTimeout(r));

export async function createWorld(canvas, state, font, { cancelled = () => false, onSlow, force = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  let ratio = Math.min(devicePixelRatio, SMALL ? 1.5 : 1.75); renderer.setPixelRatio(ratio);
  const off = new AbortController(), scene = new THREE.Scene(); scene.fog = fog; scene.add(sunLight, skyLight);
  const cam = new THREE.PerspectiveCamera(42, 1, .3, 3200), live = [];
  const add = o => { scene.add(o); if (o.userData.update) live.push(o); return o; };

  function free() {
    off.abort(); scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.uniforms?.map?.value?.dispose?.(); m.dispose(); }); });
    renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
  }
  // Build in slices so the page stays responsive.
  const sky = add(makeSky()); await pause(); add(await makeTerrain()); add(await makeForest()); await pause();
  add(makeRiver()); const title = makeTitle(font); scene.add(title); await pause();
  add(makeCottages()); await pause(); const raft = add(makeRaft()), pool = add(makePool()); await pause();
  const mandap = add(makeMandap()); await pause(); const camp = add(makeCamp());
  if (cancelled()) { free(); return null; }

  const V = (z, d, y) => new THREE.Vector3(riverX(z) + d, y, z);
  const pf = pool.userData.focus, mf = mandap.userData.focus, cf = camp.userData.focus, C = PLACE.cottages;
  // One stop per chapter, with a point in between so the camera keeps to the river.
  const eye = [V(94, 1, 9), V(-20, 0, 8.5), V(C + 52, 13, 6.2), V(C - 30, 3, 9), V(PLACE.raft + 17, -4.6, 3.3), V(PLACE.raft - 34, 4, 15),
    new THREE.Vector3(pf.x - 17, 9.5, pf.z + 24), V(PLACE.pool - 38, 5, 9), new THREE.Vector3(mf.x - 12, 6, mf.z + 29), V(PLACE.mandap - 36, 4, 6), new THREE.Vector3(cf.x - 9.5, 3.4, cf.z + 17)];
  const look = [V(PLACE.title, 0, 15), V(-110, 14, 7), V(C + 2, 47, 5.6), V(PLACE.raft - 20, 6, 3), V(PLACE.raft, 0, 1.9), V(PLACE.pool - 10, 34, 3),
    new THREE.Vector3(pf.x + 1, 4.6, pf.z - 3), V(PLACE.mandap, 24, 5), new THREE.Vector3(mf.x, 5, mf.z), V(PLACE.camp, 18, 4), new THREE.Vector3(cf.x, 7, cf.z)];
  const P = new THREE.CatmullRomCurve3(eye, false, 'centripetal'), L = new THREE.CatmullRomCurve3(look, false, 'centripetal');
  const p = new THREE.Vector3(), l = new THREE.Vector3(), mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!CALM && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; }, { passive: true, signal: off.signal });

  let w = 0, h = 0;
  function size() {
    const r = canvas.parentElement.getBoundingClientRect(); w = r.width; h = r.height; renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w / h < .8 ? 60 : w / h < 1.25 ? 50 : 42; title.userData.fit(); dirty = true;
  }
  let raf, dirty = true, last = -1, t0 = performance.now(), seen = true, slow = 0, prev = 0;
  function draw(time, dry) {
    const t = Math.min(5, Math.max(0, state.t));
    U.uTime.value = time; setTime(t);
    P.getPoint(t / 5, p); L.getPoint(t / 5, l); 
    const rise = 1 - state.intro; p.y += rise * 16; p.z += rise * 26; l.y += rise * 14;
    mouse.x += (mouse.tx - mouse.x) * .04; mouse.y += (mouse.ty - mouse.y) * .04;
    p.x += mouse.x * 1.6 + (CALM ? 0 : Math.sin(time * .23) * .22); p.y += -mouse.y * .8 + (CALM ? 0 : Math.sin(time * .31) * .14);
    cam.position.copy(p); cam.lookAt(l); sky.position.set(p.x, 0, 0);
    // Slide the picture aside so words and subject share the frame.
    const s = smooth(.35, .95, t); 
    if (PORTRAIT()) cam.setViewOffset(w, h, 0, h * lerp(.1, .17, s), w, h); else cam.setViewOffset(w, h, -w * .13 * s, h * lerp(.07, .03, s), w, h);
    cam.updateProjectionMatrix(); title.userData.update(cam); for (const o of live) o.userData.update(time, cam);
    if (!dry) renderer.render(scene, cam);
  }
  function loop(now) {
    if (seen && !document.hidden) {
      if (!CALM || dirty || last !== state.t + state.intro) { draw(CALM ? 3 : (now - t0) / 1000); last = state.t + state.intro; dirty = false; }
      // Lower the resolution if this device cannot keep up.
      const dt = now - prev; if (dt > 26 && dt < 600) slow++; else if (slow > 0) slow -= .5;
      if (slow > 45 && ratio > .8) { ratio = Math.max(.8, ratio * .8); renderer.setPixelRatio(ratio); size(); slow = 0; }
      // Already at the lowest resolution and still under about 20 frames a second: hand over to the photographs.
      else if (slow > 90 && dt > 50 && !force) return onSlow?.();
    }
    prev = now; raf = requestAnimationFrame(loop);
  }
  const seenBy = new IntersectionObserver(e => { seen = e[0].isIntersecting; }), sized = new ResizeObserver(size);
  size(); draw(0, true); await renderer.compileAsync(scene, cam); // shaders build off the main thread, so no stall on the first frame
  if (cancelled()) { free(); return null; }
  seenBy.observe(canvas); sized.observe(canvas.parentElement); draw(0); raf = requestAnimationFrame(loop);
  // For tests: stop the loop and draw one exact frame.
  return { draw, renderer, still: () => { cancelAnimationFrame(raf); seen = false; }, dispose: () => { cancelAnimationFrame(raf); seenBy.disconnect(); sized.disconnect(); free(); } };
}
