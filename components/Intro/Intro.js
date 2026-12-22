import Image from 'next/image';
import Button from '@/components/Button/Button';
import { intro, resort } from '@/content/site';
import s from './Intro.module.css';
export default function Intro() {
  return <section className={s.intro}>
    <h2 data-fill>{intro.map((part, i) => typeof part === 'string'
      ? part.split(' ').map((w, k) => <span key={`${i}-${k}`}><span data-w>{w}</span>{' '}</span>)
      : <span key={i}><Image src={part} alt="" sizes="150px" quality={72} />{' '}</span>)}</h2>
    <Button label={`Call ${resort.phoneText}`} href={`tel:+${resort.phone}`} />
  </section>;
}
