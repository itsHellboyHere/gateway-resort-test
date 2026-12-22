'use client';
import { useEffect, useRef } from 'react';

// Asked before the 3D code is downloaded, so devices without a graphics chip never pay for it.
function hasGraphics() {
  const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return false;
  const info = gl.getExtension('WEBGL_debug_renderer_info'), chip = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(chip);
}

// Loads GSAP and the 3D valley only in the browser, after the page is readable.
export default function StoryEngine({ className }) {
  const holder = useRef(null);
  useEffect(() => {
    const el = holder.current, section = el.closest('section'), state = { t: 0, intro: 1 };
    let gone = false, asked = false, stopStory, world;

    // No usable graphics chip, or data saver on: tell the same story with the real photographs.
    const photos = () => { const stage = section.querySelector('[data-stage]'); stage.dataset.photos = 'true'; stage.querySelectorAll('[data-real] img').forEach(i => { i.sizes = 'max(100vw, 160vh)'; }); };
    const test = location.hash === '#test';
    const start = async () => {
      if (gone || world || asked) return; asked = true; if (!test && (navigator.connection?.saveData || !hasGraphics())) return photos();
      const { createWorld } = await import('@/lib/valley/world'); if (gone) return;
      const font = getComputedStyle(section.querySelector('h1')).fontFamily;
      await document.fonts.load(`80px ${font}`, 'Gateway').catch(() => {}); if (gone) return;
      const canvas = document.createElement('canvas'); el.append(canvas);
      try {
        const w = await createWorld(canvas, state, font, { cancelled: () => gone, force: test, onSlow: () => { world?.dispose(); world = null; delete el.dataset.ready; if (!gone) photos(); } });
        if (gone) return w?.dispose(); world = w; el.dataset.ready = 'true';
        if (process.env.NODE_ENV !== 'production' || test) window.__valley = { state, world };
      } catch (e) { console.info('Showing photographs instead of 3D:', e.message); canvas.remove(); if (!gone) photos(); }
    };
    // First scroll or touch, or a quiet moment after load, whichever comes first.
    const kinds = ['scroll', 'pointermove', 'touchstart', 'keydown']; let timer;
    const move = () => import('./timeline').then(m => { if (!gone && !stopStory) stopStory = m.createTimeline(section, state); });
    const go = () => { move(); kinds.forEach(k => removeEventListener(k, go)); clearTimeout(timer); start(); };
    const wait = () => { timer = setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : go()), 600); };
    kinds.forEach(k => addEventListener(k, go, { passive: true, once: true }));
    if (document.readyState === 'complete') wait(); else addEventListener('load', wait, { once: true });
    return () => { gone = true; kinds.forEach(k => removeEventListener(k, go)); removeEventListener('load', wait); clearTimeout(timer); stopStory?.(); world?.dispose(); el.replaceChildren(); delete el.dataset.ready; };
  }, []);
  return <div ref={holder} className={className} aria-hidden="true" />;
}
