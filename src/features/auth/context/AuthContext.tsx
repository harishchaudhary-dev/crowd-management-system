import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { login as loginRequest, type LoginPayload } from '../api/authApi';
import { tokenStorage, UNAUTHORIZED_EVENT } from '@/lib/tokenStorage';
import { disconnectSocket } from '@/lib/socket';
import { queryClient } from '@/lib/queryClient';

interface AuthState {
  isAuthenticated: boolean;
  login: (p: LoginPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => tokenStorage.get());

  const logout = useCallback(() => {
    tokenStorage.clear();
    disconnectSocket();
    queryClient.clear();
    setToken(null);
  }, []);

  const login = useCallback(async (p: LoginPayload) => {
    const t = await loginRequest(p);
    tokenStorage.set(t);
    setToken(t);
  }, []);

  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  const value = useMemo(() => ({ isAuthenticated: !!token, login, logout }), [token, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
