/**
 * AuthContext — manages JWT authentication state across the app.
 * Wraps the entire app tree so any screen can access auth state.
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as api from '@/services/api';

interface User {
  id: string;
  fullName: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  token: null,
  isLoading: true,
  isLoggedIn: false,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore persisted session on app start
  useEffect(() => {
    (async () => {
      try {
        const SecureStore = await import('expo-secure-store');
        const storedToken = await SecureStore.getItemAsync('auth_token');
        const storedUser = await SecureStore.getItemAsync('auth_user');
        if (storedToken && storedUser) {
          setTokenState(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch {
        // first launch or corrupted storage — start fresh
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const persistSession = useCallback(async (t: string, u: User) => {
    const SecureStore = await import('expo-secure-store');
    await SecureStore.setItemAsync('auth_token', t);
    await SecureStore.setItemAsync('auth_user', JSON.stringify(u));
    await api.setToken(t);
    setTokenState(t);
    setUser(u);
  }, []);

  const loginFn = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    await persistSession(res.token, res.user);
  }, [persistSession]);

  const registerFn = useCallback(async (fullName: string, email: string, password: string) => {
    const res = await api.register(fullName, email, password);
    await persistSession(res.token, res.user);
  }, [persistSession]);

  const logoutFn = useCallback(async () => {
    const SecureStore = await import('expo-secure-store');
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('auth_user');
    await api.clearToken();
    setTokenState(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isLoggedIn: !!token && !!user,
        login: loginFn,
        register: registerFn,
        logout: logoutFn,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
