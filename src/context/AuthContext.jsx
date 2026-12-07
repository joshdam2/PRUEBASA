import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as loginApi } from '../api/services.js';
import { TOKEN_KEY, setUnauthorizedHandler } from '../api/client.js';
import { ROLES } from '../constants.js';

const AuthContext = createContext(null);
const USER_KEY = 'ziven_user';
const readUser = () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (localStorage.getItem(TOKEN_KEY) ? readUser() : null));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  const login = async (email, password) => {
    const data = await loginApi(email, password);
    if (!data?.token || !Object.values(ROLES).includes(data?.user?.rol)) {
      throw new Error('Respuesta de autenticación no válida.');
    }
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
