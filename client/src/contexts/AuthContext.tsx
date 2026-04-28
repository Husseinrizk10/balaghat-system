import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { User } from '@/lib/store';

interface AuthState {
  isLoggedIn: boolean;
  isAdmin: boolean;
  user: User | null;
}

interface AuthContextType extends AuthState {
  loginAsUser: (user: User) => void;
  loginAsAdmin: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    isLoggedIn: false,
    isAdmin: false,
    user: null,
  });

  const loginAsUser = useCallback((user: User) => {
    setAuth({ isLoggedIn: true, isAdmin: user.role === 'admin', user });
  }, []);

  const loginAsAdmin = useCallback(() => {
    setAuth({ isLoggedIn: true, isAdmin: true, user: null });
  }, []);

  const logout = useCallback(() => {
    setAuth({ isLoggedIn: false, isAdmin: false, user: null });
  }, []);

  return (
    <AuthContext.Provider value={{ ...auth, loginAsUser, loginAsAdmin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
