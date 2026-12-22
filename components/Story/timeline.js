// Scroll moves the camera, the time of day and the words together.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isCalm } from '@/lib/scroll';
gsap.registerPlugin(ScrollTrigger);
const HOLD = .55, MOVE = 1; // pause at each stop, travel between stops

export function createTimeline(section, state) {
  const calm = isCalm(), $ = q => [...section.querySelectorAll(q)];
  const parts = $('[data-chapter]'), stops = $('[data-time]'), reals = $('[data-real]'), [label] = $('[data-label]'), [stage] = $('[data-stage]'), n = parts.length;
  const at = i => i * (HOLD + MOVE), total = at(n - 1) + HOLD; let shown = 0;
  const show = i => { if (i === shown) return; shown = i; stage.dataset.now = i; label.textContent = stops[i].dataset.time;
    parts.forEach((p, k) => { p.dataset.on = k === i; }); stops.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'step' : 'false')); reals.forEach(r => { r.dataset.on = +r.dataset.real === i; }); };
  const scrollFor = i => { const r = section.getBoundingClientRect(); return scrollY + r.top + (r.height - innerHeight) * (at(i) + HOLD * .5 * (i > 0)) / total; };
  const go = i => scrollTo({ top: scrollFor(i), behavior: calm ? 'auto' : 'smooth' });
  const off = new AbortController(), opt = { signal: off.signal };
  stops.forEach((b, i) => b.addEventListener('click', () => go(i), opt));
  parts.forEach((p, i) => p.addEventListener('focusin', () => { if (shown !== i && p.matches(':has(:focus-visible)')) go(i); }, opt));

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: calm ? true : .9 },
      onUpdate: () => show(Math.min(n - 1, Math.max(0, Math.round((tl.time() - HOLD / 2) / (HOLD + MOVE))))) });
    for (let i = 0; i < n; i++) {
      if (i) { tl.fromTo(parts[i], { opacity: 0 }, { opacity: 1, duration: .24 }, at(i) - .24);
        tl.fromTo(parts[i].children, { y: calm ? 0 : 46 }, { y: 0, duration: .34, stagger: .04, ease: 'power2.out' }, at(i) - .28); }
      if (i < n - 1) { tl.to(state, { t: i + 1, duration: MOVE, ease: 'sine.inOut' }, at(i) + HOLD); tl.to(parts[i], { opacity: 0, duration: .2 }, at(i) + HOLD);
        if (!calm) tl.to(parts[i].children, { y: -36, duration: .24, stagger: .02, ease: 'power1.in' }, at(i) + HOLD - .02); }
    }
    tl.set({}, {}, total);
  });
  return () => { off.abort(); ctx.revert(); };
}
