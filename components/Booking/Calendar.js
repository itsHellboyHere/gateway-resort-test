'use client';
import { useEffect, useRef, useState } from 'react';
import { addDays, fromKey, nice, toKey } from '@/lib/dates';
import s from './Calendar.module.css';

const WEEK = [['Mon', 'Mo'], ['Tue', 'Tu'], ['Wed', 'We'], ['Thu', 'Th'], ['Fri', 'Fr'], ['Sat', 'Sa'], ['Sun', 'Su']];
const monthOf = k => `${k.slice(0, 7)}-01`;
const shift = (k, n) => { const d = fromKey(k); d.setMonth(d.getMonth() + n); return toKey(d); };

export default function Calendar({ className, picking, arrive, leave, today, onPick }) {
  const chosen = picking === 'arrive' ? arrive : leave, min = picking === 'arrive' ? today : addDays(today, 1);
  const [month, setMonth] = useState(monthOf(chosen)), [focus, setFocus] = useState(chosen), grid = useRef(null);
  useEffect(() => { grid.current.querySelector(`[data-day="${focus}"]`)?.focus({ preventScroll: true }); }, [focus]);

  const first = fromKey(month), blanks = (first.getDay() + 6) % 7, count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: count }, (_, i) => addDays(month, i));
  const keys = e => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!step) return;
    e.preventDefault(); const next = addDays(e.target.dataset.day || focus, step); if (next < min) return;
    setMonth(monthOf(next)); setFocus(next);
  };
  return <div className={`${className} ${s.cal}`} role="dialog" aria-label={picking === 'arrive' ? 'Choose the day you arrive' : 'Choose the day you leave'}>
    <div className={s.head}>
      <button type="button" aria-label="Previous month" disabled={month <= monthOf(today)} onClick={() => setMonth(shift(month, -1))}><svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5" /></svg></button>
      <strong aria-live="polite">{nice(month, { month: 'long', year: 'numeric' })}</strong>
      <button type="button" aria-label="Next month" onClick={() => setMonth(shift(month, 1))}><svg viewBox="0 0 16 16"><path d="m6 3 5 5-5 5" /></svg></button>
    </div>
    <div className={s.grid} ref={grid} onKeyDown={keys}>
      {WEEK.map(([full, two]) => <abbr key={full} title={full}>{two}</abbr>)}
      {days.map((d, i) => <button key={d} type="button" data-day={d} disabled={d < min} style={i ? undefined : { gridColumnStart: blanks + 1 }}
        data-end={d === arrive ? 'in' : d === leave ? 'out' : undefined} data-mid={d > arrive && d < leave || undefined} aria-pressed={d === chosen} aria-label={nice(d, { weekday: 'long', day: 'numeric', month: 'long' })}
        onClick={() => onPick(d)}><span>{i + 1}</span></button>)}
    </div>
    <div className={s.note}>{picking === 'arrive' ? 'Pick the day you arrive' : 'Now pick the day you leave'}</div>
  </div>;
}
