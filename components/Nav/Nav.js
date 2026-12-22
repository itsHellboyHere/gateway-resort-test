'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { menu } from '@/content/site';
import { ask } from '@/lib/whatsapp';
import s from './Nav.module.css';

export default function Nav() {
  const box = useRef(null), [shot, setShot] = useState(0), [used, setUsed] = useState(false);
  const open = () => { setUsed(true); setShot(0); box.current.showModal(); box.current.focus(); };
  const close = () => box.current.close();
  return <>
    <header className={s.pill}>
      <button type="button" aria-haspopup="dialog" onClick={open}>Menu</button>
      <a className={s.name} href="#story">Gateway</a>
      <a href={ask('booking a stay')} target="_blank" rel="noopener">Book</a>
    </header>
    <dialog ref={box} className={s.menu} tabIndex={-1} aria-label="Menu" onClick={e => e.target === box.current && close()}>
      <button className={s.close} type="button" onClick={close}>Close</button>
      <nav>{menu.map((m, i) => <a key={m.word} className="word" href={m.href} onClick={close} onPointerEnter={() => setShot(i)} onFocus={() => setShot(i)}>{m.word}</a>)}</nav>
      {/* The pictures load the first time the menu opens. */}
      <div className={s.shots} aria-hidden="true">{used && menu.map((m, i) => <Image key={m.word} src={m.src} alt="" fill sizes="(max-width:760px) 95vw, 520px" quality={72} data-on={i === shot} />)}</div>
    </dialog>
  </>;
}
