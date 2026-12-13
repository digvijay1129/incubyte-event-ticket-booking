import { Link, NavLink } from 'react-router-dom';
import { Ticket, CalendarDays, LayoutDashboard, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d1020]/85 backdrop-blur-xl">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
      <Link to="/" className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500"><Ticket size={21}/></span>
        <span className="font-display text-xl font-bold tracking-tight">eventra<span className="text-violet-400">.</span></span>
      </Link>
      <nav className="flex items-center gap-2 sm:gap-5 text-sm">
        <NavLink to="/" className="hidden items-center gap-2 text-slate-300 hover:text-white sm:flex"><CalendarDays size={16}/> Explore</NavLink>
        {user && <NavLink to="/bookings" className="flex items-center gap-2 text-slate-300 hover:text-white"><Ticket size={16}/> <span className="hidden sm:inline">My bookings</span></NavLink>}
        {user?.role === 'ADMIN' && <NavLink to="/admin" className="flex items-center gap-2 text-slate-300 hover:text-white"><LayoutDashboard size={16}/> Admin</NavLink>}
        {user ? <><span className="hidden text-slate-400 md:inline">Hi, {user.name.split(' ')[0]}</span><button onClick={logout} className="btn-secondary flex items-center gap-2"><LogOut size={15}/><span className="hidden sm:inline">Sign out</span></button></> :
          <><Link to="/login" className="px-3 py-2 text-slate-300 hover:text-white">Log in</Link><Link to="/register" className="btn-primary flex items-center gap-2"><UserRound size={15}/> Get started</Link></>}
      </nav>
    </div>
  </header>;
}
