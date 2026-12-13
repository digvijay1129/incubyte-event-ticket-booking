import { useEffect, useState } from 'react';
import { CalendarDays, MapPin, Ticket, XCircle } from 'lucide-react';
import api from '../api';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const load = async () => {
    try { const { data } = await api.get('/bookings/me'); setBookings(data.bookings); }
    catch (e) { setError(e.response?.data?.message || 'Unable to load bookings'); }
  };
  useEffect(() => { load(); }, []);
  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    setBusy(id); setError('');
    try { await api.post(`/bookings/${id}/cancel`); await load(); }
    catch (e) { setError(e.response?.data?.message || 'Cancellation failed'); }
    finally { setBusy(''); }
  };
  return <main className="mx-auto min-h-[75vh] max-w-5xl px-5 py-12">
    <p className="text-sm font-semibold uppercase tracking-[.2em] text-violet-300">YOUR PLANS</p><h1 className="mt-2 font-display text-4xl font-bold">My bookings</h1><p className="mt-2 text-slate-400">All your tickets, together in one place.</p>
    {error && <p role="alert" className="mt-5 text-rose-300">{error}</p>}
    <div className="mt-8 space-y-4">{bookings.map(b => <article key={b._id} className="glass flex flex-col justify-between gap-5 rounded-2xl p-5 sm:flex-row sm:items-center">
      <div><div className="flex flex-wrap items-center gap-2"><h2 className="font-display text-xl font-bold">{b.event?.name || 'Event'}</h2><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${b.status === 'CONFIRMED' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-slate-400/10 text-slate-400'}`}>{b.status}</span></div>
        <p className="mt-2 flex items-center gap-2 text-sm text-slate-400"><CalendarDays size={14}/>{b.event ? new Date(b.event.dateTime).toLocaleString('en-IN') : 'Event details unavailable'}</p>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-400"><MapPin size={14}/>{b.event?.venue || '—'}</p>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-400"><Ticket size={14}/>{b.tickets} ticket(s) · ₹{b.totalPrice}</p>
      </div>
      {b.status === 'CONFIRMED' && b.event && new Date(b.event.dateTime) > new Date() && <button disabled={busy === b._id} onClick={() => cancel(b._id)} className="btn-secondary flex items-center justify-center gap-2 text-rose-300"><XCircle size={16}/>{busy === b._id ? 'Cancelling…' : 'Cancel booking'}</button>}
    </article>)}
    {!bookings.length && <div className="glass rounded-2xl p-12 text-center"><Ticket className="mx-auto text-violet-300" size={30}/><h2 className="mt-4 font-display text-xl font-bold">No bookings yet</h2><p className="mt-2 text-slate-400">Find an event and book your first experience.</p></div>}</div>
  </main>;
}
