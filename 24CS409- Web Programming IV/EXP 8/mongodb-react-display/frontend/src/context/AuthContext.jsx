import { createContext, useContext, useEffect, useState } from 'react';
import {
  getCurrentUserRequest,
  loginRequest,
  registerRequest
} from '../services/authService';

const AuthContext = createContext(null);

export const getRoleHomePath = (role) => {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'doctor':
      return '/doctor/dashboard';
    case 'patient':
      return '/patient/dashboard';
    default:
      return '/login';
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved =
      localStorage.getItem('carepulse_user') ||
      sessionStorage.getItem('carepulse_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const token =
        localStorage.getItem('carepulse_token') ||
        sessionStorage.getItem('carepulse_token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUserRequest();
        setUser(data.user);
      } catch {
        localStorage.removeItem('carepulse_token');
        localStorage.removeItem('carepulse_user');
        sessionStorage.removeItem('carepulse_token');
        sessionStorage.removeItem('carepulse_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  const persistSession = (token, userData, rememberMe) => {
    localStorage.removeItem('carepulse_token');
    localStorage.removeItem('carepulse_user');
    sessionStorage.removeItem('carepulse_token');
    sessionStorage.removeItem('carepulse_user');

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('carepulse_token', token);
    storage.setItem('carepulse_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = async ({ email, password, role, rememberMe }) => {
    const data = await loginRequest({ email, password, role, rememberMe });
    persistSession(data.token, data.user, rememberMe);
    if (rememberMe) {
      localStorage.setItem('carepulse_remember_email', email);
    } else {
      localStorage.removeItem('carepulse_remember_email');
    }
    return data.user;
  };

  const register = async (payload) => {
    const data = await registerRequest(payload);
    persistSession(data.token, data.user, true);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('carepulse_token');
    localStorage.removeItem('carepulse_user');
    sessionStorage.removeItem('carepulse_token');
    sessionStorage.removeItem('carepulse_user');
    setUser(null);
  };

  const refreshUserSession = (updatedUser) => {
    setUser(updatedUser);
    if (localStorage.getItem('carepulse_token')) {
      localStorage.setItem('carepulse_user', JSON.stringify(updatedUser));
    } else if (sessionStorage.getItem('carepulse_token')) {
      sessionStorage.setItem('carepulse_user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUserSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
