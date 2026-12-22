'use client';
import { useEffect } from 'react';
import { isCalm, scrollToId } from '@/lib/scroll';

// Motion for everything below the 3D story, and smooth jumps for every #link on the page.
export default function PageMotion() {
  useEffect(() => {
    const jump = e => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); const id = a.hash.slice(1); history.replaceState(null, '', id === 'story' ? ' ' : a.hash); scrollToId(id); };
    document.addEventListener('click', jump);
    let ctx, gone = false;
    // All of this sits seven screens down, so it can wait for the first scroll.
    const load = () => Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (gone) return; gsap.registerPlugin(ScrollTrigger);
      const all = q => gsap.utils.toArray(q), scrub = (trigger, start, end) => ({ trigger, start, end, scrub: true });
      ctx = gsap.context(() => {
        gsap.fromTo('[data-w]', { opacity: .5 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: scrub('[data-fill]', 'top 82%', 'bottom 48%') });
        const panels = all('[data-panel]');
        panels.forEach((p, i) => {
          const q = gsap.utils.selector(p);
          gsap.fromTo(q('[data-bg]'), { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: scrub(p, 'top bottom', 'top top') });
          gsap.from(q('[data-word]'), { yPercent: 45, opacity: 0, ease: 'power2.out', scrollTrigger: scrub(p, 'top 55%', 'top 5%') });
          if (panels[i + 1]) { const s = scrub(panels[i + 1], 'top bottom', 'top top');
            gsap.to(q('[data-frame]'), { scale: .93, ease: 'none', scrollTrigger: s }); gsap.to(q('[data-dim]'), { opacity: .45, ease: 'none', scrollTrigger: { ...s } }); }
        });
        gsap.fromTo('[data-open] img', { clipPath: 'inset(9% 26% 9% 26% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none', scrollTrigger: scrub('[data-open]', 'top 88%', 'top 14%') });
        gsap.fromTo('[data-ease] img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: scrub('[data-ease]', 'top bottom', 'bottom 60%') });
        gsap.from('[data-big]', { yPercent: 40, ease: 'none', scrollTrigger: scrub('[data-foot]', 'top bottom', 'bottom bottom') });
      });
    });
    if (!isCalm()) { if (scrollY > 0) load(); else addEventListener('scroll', load, { once: true, passive: true }); }
    return () => { gone = true; removeEventListener('scroll', load); document.removeEventListener('click', jump); ctx?.revert(); };
  }, []);
  return null;
}
