import Button from '@/components/Button/Button';
import { LIVE, resort } from '@/content/site';
import s from './Footer.module.css';
export default function Footer() {
  return <footer className={s.foot} data-foot>
    <div className={s.reach}><h2>Come up the Neelkanth road</h2>
      <div><p>{resort.address} 16 km from the Rishikesh bus stop, with free parking.</p><p><a href={`tel:+${resort.phone}`}>{resort.phoneText}</a></p><Button light label="Book a stay" ask="booking a stay" /></div></div>
    <p className={s.big} aria-hidden="true" data-big>Gateway</p>
    <p className={s.fine}><span>{resort.name}</span>{!LIVE && <span>Design concept by CreatorMonk. Rates and details are from the resort&apos;s current website.</span>}</p>
  </footer>;
}
