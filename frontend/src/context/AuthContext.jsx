import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('ps_user');
    if (stored) setUser(JSON.parse(stored));
    setReady(true);
  }, []);

  const applySession = useCallback((session) => {
    localStorage.setItem('ps_token', session.token);
    localStorage.setItem('ps_user', JSON.stringify(session.user));
    setUser(session.user);
  }, []);

  const login = useCallback(async (email, password) => {
    const session = await api.login(email, password);
    applySession(session);
    return session.user;
  }, [applySession]);

  const demoLogin = useCallback(async () => {
    const session = await api.demoLogin();
    applySession(session);
    return session.user;
  }, [applySession]);

  const logout = useCallback(() => {
    localStorage.removeItem('ps_token');
    localStorage.removeItem('ps_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, login, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
