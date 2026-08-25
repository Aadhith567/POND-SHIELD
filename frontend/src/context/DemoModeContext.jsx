import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const DemoModeContext = createContext(null);

export function DemoModeProvider({ children }) {
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const status = await api.getDemoStatus();
      setRunning(status.running);
    } catch {
      /* backend not reachable yet on first paint - ignore */
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const start = useCallback(async () => {
    setLoading(true);
    try {
      const status = await api.startDemo();
      setRunning(status.running);
    } finally {
      setLoading(false);
    }
  }, []);

  const stop = useCallback(async () => {
    setLoading(true);
    try {
      const status = await api.stopDemo();
      setRunning(status.running);
    } finally {
      setLoading(false);
    }
  }, []);

  const toggle = useCallback(() => (running ? stop() : start()), [running, start, stop]);

  return (
    <DemoModeContext.Provider value={{ running, loading, start, stop, toggle }}>
      {children}
    </DemoModeContext.Provider>
  );
}

export function useDemoMode() {
  const ctx = useContext(DemoModeContext);
  if (!ctx) throw new Error('useDemoMode must be used within DemoModeProvider');
  return ctx;
}
