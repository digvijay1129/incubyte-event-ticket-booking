import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const palettes = ['from-violet-600/70 to-indigo-950', 'from-fuchsia-600/60 to-slate-950', 'from-cyan-600/50 to-indigo-950', 'from-amber-500/50 to-rose-950'];
export default function EventCard({ event, index = 0, onBooked }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const started = new Date(event.dateTime) <= new Date();
  const soldOut = event.availableSeats < 1;
  const book = async () => {
    if (!user) return navigate('/login');
    setBusy(true); setError('');
    try {
      await api.post(`/events/${event._id}/book`, { tickets: Number(tickets) });
      onBooked?.();
      window.alert('Your tickets are confirmed!');
    } catch (e) { setError(e.response?.data?.message || 'Unable to book tickets'); }
    finally { setBusy(false); }
  };
  return <article className="glass card-hover overflow-hidden rounded-2xl">
    <div className={`relative flex h-40 items-end bg-gradient-to-br ${palettes[index % palettes.length]} p-5`}>
      <div className="absolute right-5 top-5 rounded-full border border-white/20 bg-black/20 px-3 py-1 text-xs font-semibold tracking-wide">{event.category}</div>
      <div className="relative"><p className="text-xs uppercase tracking-[.22em] text-white/65">{new Date(event.dateTime).toLocaleDateString('en-IN', { weekday: 'long', month: 'long' })}</p><h3 className="mt-1 font-display text-2xl font-bold">{event.name}</h3></div>
    </div>
    <div className="p-5">
      <div className="space-y-2 text-sm text-slate-300">
        <p className="flex items-center gap-2"><CalendarDays size={15} className="text-violet-300"/>{new Date(event.dateTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
        <p className="flex items-center gap-2"><MapPin size={15} className="text-violet-300"/>{event.venue}</p>
        <p className="flex items-center gap-2"><Ticket size={15} className="text-violet-300"/>{event.availableSeats} seats available</p>
      </div>
      <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4">
        <div><p className="text-xs text-slate-400">Starting at</p><p className="font-display text-2xl font-bold">₹{Number(event.ticketPrice).toLocaleString('en-IN')}</p></div>
        <div className="flex items-center gap-2">
          <select aria-label="Number of tickets" className="field w-[68px] !py-2" value={tickets} onChange={e => setTickets(e.target.value)}>{Array.from({length: Math.min(8, event.availableSeats)}, (_,i) => <option key={i+1} value={i+1}>{i+1}</option>)}</select>
          <button className="btn-primary" disabled={busy || soldOut || started} onClick={book}>{busy ? 'Booking…' : soldOut ? 'Sold out' : started ? 'Started' : 'Book now'}</button>
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
    </div>
  </article>;
}
