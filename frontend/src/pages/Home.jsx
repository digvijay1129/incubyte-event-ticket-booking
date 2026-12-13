import { useEffect, useState } from 'react';
import { Search, Sparkles, SlidersHorizontal } from 'lucide-react';
import api from '../api';
import EventCard from '../components/EventCard';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (category) params.set('category', category);
      const { data } = await api.get(`/events/search?${params.toString()}`);
      setEvents(data.events);
    } catch (e) { setError(e.response?.data?.message || 'Could not load events. Is the API running?'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  return <main className="mx-auto max-w-7xl px-5 pb-20">
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="pointer-events-none absolute -right-24 top-8 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl"/>
      <div className="relative max-w-3xl">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1.5 text-xs font-semibold text-violet-200"><Sparkles size={14}/> MAKE ROOM FOR MEMORIES</div>
        <h1 className="font-display text-5xl font-bold leading-[1.08] tracking-tight sm:text-7xl">Find your next <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">experience.</span></h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">From live music to big ideas, discover the moments worth showing up for. Your next story starts here.</p>
      </div>
      <div className="glass relative mt-10 grid gap-3 rounded-2xl p-3 sm:grid-cols-[1fr_220px_auto]">
        <div className="flex items-center gap-3 px-3"><Search className="shrink-0 text-violet-300"/><input className="w-full bg-transparent py-3 text-white outline-none placeholder:text-slate-500" placeholder="Search events, venues…" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()}/></div>
        <select className="field" value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{['CONCERT','CONFERENCE','SPORTS','THEATRE','WORKSHOP','OTHER'].map(c => <option key={c}>{c}</option>)}</select>
        <button onClick={load} className="btn-primary flex items-center justify-center gap-2"><SlidersHorizontal size={16}/> Find events</button>
      </div>
    </section>
    <section>
      <div className="mb-6 flex items-end justify-between"><div><p className="text-sm font-semibold uppercase tracking-[.2em] text-violet-300">THE LINEUP</p><h2 className="mt-2 font-display text-3xl font-bold">Upcoming events</h2></div><span className="text-sm text-slate-400">{events.length} experiences</span></div>
      {error && <p role="alert" className="glass rounded-xl p-4 text-rose-300">{error}</p>}
      {loading ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(n => <div key={n} className="glass h-80 animate-pulse rounded-2xl"/>)}</div> :
        events.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{events.map((event,i) => <EventCard key={event._id} event={event} index={i} onBooked={load}/>)}</div> :
        <div className="glass rounded-2xl p-12 text-center"><p className="font-display text-xl font-bold">No events found</p><p className="mt-2 text-slate-400">Try another search or check back soon.</p></div>}
    </section>
  </main>;
}
