import { createContext, useContext, useMemo, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('eventra_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const authenticate = async (path, payload) => {
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/${path}`, payload);
      localStorage.setItem('eventra_token', data.token);
      localStorage.setItem('eventra_user', JSON.stringify(data.user));
      setUser(data.user);
      return data;
    } finally { setLoading(false); }
  };
  const logout = () => {
    localStorage.removeItem('eventra_token');
    localStorage.removeItem('eventra_user');
    setUser(null);
  };
  const value = useMemo(() => ({ user, loading, login: (p) => authenticate('login', p), register: (p) => authenticate('register', p), logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
