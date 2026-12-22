import Button from '@/components/Button/Button';
import { extras, plans } from '@/content/site';
import s from './Rates.module.css';
export default function Rates() {
  return <section id="rates" className={s.rates}>
    <h2>One price, meals and all</h2>
    <div className={s.plans}>{plans.map(p => <div key={p.name} className={s.plan}><h3>{p.name}</h3><p>{p.text}</p><strong>₹{p.price}<small>a person, from</small></strong><Button label="Book this" ask={`the package "${p.name}" from ₹${p.price}`} /></div>)}</div>
    <ul className={s.extras} aria-label="Adventures you can add">{extras.map(([name, price]) => <li key={name}>{name} <b>₹{price}</b></li>)}</ul>
  </section>;
}
