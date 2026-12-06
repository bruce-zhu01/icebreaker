import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { api, TOKEN_KEY, USER_KEY } from '../api/client.js';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readStoredUser);
  const [initializing, setInitializing] = useState(
    () => Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setInitializing(false);
  }, []);

  const signIn = useCallback(async (role, username, password) => {
    const data = await api(`/auth/${role}/login`, {
      method: 'POST',
      body: { username, password },
      auth: false,
    });
    localStorage.setItem(TOKEN_KEY, data.access_token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.access_token);
    setUser(data.user);
    setInitializing(false);
    return data.user;
  }, []);

  const refreshUser = useCallback(async () => {
    const freshUser = await api('/auth/me');
    setUser(freshUser);
    localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
    return freshUser;
  }, []);

  useEffect(() => {
    const onUnauthorized = () => signOut();
    window.addEventListener('icebreaker:unauthorized', onUnauthorized);
    return () => window.removeEventListener('icebreaker:unauthorized', onUnauthorized);
  }, [signOut]);

  useEffect(() => {
    if (!token) {
      localStorage.removeItem(USER_KEY);
      setUser(null);
      setInitializing(false);
      return undefined;
    }

    let cancelled = false;
    setInitializing(true);
    api('/auth/me')
      .then((freshUser) => {
        if (cancelled) return;
        setUser(freshUser);
        localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
      })
      .catch(() => {
        if (!cancelled) signOut();
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, signOut]);

  const value = useMemo(
    () => ({ token, user, initializing, signIn, signOut, refreshUser }),
    [token, user, initializing, signIn, signOut, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
