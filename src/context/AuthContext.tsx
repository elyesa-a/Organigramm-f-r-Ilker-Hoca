import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { authService } from '../services';

interface AuthContextValue {
  userId: string | null;
  signIn: (userId: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: (userId: string | null) => ReactNode }) {
  const [userId, setUserId] = useState<string | null>(() => authService.getCurrentUserId());

  const signIn = useCallback(async (id: string) => {
    await authService.signIn(id);
    setUserId(id);
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUserId(null);
  }, []);

  const value = useMemo(() => ({ userId, signIn, signOut }), [userId, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children(userId)}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
