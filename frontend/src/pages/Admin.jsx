import { useEffect, useState } from 'react';
import { Plus, Trash2, Users, CalendarDays } from 'lucide-react';
import api from '../api';

const empty = { eventCode:'', name:'', description:'', venue:'', category:'CONCERT', dateTime:'', ticketPrice:'', totalSeats:'', imageUrl:'' };
export default function Admin() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async () => { const { data } = await api.get('/events'); setEvents(data.events); };
  useEffect(() => { load().catch(e => setError(e.response?.data?.message || 'Could not load events')); }, []);
  const create = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      await api.post('/events', { ...form, ticketPrice:Number(form.ticketPrice), totalSeats:Number(form.totalSeats), availableSeats:Number(form.totalSeats), dateTime:new Date(form.dateTime).toISOString() });
      setForm(empty); await load();
    } catch (e) { setError(e.response?.data?.message || 'Could not create event'); }
    finally { setBusy(false); }
  };
  const addSeats = async (id) => {
    const seats = Number(window.prompt('How many additional seats?'));
    if (!Number.isInteger(seats) || seats < 1) return;
    try { await api.post(`/events/${id}/add-seats`, { seats }); await load(); }
    catch (e) { setError(e.response?.data?.message || 'Could not add seats'); }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try { await api.delete(`/events/${id}`); await load(); }
    catch (e) { setError(e.response?.data?.message || 'Could not delete event'); }
  };
  return <main className="mx-auto max-w-7xl px-5 py-12">
    <p className="text-sm font-semibold uppercase tracking-[.2em] text-violet-300">CONTROL CENTRE</p><h1 className="mt-2 font-display text-4xl font-bold">Admin dashboard</h1><p className="mt-2 text-slate-400">Create events and manage ticket inventory.</p>
    {error && <p role="alert" className="mt-5 rounded-xl bg-rose-500/10 p-3 text-rose-300">{error}</p>}
    <div className="mt-8 grid gap-7 lg:grid-cols-[.9fr_1.1fr]">
      <section className="glass rounded-2xl p-6"><h2 className="flex items-center gap-2 font-display text-xl font-bold"><Plus className="text-violet-300"/> Create an event</h2>
        <form onSubmit={create} className="mt-5 space-y-3">
          <input className="field" placeholder="Event code (e.g. EVT-101)" required value={form.eventCode} onChange={e=>setForm({...form,eventCode:e.target.value})}/>
          <input className="field" placeholder="Event name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
          <textarea className="field min-h-20" placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
          <input className="field" placeholder="Venue" required value={form.venue} onChange={e=>setForm({...form,venue:e.target.value})}/>
          <select className="field" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['CONCERT','CONFERENCE','SPORTS','THEATRE','WORKSHOP','OTHER'].map(c=><option key={c}>{c}</option>)}</select>
          <label className="block text-sm text-slate-400">Date and time<input className="field mt-1" type="datetime-local" required value={form.dateTime} onChange={e=>setForm({...form,dateTime:e.target.value})}/></label>
          <div className="grid grid-cols-2 gap-3"><input className="field" type="number" min="0" step="0.01" placeholder="Ticket price" required value={form.ticketPrice} onChange={e=>setForm({...form,ticketPrice:e.target.value})}/><input className="field" type="number" min="1" step="1" placeholder="Total seats" required value={form.totalSeats} onChange={e=>setForm({...form,totalSeats:e.target.value})}/></div>
          <input className="field" placeholder="Image URL (optional)" value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})}/>
          <button disabled={busy} className="btn-primary w-full">{busy ? 'Creating…' : 'Create event'}</button>
        </form>
      </section>
      <section className="space-y-4"><div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">Upcoming inventory</h2><span className="text-sm text-slate-400">{events.length} events</span></div>
        {events.map(event=><article key={event._id} className="glass flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"><div><h3 className="font-bold">{event.name}</h3><p className="mt-1 text-sm text-slate-400">{event.eventCode} · {event.venue}</p><p className="mt-2 flex items-center gap-2 text-sm text-violet-200"><Users size={14}/>{event.availableSeats} / {event.totalSeats} seats available</p></div><div className="flex gap-2"><button onClick={()=>addSeats(event._id)} className="btn-secondary flex items-center gap-2"><Plus size={15}/> Seats</button><button onClick={()=>remove(event._id)} className="btn-secondary text-rose-300" aria-label={`Delete ${event.name}`}><Trash2 size={16}/></button></div></article>)}
        {!events.length && <div className="glass rounded-xl p-8 text-center text-slate-400"><CalendarDays className="mx-auto mb-2"/>No events yet. Create your first event.</div>}
      </section>
    </div>
  </main>;
}
