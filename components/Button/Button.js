import { ask as askLink } from '@/lib/whatsapp';
import s from './Button.module.css';
// href: a link on this page or tel:. ask: opens WhatsApp with that topic filled in.
export default function Button({ label, href, ask, light, className = '' }) {
  const out = ask ? { href: askLink(ask), target: '_blank', rel: 'noopener' } : { href };
  return <a className={`${s.btn} ${light ? s.light : ''} ${className}`} {...out}>{label}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8" /></svg></a>;
}
