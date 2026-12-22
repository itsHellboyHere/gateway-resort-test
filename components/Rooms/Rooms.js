import Image from 'next/image';
import Button from '@/components/Button/Button';
import { breathe, rooms } from '@/content/site';
import s from './Rooms.module.css';
export default function Rooms() {
  return <section id="rooms" className={s.rooms}>
    <div className={s.wide} data-open><Image src={rooms.src} alt={rooms.alt} sizes="(max-width:800px) 165vw, 100vw" quality={80} /></div>
    <div className={s.txt}><h2>{rooms.title}</h2><div><p>{rooms.text}</p><Button label="See the rates" href="#rates" /></div></div>
    <div className={s.breathe} id="breathe"><div className={s.pic} data-ease><Image src={breathe.src} alt={breathe.alt} sizes="(max-width:800px) 100vw, 52vw" quality={80} /></div>
      <div><h2 className={`word ${s.word}`}>{breathe.word}</h2><p>{breathe.text}</p><Button label="Ask about yoga" ask="the yoga package" /></div></div>
  </section>;
}
