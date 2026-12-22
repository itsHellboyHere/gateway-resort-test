// Sticky panels report their stuck position, so work out where they really sit.
export const isCalm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export function scrollToId(id) {
  const el = document.getElementById(id); if (!el) return;
  let y = el.getBoundingClientRect().top + scrollY;
  if (el.hasAttribute('data-panel')) { const box = el.parentElement; y = box.getBoundingClientRect().top + scrollY + [...box.children].indexOf(el) * el.offsetHeight; }
  else if (id === 'story') y = 0; else y -= 80;
  scrollTo({ top: y, behavior: isCalm() ? 'auto' : 'smooth' });
}
