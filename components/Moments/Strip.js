'use client';
import { useRef } from 'react';
import { isCalm } from '@/lib/scroll';
import s from './Moments.module.css';
export default function Strip({ title, children }) {
  const row = useRef(null);
  const move = d => row.current.scrollBy({ left: d * row.current.clientWidth * .6, behavior: isCalm() ? 'auto' : 'smooth' });
  const keys = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); move(d); } };
  return <>
    <div className={s.bar}><h2>{title}</h2><div>
      <button type="button" aria-label="Previous photos" onClick={() => move(-1)}><svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5" /></svg></button>
      <button type="button" aria-label="Next photos" onClick={() => move(1)}><svg viewBox="0 0 16 16"><path d="m6 3 5 5-5 5" /></svg></button></div></div>
    <div className={s.strip} ref={row} tabIndex={0} role="region" aria-label="Photographs of the resort" onKeyDown={keys}>{children}</div>
  </>;
}
