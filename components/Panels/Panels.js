import Image from 'next/image';
import Button from '@/components/Button/Button';
import { panels } from '@/content/site';
import s from './Panels.module.css';
export default function Panels() {
  return <div>{panels.map(p => <section key={p.id} id={p.id} className={s.panel} data-panel>
    <div className={`${s.frame} ${p.dim ? s.dim : ''}`} data-frame>
      <Image className={s.bg} src={p.src} alt={p.alt} fill sizes={`max(100vw, ${Math.round(100 * p.src.width / p.src.height)}vh)`} quality={72} placeholder="blur" style={{ objectPosition: p.focus }} data-bg />
      {p.side && <div className={s.side}><Image src={p.side.src} alt={p.side.alt} sizes="(max-width:700px) 128px, 240px" quality={72} /></div>}
      <div className={s.copy}><h2 className={`word ${s.word}`} data-word>{p.word}</h2><p>{p.text}</p><Button light {...p.link} /></div>
      <div className={s.fade} data-dim />
    </div>
  </section>)}</div>;
}
