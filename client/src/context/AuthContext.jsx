import { createContext, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page load
  useEffect(() => {
    if (!tokenStore.get()) return setLoading(false);
    api.me()
      .then((d) => setUser(d.user))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  const authenticate = async (fn, body) => {
    const data = await fn(body);
    tokenStore.set(data.token);
    setUser(data.user);
  };

  const value = {
    user,
    loading,
    login: (b) => authenticate(api.login, b),
    register: (b) => authenticate(api.register, b),
    logout: () => { tokenStore.clear(); setUser(null); },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
