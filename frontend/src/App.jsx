import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Bookings from './pages/Bookings';
import Admin from './pages/Admin';
import { AuthProvider, useAuth } from './context/AuthContext';

function Protected({ children, admin = false }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }}/>;
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace/>;
  return children;
}
function Shell() {
  return <><Navbar/><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/login" element={<Auth mode="login"/>}/>
    <Route path="/register" element={<Auth mode="register"/>}/>
    <Route path="/bookings" element={<Protected><Bookings/></Protected>}/>
    <Route path="/admin" element={<Protected admin><Admin/></Protected>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes><footer className="border-t border-white/10 py-7 text-center text-xs text-slate-500">© {new Date().getFullYear()} Eventra · Made for moments that matter.</footer></>;
}
export default function App() {
  return <BrowserRouter><AuthProvider><Shell/></AuthProvider></BrowserRouter>;
}
