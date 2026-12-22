import Image from 'next/image';
import { moments } from '@/content/site';
import Strip from './Strip';
import s from './Moments.module.css';
export default function Moments() {
  return <section id="moments" className={s.moments}><Strip title="Around the lawn">
    {moments.map(m => <figure key={m.text}><Image src={m.src} alt={m.text} sizes={`${Math.round(480 * m.src.width / m.src.height)}px`} quality={72} /><figcaption>{m.text}</figcaption></figure>)}
  </Strip></section>;
}
