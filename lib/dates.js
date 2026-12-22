// Plain local dates as YYYY-MM-DD strings, so time zones never shift a day.
const pad = n => String(n).padStart(2, '0');
export const toKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return toKey(d); };
export const nice = (k, opts = { day: 'numeric', month: 'short', year: 'numeric' }) => fromKey(k).toLocaleDateString('en-IN', opts);
