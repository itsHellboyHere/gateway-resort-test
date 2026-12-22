// The scroll story. This file is plain HTML from the server; StoryEngine adds the 3D and the motion.
import Image, { getImageProps } from 'next/image';
import wide from '@/assets/photos/dawn-wide.webp';
import tall from '@/assets/photos/dawn-tall.webp';
import Button from '@/components/Button/Button';
import Booking from '@/components/Booking/Booking';
import { chapters, hero } from '@/content/site';
import StoryEngine from './StoryEngine';
import { icons } from './icons';
import s from './Story.module.css';

export default function Story() {
  const shared = { alt: '', sizes: '100vw', quality: 72, loading: 'eager', fetchPriority: 'high' };
  const { props: { srcSet: tallSet } } = getImageProps({ ...shared, src: tall });
  const { props: wideProps } = getImageProps({ ...shared, src: wide });
  return <section id="story" className={s.story} aria-label="A day at Gateway">
    <div className={s.stage} data-stage data-now="0"><div className={s.frame}>
      {/* A still of the first 3D frame shows at once, then the live scene fades in over it. */}
      <picture className={s.poster}><source media="(max-aspect-ratio:4/5)" srcSet={tallSet} sizes="100vw" /><img {...wideProps} alt="" /></picture>
      <StoryEngine className={s.valley} />
      {chapters.map((c, i) => c.photo && <figure key={c.time} className={s.real} data-real={i}><Image src={c.photo.src} alt={c.photo.alt} sizes="(max-width:800px) 1px, 310px" quality={72} /></figure>)}
      <div className={s.shade} />
      <div className={`${s.chapter} ${s.hero}`} data-chapter data-on="true">
        <h1><i><span>{hero.title}</span></i></h1><p>{hero.text}</p><Booking />
      </div>
      {chapters.slice(1).map(c => <article key={c.time} className={s.chapter} data-chapter>
        <h2 className={`word ${s.word}`}>{c.word}</h2><p>{c.text}</p><Button light {...c.link} />
      </article>)}
      <div className={s.day} role="group" aria-label="Time of day"><output className="word" data-label>{chapters[0].time}</output>
        <div>{chapters.map((c, i) => <button key={c.time} type="button" data-time={c.time} aria-label={c.time} title={c.time} aria-current={i ? 'false' : 'step'}><svg viewBox="0 0 24 24" aria-hidden="true">{icons[i]}</svg></button>)}</div>
      </div>
    </div></div>
  </section>;
}
