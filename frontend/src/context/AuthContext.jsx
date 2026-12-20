import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/auth';
import { tokenStorage } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStorage.get()));

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // Kolla om en sparad token fortfarande är giltig när appen startar.
  useEffect(() => {
    if (!tokenStorage.get()) return;
    authApi
      .me()
      .then(setUser)
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [logout]);

  // Logga ut automatiskt om servern svarar 401 (t.ex. utgången token).
  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const handleAuth = ({ jwt, user: loggedInUser }) => {
    tokenStorage.set(jwt);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const login = async (identifier, password) => handleAuth(await authApi.login(identifier, password));
  const register = async (username, email, password) =>
    handleAuth(await authApi.register(username, email, password));

  const value = useMemo(
    () => ({ user, isLoggedIn: Boolean(user), loading, login, register, logout }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, loading, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth måste användas inuti AuthProvider');
  return ctx;
}
