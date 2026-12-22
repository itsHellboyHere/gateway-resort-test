'use client';
import { useEffect, useRef, useState } from 'react';
import { addDays, nice, toKey } from '@/lib/dates';
import { ask, whatsapp } from '@/lib/whatsapp';
import Calendar from './Calendar';
import s from './Booking.module.css';

const short = { day: 'numeric', month: 'short', weekday: 'short' };
const guestText = n => `${n} ${n === 1 ? 'guest' : 'guests'}`;
const MAX = 40;

export default function Booking() {
  const root = useRef(null), [stay, setStay] = useState({ arrive: '', leave: '', guests: 2 }), [today, setToday] = useState(''), [open, setOpen] = useState(null);

  // Dates depend on the visitor's clock, so they are filled in after the page arrives.
  useEffect(() => {
    const now = toKey(new Date()); let saved;
    try { saved = JSON.parse(sessionStorage.getItem('stay')); } catch {}
    const ok = saved?.arrive >= now && saved.leave > saved.arrive;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(now); setStay(ok ? saved : { arrive: addDays(now, 1), leave: addDays(now, 2), guests: 2 });
  }, []);
  useEffect(() => { if (stay.arrive) try { sessionStorage.setItem('stay', JSON.stringify(stay)); } catch {} }, [stay]);
  useEffect(() => {
    if (!open) return;
    const away = e => { if (!root.current.contains(e.target)) setOpen(null); };
    const esc = e => { if (e.key === 'Escape') { root.current.querySelector(`[data-field=${open}]`)?.focus(); setOpen(null); } };
    addEventListener('pointerdown', away); addEventListener('keydown', esc);
    return () => { removeEventListener('pointerdown', away); removeEventListener('keydown', esc); };
  }, [open]);

  const pick = day => {
    if (open === 'arrive' || day <= stay.arrive) { setStay({ ...stay, arrive: day, leave: stay.leave > day ? stay.leave : addDays(day, 1) }); setOpen('leave'); }
    else { setStay({ ...stay, leave: day }); setOpen(null); root.current.querySelector('[data-field=leave]').focus(); }
  };
  const field = (name, label, value) => <button type="button" className={s.field} data-field={name} aria-expanded={open === name} aria-haspopup="dialog" onClick={() => setOpen(open === name ? null : name)}><span>{label}</span><b>{value}</b></button>;
  const href = stay.arrive ? whatsapp(`Hello Gateway Camp & Resort, is a cottage free from ${nice(stay.arrive)} to ${nice(stay.leave)} for ${guestText(stay.guests)}?`) : ask('booking a stay');

  return <div className={s.book} ref={root} role="group" aria-label="Check dates">
    {field('arrive', 'Arrive', stay.arrive ? nice(stay.arrive, short) : 'Choose a day')}
    {field('leave', 'Leave', stay.leave ? nice(stay.leave, short) : 'Choose a day')}
    {field('guests', 'Guests', guestText(stay.guests))}
    <a className={s.send} href={href} target="_blank" rel="noopener">Ask on WhatsApp</a>
    {(open === 'arrive' || open === 'leave') && today && <Calendar key={open} className={s.pop} picking={open} arrive={stay.arrive} leave={stay.leave} today={today} onPick={pick} />}
    {open === 'guests' && <div className={`${s.pop} ${s.guests}`} role="dialog" aria-label="Number of guests">
      <button type="button" aria-label="One guest fewer" disabled={stay.guests <= 1} onClick={() => setStay({ ...stay, guests: stay.guests - 1 })}><svg viewBox="0 0 16 16"><path d="M3 8h10" /></svg></button>
      <output aria-live="polite">{guestText(stay.guests)}</output>
      <button type="button" aria-label="One guest more" disabled={stay.guests >= MAX} onClick={() => setStay({ ...stay, guests: stay.guests + 1 })}><svg viewBox="0 0 16 16"><path d="M3 8h10M8 3v10" /></svg></button>
    </div>}
  </div>;
}
