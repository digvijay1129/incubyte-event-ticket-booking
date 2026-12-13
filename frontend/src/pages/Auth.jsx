import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Ticket, Mail, LockKeyhole, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setError('');
    try {
      if (isRegister) await register(form); else await login({ email: form.email, password: form.password });
      navigate(location.state?.from || '/', { replace: true });
    } catch (e) { setError(e.response?.data?.message || 'Something went wrong'); }
  };
  return <main className="mx-auto grid min-h-[78vh] max-w-6xl items-center gap-12 px-5 py-12 lg:grid-cols-2">
    <div className="hidden lg:block"><div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-violet-500"><Ticket size={27}/></div><h1 className="font-display text-5xl font-bold leading-tight">Good times are<br/><span className="text-violet-300">closer than you think.</span></h1><p className="mt-5 max-w-md text-lg leading-8 text-slate-400">Sign in to manage your bookings and keep every great plan in one place.</p></div>
    <div className="glass mx-auto w-full max-w-md rounded-3xl p-7 sm:p-9">
      <p className="text-sm font-semibold uppercase tracking-[.2em] text-violet-300">{isRegister ? 'JOIN EVENTRA' : 'WELCOME BACK'}</p>
      <h2 className="mt-3 font-display text-3xl font-bold">{isRegister ? 'Create your account' : 'Sign in to Eventra'}</h2>
      <p className="mt-2 text-sm text-slate-400">{isRegister ? 'A world of experiences is waiting.' : 'Your next experience is one step away.'}</p>
      <form onSubmit={submit} className="mt-7 space-y-4">
        {isRegister && <label className="block text-sm text-slate-300">Full name<div className="relative mt-2"><UserRound className="absolute left-3 top-3.5 text-slate-500" size={17}/><input className="field pl-10" required minLength="2" placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div></label>}
        <label className="block text-sm text-slate-300">Email address<div className="relative mt-2"><Mail className="absolute left-3 top-3.5 text-slate-500" size={17}/><input type="email" className="field pl-10" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div></label>
        <label className="block text-sm text-slate-300">Password<div className="relative mt-2"><LockKeyhole className="absolute left-3 top-3.5 text-slate-500" size={17}/><input type="password" className="field pl-10" required minLength="8" placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div></label>
        {error && <p role="alert" className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
        <button disabled={loading} className="btn-primary w-full !py-3">{loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">{isRegister ? 'Already have an account?' : "Don't have an account?"} <Link className="font-semibold text-violet-300 hover:text-violet-200" to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create account'}</Link></p>
    </div>
  </main>;
}
